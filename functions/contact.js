// 問い合わせフォームの受け口(Cloudflare Pages Functions)。
//   POST /contact  -> KV へ保存する(読み出しは管理者の定期回収。docs/contact-form.md 参照)。
//   送信できるのは同じサイトのフォームからのみ(Origin 検査)。
//   スパム対策: 蜜壺(honeypot)と最低送信間隔、IPごとのレート制限(ハッシュ化したIPで数える)、
//   全体の1日上限、入力長さの上限。Turnstile は環境変数 TURNSTILE_SECRET が
//   設定されているときだけ検証する(未設定なら画面の確認なしで受ける)。
//   IP の生の値は保存しない。記録は90日で自動的に失効する(expirationTtl)。
//
// @typedef {{ get: (key: string) => Promise<string | null>, put: (key: string, value: string, options?: { expirationTtl?: number }) => Promise<void> }} KvLike
// @typedef {{ CONTACT_KV?: KvLike, TURNSTILE_SECRET?: string }} Env

const KINDS = ["bug", "request", "question", "other"];
const RECORD_TTL_SECONDS = 90 * 24 * 3600;
const MAX_BODY_BYTES = 16384;
const IP_HOURLY_LIMIT = 5;
const GLOBAL_DAILY_LIMIT = 200;

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

function clean(value, maxLength) {
  return String(value ?? "")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .trim()
    .slice(0, maxLength);
}

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, "0")).join("");
}

/** @param {{ request: Request, env: Env }} context */
export async function onRequestPost(context) {
  const { request, env } = context;
  const kv = env.CONTACT_KV;
  if (!kv) return json({ error: "問い合わせの受付はまだ設定されていません。時間をおいて再送信してください。" }, 503);

  // 同じサイトからの送信だけ受ける。
  const origin = request.headers.get("Origin");
  if (origin) {
    try {
      if (new URL(origin).host !== new URL(request.url).host) return json({ error: "送信元の確認に失敗しました。" }, 403);
    } catch {
      return json({ error: "送信元の確認に失敗しました。" }, 403);
    }
  }

  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) return json({ error: "内容が長すぎます。" }, 413);
  let data;
  try {
    const contentType = request.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      data = JSON.parse(raw);
    } else {
      const form = await new Request(request.url, { method: "POST", body: raw, headers: { "content-type": contentType } }).formData();
      data = Object.fromEntries(form.entries());
    }
  } catch {
    return json({ error: "送信内容を読み取れませんでした。" }, 400);
  }

  if (!data || typeof data !== "object") return json({ error: "送信内容を読み取れませんでした。" }, 400);

  // 蜜壺: 人間は見えない欄に入力しない。ボットには成功したふりをして何も保存しない。
  if (clean(data.website, 200)) return json({ ok: true });
  // 画面を開いてから2秒未満の送信はボットとみなす(成功したふり)。
  const startedAt = Number(data.started_at ?? 0);
  if (startedAt > 0 && Date.now() - startedAt < 2000) return json({ ok: true });

  const kind = clean(data.kind, 20);
  const lesson = clean(data.lesson, 100);
  const lessonTitle = clean(data.lesson_title, 200);
  const title = clean(data.title, 200);
  const message = clean(data.message, 4000);
  const name = clean(data.name, 100);
  const email = clean(data.email, 254);
  if (!KINDS.includes(kind)) return json({ error: "種別を選んでください。" }, 400);
  if (!message) return json({ error: "内容を入力してください。" }, 400);
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: "返信先メールの形式を確認してください。" }, 400);

  // レート制限(IPはハッシュ化して数え、生のIPは保存しない)。
  const ip = request.headers.get("CF-Connecting-IP") ?? "";
  const ipHash = ip ? (await sha256Hex(ip)).slice(0, 32) : "unknown";
  const now = new Date();
  const hourKey = `rate:${ipHash}:${now.toISOString().slice(0, 13)}`;
  const dayKey = `rate:all:${now.toISOString().slice(0, 10)}`;
  const ipCount = Number((await kv.get(hourKey)) ?? "0") || 0;
  const dayCount = Number((await kv.get(dayKey)) ?? "0") || 0;
  if (ipCount >= IP_HOURLY_LIMIT || dayCount >= GLOBAL_DAILY_LIMIT) {
    return json({ error: "送信が集中しています。少し時間をおいて再送信してください。" }, 429);
  }
  await kv.put(hourKey, String(ipCount + 1), { expirationTtl: 7200 });

  // Turnstile はシークレットが設定されているときだけ検証する。
  if (env.TURNSTILE_SECRET) {
    const token = clean(data.turnstile_token, 4096);
    if (!token) return json({ error: "画面の確認が完了していません。ページを再読み込みして送信してください。" }, 400);
    const verifyBody = new FormData();
    verifyBody.append("secret", env.TURNSTILE_SECRET);
    verifyBody.append("response", token);
    if (ip) verifyBody.append("remoteip", ip);
    let res;
    try {
      res = await fetch("https://challenges.cloudflare.com/turnstile/siteverify", { method: "POST", body: verifyBody });
    } catch {
      return json({ error: "確認サービスに接続できませんでした。時間を置いて再送信してください。" }, 503);
    }
    const result = await res.json().catch(() => null);
    const verified = result?.success === true;
    if (!verified) return json({ error: "画面の確認に失敗しました。ページを再読み込みして送信してください。" }, 400);
  }

  const key = `contact:${now.toISOString()}:${crypto.randomUUID()}`;
  await kv.put(key, JSON.stringify({
    received_at: now.toISOString(),
    kind,
    lesson,
    lesson_title: lessonTitle,
    title,
    message,
    name,
    email,
    user_agent: clean(request.headers.get("User-Agent"), 200),
  }), { expirationTtl: RECORD_TTL_SECONDS });
  await kv.put(dayKey, String(dayCount + 1), { expirationTtl: 90000 });
  return json({ ok: true });
}
