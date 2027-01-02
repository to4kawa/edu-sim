// 週 1 回、問い合わせが届いたかどうか(件数だけ)をメールする。本文・名前・返信先は載せない。
// 読み出しは node scripts/contact-queue.mjs list --all-kinds。

export async function summarize(kv, now) {
  const since = `contact:${new Date(now - 7 * 24 * 3600 * 1000).toISOString()}`;
  let total = 0, requests = 0, cursor;
  do {
    const page = await kv.list({ prefix: 'contact:', cursor });
    for (const { name } of page.keys) {
      if (name < since) continue;
      total++;
      if ((await kv.get(name, 'json'))?.kind === 'request') requests++;
    }
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return {
    subject: total ? `【edu-sim】問い合わせ ${total}件(教材の要望 ${requests}件)` : '【edu-sim】問い合わせはありません',
    text: `直近7日の問い合わせ: ${total}件(うち教材の要望 ${requests}件)\n\n読み出し: node scripts/contact-queue.mjs list --all-kinds\n記録は90日で失効します。`,
  };
}

export default {
  async scheduled(event, env) {
    const mail = await summarize(env.CONTACT_KV, event.scheduledTime);
    await env.SEND.send({ from: 'edu-sim@to4kawa.dev', to: env.NOTIFY_TO, ...mail });
  },
};
