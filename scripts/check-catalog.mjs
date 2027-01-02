#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const scriptRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const strict = args.includes("--strict");
const unknown = args.filter(a => a.startsWith("-") && a !== "--strict");
const positional = args.filter(a => !a.startsWith("-"));
if (unknown.length || positional.length > 1) {
  console.error("使い方: node scripts/check-catalog.mjs [リポジトリのパス] [--strict]");
  process.exit(1);
}
const root = positional.length ? path.resolve(positional[0]) : scriptRoot;
// Lesson sources live under lessons/<id>/ (the catalog `path` stays
// "<id>/" because that is the published URL / dist layout), and the top
// site's HTML/JSON sources live under site/.
const LESSONS_DIR = "lessons";
const SITE_DIR = "site";
const required = ["id", "path", "file", "tag", "title", "desc", "color", "updated", "version"];
let errors = 0;
let warnings = 0;
let count = 0;
let legacyCount = 0;
let newCount = 0;

function error(where, message) {
  errors++;
  console.error("ERROR " + where + ": " + message);
}
function warn(where, message) {
  warnings++;
  console.warn("WARN  " + where + ": " + message);
}

function safeSegments(value) {
  return value.split("/").every(s => s !== "" && s !== "." && s !== ".." && !/[\\:?#\s\u0000-\u001f]/.test(s));
}

function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// Check exact case so paths also work on case-sensitive hosting.
function existsExact(relative) {
  let current = root;
  for (const segment of relative.split("/")) {
    try {
      if (!fs.readdirSync(current).includes(segment)) return false;
    } catch {
      return false;
    }
    current = path.join(current, segment);
  }
  return true;
}

function insideRoot(target) {
  const relative = path.relative(fs.realpathSync(root), fs.realpathSync(target));
  return relative !== "" && relative !== ".." && !relative.startsWith(".." + path.sep) && !path.isAbsolute(relative);
}

function decode(value) {
  return value
    .replace(/&#(x[0-9a-f]+|\d+);?/gi, (whole, n) => {
      const code = n[0].toLowerCase() === "x" ? parseInt(n.slice(1), 16) : parseInt(n, 10);
      return code <= 0x10ffff ? String.fromCodePoint(code) : whole;
    })
    .replace(/&colon;/gi, ":")
    .replace(/&amp;/gi, "&")
    .replace(/[\u0000-\u0020]/g, "");
}

function checkSelfContained(html, where) {
  const found = new Set();
  function report(message) {
    if (!found.has(message)) {
      found.add(message);
      error(where, "単一 HTML ではありません: " + message);
    }
  }
  const inline = value => /^(?:data:|blob:)/i.test(value);

  const attributes = /(?:^|[^\w$-])(src|href)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>]+))/gi;
  for (const match of html.matchAll(attributes)) {
    const name = match[1].toLowerCase();
    const value = decode(match[2] ?? match[3] ?? match[4] ?? "");
    if (/^https?:/i.test(value) || value.startsWith("//")) {
      report("外部 " + name + "=" + JSON.stringify(value));
    } else if (!inline(value) && /\.(?:js|mjs|cjs|css)(?:[?#]|$)/i.test(value)) {
      report("別ファイルの " + name + "=" + JSON.stringify(value));
    }
  }

  for (const tag of html.matchAll(/<(script|iframe|frame|img|audio|video|source|track|embed|object|link|base)\b([^>]*)>/gi)) {
    const type = tag[1].toLowerCase();
    if (type === "base") {
      report("<base> は使用できません");
      continue;
    }
    for (const attr of tag[2].matchAll(/(?:^|\s)(src|href|data|srcset)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)) {
      const value = decode(attr[2] ?? attr[3] ?? attr[4] ?? "");
      if (value && !inline(value)) {
        report("<" + type + "> " + attr[1].toLowerCase() + "=" + JSON.stringify(value));
      }
    }
  }

  if (/\bfetch\s*\(/.test(html)) report("fetch( を使用しています");
  const imports = [
    /(?:^|[^\w$.-])import\s*\(/m,
    /(?:^|[^\w$.-])import\s*["']/m,
    /(?:^|[^\w$.-])import\s+[\w$*,\s{}]+?\s*from\s*["']/m,
    /\bexport\s+(?:\*|\{[^}]*\})\s*from\s*["']/,
    /@import\b/i,
    /\bimportScripts\s*\(/,
    /<script\b[^>]*\btype\s*=\s*["']?module\b/i
  ];
  // shared/ と一字一句同じ部分だけを除く(中の 'import' は教材の読み込みではない)。印だけでは除かない。
  let scanned = html.replace(/\r\n/g, "\n");
  for (const name of fs.readdirSync(path.join(root, "shared"))) {
    if (!name.endsWith(".js")) continue;
    const code = fs.readFileSync(path.join(root, "shared", name), "utf8").replace(/\r\n/g, "\n").trim();
    if (code) scanned = scanned.split(code).join("");
  }
  if (imports.some(re => re.test(scanned))) report("import を使用しています");

  const styles = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi)].map(m => m[1]);
  styles.push(...[...html.matchAll(/\sstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)].map(m => m[1] ?? m[2]));
  for (const css of styles) {
    for (const match of css.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*?))\s*\)/gi)) {
      const value = decode(match[1] ?? match[2] ?? match[3] ?? "");
      if (value && !inline(value) && !value.startsWith("#")) {
        report("CSS url(" + value + ")");
      }
    }
  }
}

const isMap = value => value !== null && typeof value === "object" && !Array.isArray(value)
  && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
const isText = value => typeof value === "string" && value.trim() !== "";
const isVersion = value => typeof value === "string" && /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(value);
const show = value => value === undefined ? "(なし)" : JSON.stringify(value);

async function loadYamlParser() {
  const failures = [];
  for (const directory of [...new Set([scriptRoot, root])]) {
    try {
      const require = createRequire(path.join(directory, "package.json"));
      const resolved = require.resolve("js-yaml");
      const mod = await import(pathToFileURL(resolved).href);
      if (typeof mod.load === "function") return mod;
      if (mod.default && typeof mod.default.load === "function") return mod.default;
      throw new Error("js-yaml の load が見つかりません");
    } catch (e) {
      failures.push(e.message);
    }
  }
  console.error("ERROR js-yaml: 読み込めません。リポジトリのルートで npm install を実行してください。");
  console.error(failures[0]);
  process.exit(1);
}
const yaml = await loadYamlParser();

function readYaml(relative) {
  const target = path.join(root, ...relative.split("/"));
  if (!existsExact(relative) || !fs.statSync(target).isFile()) {
    throw new Error("ファイルがありません: " + relative);
  }
  if (!insideRoot(target)) throw new Error("リポジトリ外のファイルです: " + relative);
  const text = new TextDecoder("utf-8", {fatal: true, ignoreBOM: true}).decode(fs.readFileSync(target));
  if (text.startsWith("\uFEFF")) throw new Error("UTF-8 BOM は使用できません");
  const data = yaml.load(text, {schema: yaml.CORE_SCHEMA});
  if (!isMap(data)) throw new Error("YAML の最上位はマップにしてください");
  return data;
}

const fallbackLegacy = ["cisco-router", "wireshark", "splunk", "subnet", "windows-eventlog"];
let legacy = new Set(fallbackLegacy);
try {
  const common = readYaml("common-spec.yaml");
  const lessons = common.scope?.legacy?.lessons;
  if (!Array.isArray(lessons) || !lessons.every(isText)) {
    throw new Error("scope.legacy.lessons は文字列の配列にしてください");
  }
  legacy = new Set(lessons);
} catch (e) {
  warn("common-spec.yaml", "既存教材の一覧を読み込めないため、既定の一覧 (" + fallbackLegacy.join(", ") + ") を使います: " + e.message);
}

// 大分類の一覧 (common-spec.yaml の catalog_tag.majors)。一覧にない tag は警告にする。
let tagMajors = null;
try {
  const majors = readYaml("common-spec.yaml").catalog_tag?.majors;
  if (!Array.isArray(majors) || !majors.length || !majors.every(isText)) {
    throw new Error("catalog_tag.majors は文字列の配列にしてください");
  }
  tagMajors = new Set(majors);
} catch (e) {
  warn("common-spec.yaml", "tag の大分類の一覧を読み込めません: " + e.message);
}

// tracks.json / courses.json (top page sections, filters and course pages).
const FALLBACK_TRACK_IDS = ["intro", "fe", "network", "security", "cloud", "data", "ml", "llm"];

function readJsonFile(relative, where) {
  const target = path.join(root, relative);
  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(fs.readFileSync(target));
  } catch (e) {
    error(where, relative + " を読み込めません: " + e.message);
    return null;
  }
  if (text.startsWith("\uFEFF")) {
    error(where, relative + " に UTF-8 BOM は使用できません");
    text = text.slice(1);
  }
  try {
    return JSON.parse(text);
  } catch (e) {
    error(where, relative + " を解析できません: " + e.message);
    return null;
  }
}

const trackIds = new Set(FALLBACK_TRACK_IDS);
{
  const data = readJsonFile(SITE_DIR + "/tracks.json", "tracks.json");
  if (data !== null) {
    if (!isMap(data) || !Array.isArray(data.tracks) || data.tracks.length === 0) {
      error("tracks.json", "tracks は 1 件以上の配列にしてください");
    } else {
      const seen = new Set();
      const found = new Set();
      data.tracks.forEach((track, index) => {
        const where = "tracks.json tracks[" + index + "]";
        if (!isMap(track)) { error(where, "マップにしてください"); return; }
        if (!isText(track.id) || !/^[a-z0-9][a-z0-9-]*$/.test(track.id)) {
          error(where, "id は英小文字・数字・ハイフンで始まる識別子にしてください: " + show(track.id));
        } else if (seen.has(track.id)) {
          error(where, "id が重複しています: " + track.id);
        } else { seen.add(track.id); found.add(track.id); }
        if (!isText(track.label)) error(where, "label は空でない文字列にしてください: " + show(track.label));
        if (typeof track.color !== "string" || !/^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(track.color)) {
          error(where, "color は #RRGGBB などの16進カラーにしてください: " + show(track.color));
        }
      });
      if (found.size) { trackIds.clear(); for (const id of found) trackIds.add(id); }
    }
  }
}

let coursesData = null;
{
  const data = readJsonFile(SITE_DIR + "/courses.json", "courses.json");
  if (data !== null) {
    if (!isMap(data) || !Array.isArray(data.courses) || data.courses.length === 0) {
      error("courses.json", "courses は 1 件以上の配列にしてください");
    } else {
      coursesData = data.courses;
      const seen = new Set();
      coursesData.forEach((course, index) => {
        const where = "courses.json courses[" + index + "]";
        if (!isMap(course)) { error(where, "マップにしてください"); return; }
        if (!isText(course.id) || !/^[a-z0-9][a-z0-9-]*$/.test(course.id)) {
          error(where, "id は英小文字・数字・ハイフンで始まる識別子にしてください: " + show(course.id));
        } else if (seen.has(course.id)) {
          error(where, "id が重複しています: " + course.id);
        } else seen.add(course.id);
        if (!isText(course.title)) error(where, "title は空でない文字列にしてください: " + show(course.title));
        if ("description" in course && typeof course.description !== "string") {
          error(where, "description は文字列にしてください: " + show(course.description));
        }
        if ("group" in course && !isText(course.group)) {
          error(where, "group は空でない文字列にしてください: " + show(course.group));
        }
        if (!Array.isArray(course.lessons) || course.lessons.length === 0
          || !course.lessons.every(isText)) {
          error(where, "lessons は空でない文字列の配列にしてください: " + show(course.lessons));
        }
      });
    }
  }
}

function entityDecode(value) {
  const named = {amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: "\u00a0"};
  return value.replace(/&(#x[0-9a-f]+|#\d+|amp|quot|apos|lt|gt|nbsp);?/gi, (whole, entity) => {
    if (entity[0] !== "#") return named[entity.toLowerCase()];
    const hex = entity[1].toLowerCase() === "x";
    const code = parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
    return code <= 0x10ffff ? String.fromCodePoint(code) : whole;
  });
}

// Read actual HTML elements, excluding comments and the contents of script/style.
function htmlElements(html) {
  const elements = [];
  const re = /<!--|<(\/?)([a-zA-Z][a-zA-Z0-9:_-]*)(?=[\s/>])/g;
  let match;
  while ((match = re.exec(html))) {
    if (match[0] === "<!--") {
      const end = html.indexOf("-->", re.lastIndex);
      re.lastIndex = end < 0 ? html.length : end + 3;
      continue;
    }
    let i = re.lastIndex;
    const attrs = new Map();
    let closed = false;
    while (i < html.length) {
      while (i < html.length && /[\s/]/.test(html[i])) i++;
      if (i >= html.length) break;
      if (html[i] === ">") {
        i++;
        closed = true;
        break;
      }
      const begin = i++;
      while (i < html.length && !/[\s/>=]/.test(html[i])) i++;
      const name = html.slice(begin, i).toLowerCase();
      while (i < html.length && /\s/.test(html[i])) i++;
      let value = "";
      if (html[i] === "=") {
        i++;
        while (i < html.length && /\s/.test(html[i])) i++;
        if (html[i] === '"' || html[i] === "'") {
          const quote = html[i++];
          const end = html.indexOf(quote, i);
          if (end < 0) {
            i = html.length;
            break;
          }
          value = html.slice(i, end);
          i = end + 1;
        } else {
          const beginValue = i;
          while (i < html.length && !/[\s>]/.test(html[i])) i++;
          value = html.slice(beginValue, i);
        }
      }
      if (!attrs.has(name)) attrs.set(name, entityDecode(value));
    }
    re.lastIndex = i;
    if (!closed) break;
    const name = match[2].toLowerCase();
    if (match[1]) continue;
    elements.push({name, attrs, end: i});
    if (["script", "style", "textarea", "title"].includes(name)) {
      const closing = new RegExp("</" + name + "(?=[\\s/>])", "ig");
      closing.lastIndex = i;
      const found = closing.exec(html);
      re.lastIndex = found ? found.index : html.length;
    }
  }
  return elements;
}

function checkAdditionalResources(html, where) {
  const inline = value => /^(?:data:|blob:)/i.test(value);
  for (const el of htmlElements(html)) {
    const checks = [];
    if (el.name === "image" || el.name === "use") checks.push("href", "xlink:href");
    if (el.name === "video") checks.push("poster");
    if (el.name === "input" && (el.attrs.get("type") ?? "").toLowerCase() === "image") checks.push("src");
    for (const name of checks) {
      const value = decode(el.attrs.get(name) ?? "");
      if (value && !inline(value) && !value.startsWith("#")) {
        error(where, "単一 HTML ではありません: <" + el.name + "> " + name + "=" + JSON.stringify(value));
      }
    }
  }
}

function checkLesson(item, html, where) {
  const specPath = LESSONS_DIR + "/" + item.path + "spec.yaml";
  const htmlPath = LESSONS_DIR + "/" + item.path + item.file;
  let spec = null;
  try {
    spec = readYaml(specPath);
  } catch (e) {
    error(where, specPath + " を読み込めません: " + e.message);
  }

  if (spec && spec.external_standard) {
    const list = Array.isArray(spec.sources) ? spec.sources : [];
    const ok = list.length && list.every(s => s && s.version && /^https?:\/\//.test(s.url) && /^\d{4}-\d{2}-\d{2}/.test(String(s.checked)));
    if (!ok) error(where, specPath + " は external_standard: true なので、sources の各項目に url、version、checked(YYYY-MM-DD) を書いてください");
  }

  const elements = htmlElements(html);
  const versions = elements.filter(el => el.attrs.has("data-version"));
  const htmlVersions = versions.map(el => el.attrs.get("data-version"));

  if (spec && !isVersion(spec.version)) {
    error(where, specPath + " の version は \"MAJOR.MINOR.PATCH\" 形式の文字列にしてください: " + show(spec.version));
  }
  if (!versions.length) {
    error(where, htmlPath + " に data-version がありません。<span data-version=\"1.0.0\">v1.0.0</span> のように表示してください");
  }
  for (const value of htmlVersions) {
    if (!isVersion(value)) {
      error(where, htmlPath + " の data-version は MAJOR.MINOR.PATCH 形式にしてください: " + show(value));
    }
  }
  if (spec && versions.length) {
    const all = [spec.version, item.version, ...htmlVersions];
    if (all.some(v => v !== all[0])) {
      error(where, "version が一致しません: spec.yaml=" + show(spec.version)
        + ", catalog.jsonl=" + show(item.version)
        + ", index.html data-version=" + htmlVersions.map(show).join(", "));
    }
  }
  for (const el of versions) {
    const content = new RegExp("^([^<]*)</" + el.name + "\\s*>", "i").exec(html.slice(el.end, el.end + 200));
    if (content) {
      const displayed = entityDecode(content[1]).trim();
      const value = el.attrs.get("data-version");
      if (displayed !== "v" + value) {
        warn(where, htmlPath + " の data-version=" + show(value) + " の表示は \"v" + value + "\" にしてください: " + show(displayed));
      }
    }
  }

  // catalog.jsonl の tasks は spec.yaml の問題数と一致させる (legacy も対象)。
  // 通常は tasks の件数。tasks を持たない subnet は quiz と allocation の課題数の合計。
  if (spec) {
    let specTasks = null;
    if (Array.isArray(spec.tasks)) specTasks = spec.tasks.length;
    else if (Array.isArray(spec.quiz)) {
      specTasks = spec.quiz.length
        + (Array.isArray(spec.allocation?.departments) ? spec.allocation.departments.length : 0);
    }
    if (specTasks === null) {
      error(where, specPath + " に tasks がないため、catalog.jsonl の tasks との一致を確かめられません");
    } else if (item.tasks !== specTasks) {
      error(where, "tasks (" + show(item.tasks) + ") が " + specPath + " の問題数 (" + specTasks + ") と一致しません");
    }
  }

  if (legacy.has(item.id)) return;

  const statuses = elements.filter(el => (el.attrs.get("role") ?? "")
    .toLowerCase().split(/\s+/).includes("status"));
  if (statuses.length !== 1) {
    error(where, htmlPath + " の role=\"status\" は 1 か所だけ必要です (現在 " + statuses.length + " か所)");
  }

  if (!spec) return;
  if (typeof spec.case_sensitive !== "boolean") {
    error(where, specPath + " の case_sensitive は true か false にしてください: " + show(spec.case_sensitive));
  }
  if (!Array.isArray(spec.tasks) || spec.tasks.length === 0) {
    error(where, specPath + " の tasks は 1 問以上の配列にしてください");
    return;
  }

  // choice の選択文字列を key の集合に分解する (不正な形なら null)。
  // 複数選択は「a,c」のようにカンマで区切り、順不同で比べる。
  function parseKeySet(value) {
    if (typeof value !== "string") return null;
    const keys = value.split(",").map(part => part.trim());
    if (!keys.length || keys.some(key => !/^[a-z]$/.test(key))) return null;
    if (new Set(keys).size !== keys.length) return null;
    return new Set(keys);
  }
  function sameSet(a, b) {
    return a.size === b.size && [...a].every(key => b.has(key));
  }

  function checkChoiceTask(task, label) {
    const keys = new Set();
    if (!Array.isArray(task.choices) || task.choices.length < 2) {
      error(where, label + " の choices は 2 つ以上の選択肢の配列にしてください: " + show(task.choices));
    } else {
      task.choices.forEach((choice, choiceIndex) => {
        const choiceLabel = label + " choices[" + choiceIndex + "]";
        if (!isMap(choice)) {
          error(where, choiceLabel + " はマップにしてください");
          return;
        }
        if (typeof choice.key !== "string" || !/^[a-z]$/.test(choice.key)) {
          error(where, choiceLabel + " の key は英字 1 文字にしてください: " + show(choice.key));
        } else if (keys.has(choice.key)) {
          error(where, choiceLabel + " の key が重複しています: " + choice.key);
        } else {
          keys.add(choice.key);
        }
        if (!isText(choice.text)) {
          error(where, choiceLabel + " の text は空でない文字列にしてください: " + show(choice.text));
        }
        if (!isText(choice.why)) {
          error(where, choiceLabel + " の why は空でない文字列にしてください: " + show(choice.why));
        }
      });
    }
    if (typeof task.multiple !== "boolean") {
      error(where, label + " の multiple は true か false にしてください: " + show(task.multiple));
    }
    if (task.multiple === false && Array.isArray(task.accept) && task.accept.length !== 1) {
      error(where, label + " の multiple が false のとき accept は 1 つにしてください: " + show(task.accept));
    }
    const acceptSets = [];
    for (const kind of ["accept", "reject"]) {
      const answers = task[kind];
      if (!Array.isArray(answers)) continue; // 形式は共通検査で報告済み
      answers.forEach((answer, answerIndex) => {
        const answerLabel = label + " の " + kind + "[" + answerIndex + "]";
        const set = parseKeySet(answer);
        if (!set) {
          error(where, answerLabel + " は key をカンマで区切った文字列にしてください: " + show(answer));
          return;
        }
        for (const key of set) {
          if (!keys.has(key)) error(where, answerLabel + " の key " + key + " が choices にありません");
        }
        if (kind === "accept") {
          acceptSets.push(set);
          if (task.multiple === false && set.size !== 1) {
            error(where, answerLabel + " は multiple が false のとき key が 1 つだけにしてください: " + show(answer));
          }
        } else if (acceptSets.some(accepted => sameSet(accepted, set))) {
          error(where, answerLabel + " は accept と同じ選び方です: " + show(answer));
        }
      });
    }
  }

  function checkOrderTask(task, label) {
    const ids = new Set();
    if (!Array.isArray(task.items) || task.items.length < 2) {
      error(where, label + " の items は 2 つ以上の項目の配列にしてください: " + show(task.items));
    } else {
      task.items.forEach((item, itemIndex) => {
        const itemLabel = label + " items[" + itemIndex + "]";
        if (!isMap(item)) {
          error(where, itemLabel + " はマップにしてください");
          return;
        }
        if (!isText(item.id)) {
          error(where, itemLabel + " の id は空でない文字列にしてください: " + show(item.id));
        } else if (ids.has(item.id)) {
          error(where, itemLabel + " の id が重複しています: " + item.id);
        } else {
          ids.add(item.id);
        }
        if (!isText(item.text)) {
          error(where, itemLabel + " の text は空でない文字列にしてください: " + show(item.text));
        }
      });
    }
    const isPermutation = parts => Array.isArray(parts) && ids.size > 0 && parts.length === ids.size
      && parts.every(id => ids.has(id)) && new Set(parts).size === parts.length;
    if (!isPermutation(task.initial)) {
      error(where, label + " の initial は items の id の並び替えにしてください: " + show(task.initial));
    }
    const acceptFirst = Array.isArray(task.accept) && task.accept.length === 1 ? task.accept[0] : null;
    if (acceptFirst === null) {
      error(where, label + " の accept は正解順を 1 つにしてください: " + show(task.accept));
    } else {
      const acceptOrder = acceptFirst.split(">");
      if (!isPermutation(acceptOrder)) {
        error(where, label + " の accept は items の id の並び替えにしてください: " + show(acceptFirst));
      } else {
        if (Array.isArray(task.items) && acceptOrder.join(">") !== task.items.map(item => item && item.id).join(">")) {
          error(where, label + " の accept は items の順序と一致させてください: " + show(acceptFirst));
        }
        if (isPermutation(task.initial) && task.initial.join(">") === acceptFirst) {
          error(where, label + " の initial は正解順と異なる順序にしてください: " + show(task.initial));
        }
      }
    }
    if (Array.isArray(task.reject)) {
      task.reject.forEach((answer, answerIndex) => {
        const answerLabel = label + " の reject[" + answerIndex + "]";
        const parts = typeof answer === "string" ? answer.split(">") : [];
        if (!isPermutation(parts)) {
          error(where, answerLabel + " は items の id の並び替えにしてください: " + show(answer));
        } else if (acceptFirst !== null && answer === acceptFirst) {
          error(where, answerLabel + " は正解順と異なる誤順にしてください: " + show(answer));
        }
      });
    }
  }

  function checkLabelTask(task, label) {
    const categoryIds = new Set();
    if (!Array.isArray(task.categories) || task.categories.length < 2) {
      error(where, label + " の categories は 2 つ以上のカテゴリの配列にしてください: " + show(task.categories));
    } else {
      task.categories.forEach((category, categoryIndex) => {
        const categoryLabel = label + " categories[" + categoryIndex + "]";
        if (!isMap(category)) {
          error(where, categoryLabel + " はマップにしてください");
          return;
        }
        if (!isText(category.id)) {
          error(where, categoryLabel + " の id は空でない文字列にしてください: " + show(category.id));
        } else if (categoryIds.has(category.id)) {
          error(where, categoryLabel + " の id が重複しています: " + category.id);
        } else {
          categoryIds.add(category.id);
        }
        if (!isText(category.text)) {
          error(where, categoryLabel + " の text は空でない文字列にしてください: " + show(category.text));
        }
      });
    }
    const itemIds = new Set();
    if (!Array.isArray(task.items) || task.items.length < 2) {
      error(where, label + " の items は 2 つ以上の項目の配列にしてください: " + show(task.items));
    } else {
      task.items.forEach((item, itemIndex) => {
        const itemLabel = label + " items[" + itemIndex + "]";
        if (!isMap(item)) {
          error(where, itemLabel + " はマップにしてください");
          return;
        }
        if (!isText(item.id)) {
          error(where, itemLabel + " の id は空でない文字列にしてください: " + show(item.id));
        } else if (itemIds.has(item.id)) {
          error(where, itemLabel + " の id が重複しています: " + item.id);
        } else {
          itemIds.add(item.id);
        }
        if (!isText(item.text)) {
          error(where, itemLabel + " の text は空でない文字列にしてください: " + show(item.text));
        }
        if (!isText(item.why)) {
          error(where, itemLabel + " の why は空でない文字列にしてください: " + show(item.why));
        }
      });
    }
    const parseMapping = text => {
      if (typeof text !== "string") return null;
      const map = new Map();
      for (const part of text.split(",")) {
        const eq = part.indexOf("=");
        if (eq < 1) return null;
        const key = part.slice(0, eq);
        const value = part.slice(eq + 1);
        if (map.has(key) || !itemIds.has(key) || !categoryIds.has(value)) return null;
        map.set(key, value);
      }
      return itemIds.size > 0 && map.size === itemIds.size ? map : null;
    };
    if (Array.isArray(task.accept) && task.accept.length !== 1) {
      error(where, label + " の accept は正解の分類対応を 1 つにしてください: " + show(task.accept));
    }
    const acceptMap = Array.isArray(task.accept) && task.accept.length === 1 ? parseMapping(task.accept[0]) : null;
    if (Array.isArray(task.accept) && task.accept.length === 1 && !acceptMap) {
      error(where, label + " の accept は全項目を実在するカテゴリへ割り当ててください: " + show(task.accept[0]));
    }
    if (Array.isArray(task.reject)) {
      task.reject.forEach((answer, answerIndex) => {
        const answerLabel = label + " の reject[" + answerIndex + "]";
        const map = parseMapping(answer);
        if (!map) {
          error(where, answerLabel + " は全項目を実在するカテゴリへ割り当ててください: " + show(answer));
        } else if (acceptMap && [...map].every(([key, value]) => acceptMap.get(key) === value)) {
          error(where, answerLabel + " は accept と同じ分類です: " + show(answer));
        }
      });
    }
  }

  function checkScenarioTask(task, label) {
    const stepById = new Map();
    const optionById = new Map(); // 選択肢 id -> {stepId, option}
    if (!Array.isArray(task.steps) || task.steps.length === 0) {
      error(where, label + " の steps は 1 つ以上の段階の配列にしてください: " + show(task.steps));
      return;
    }
    task.steps.forEach((step, stepIndex) => {
      const stepLabel = label + " steps[" + stepIndex + "]"
        + (isMap(step) && isText(step.id) ? "(" + step.id + ")" : "");
      if (!isMap(step)) {
        error(where, stepLabel + " はマップにしてください");
        return;
      }
      if (!isText(step.id)) {
        error(where, stepLabel + " の id は空でない文字列にしてください: " + show(step.id));
      } else if (step.id === "end") {
        error(where, stepLabel + " の id に予約語 end は使えません");
      } else if (stepById.has(step.id)) {
        error(where, stepLabel + " の id が重複しています: " + step.id);
      } else {
        stepById.set(step.id, step);
      }
      if (!isText(step.text)) {
        error(where, stepLabel + " の text は空でない文字列にしてください: " + show(step.text));
      }
      if (!Array.isArray(step.options) || step.options.length === 0) {
        error(where, stepLabel + " の options は 1 つ以上の選択肢の配列にしてください: " + show(step.options));
        return;
      }
      step.options.forEach((option, optionIndex) => {
        const optionLabel = stepLabel + " options[" + optionIndex + "]"
          + (isMap(option) && isText(option.id) ? "(" + option.id + ")" : "");
        if (!isMap(option)) {
          error(where, optionLabel + " はマップにしてください");
          return;
        }
        if (!isText(option.id)) {
          error(where, optionLabel + " の id は空でない文字列にしてください: " + show(option.id));
        } else if (optionById.has(option.id)) {
          error(where, optionLabel + " の id が重複しています: " + option.id);
        } else {
          optionById.set(option.id, { stepId: isText(step.id) ? step.id : null, option });
        }
        if (!isText(option.text)) {
          error(where, optionLabel + " の text は空でない文字列にしてください: " + show(option.text));
        }
        if (!isText(option.why)) {
          error(where, optionLabel + " の why は空でない文字列にしてください: " + show(option.why));
        }
        if (!isText(option.next)) {
          error(where, optionLabel + " の next は次の段階の id か end にしてください: " + show(option.next));
        }
        if ("effects" in option && option.effects !== undefined) {
          if (!isMap(option.effects)) {
            error(where, optionLabel + " の effects は状態名をキーにするマップにしてください: " + show(option.effects));
          } else {
            for (const [name, value] of Object.entries(option.effects)) {
              const scalar = typeof value === "string" || typeof value === "boolean"
                || (typeof value === "number" && Number.isFinite(value));
              if (!isText(name) || !scalar) {
                error(where, optionLabel + " の effects[" + show(name) + "] は数値・真偽・文字列にしてください: " + show(value));
              }
            }
          }
        }
      });
    });

    // next の参照先 (段階 id か end)。
    for (const step of stepById.values()) {
      if (!Array.isArray(step.options)) continue;
      for (const option of step.options) {
        if (isMap(option) && isText(option.next) && option.next !== "end" && !stepById.has(option.next)) {
          error(where, label + " の段階 " + step.id + " の選択肢 " + show(option.id) + " の next がありません: " + option.next);
        }
      }
    }

    // 到達できない段階がないことと、循環がないこと。開始段階は配列の最初。
    const startId = isMap(task.steps[0]) && isText(task.steps[0].id) ? task.steps[0].id : null;
    if (startId && stepById.has(startId)) {
      const reachable = new Set([startId]);
      const queue = [startId];
      while (queue.length) {
        const current = stepById.get(queue.shift());
        for (const option of Array.isArray(current.options) ? current.options : []) {
          if (isMap(option) && isText(option.next) && option.next !== "end"
            && stepById.has(option.next) && !reachable.has(option.next)) {
            reachable.add(option.next);
            queue.push(option.next);
          }
        }
      }
      for (const id of stepById.keys()) {
        if (!reachable.has(id)) error(where, label + " の段階 " + id + " にはどこからもたどり着けません");
      }
      const state = new Map(); // 段階 id -> 1: 探索中, 2: 探索済み
      const stack = [];
      const reported = new Set();
      function visit(id) {
        state.set(id, 1);
        stack.push(id);
        const current = stepById.get(id);
        for (const option of Array.isArray(current?.options) ? current.options : []) {
          if (!isMap(option) || !isText(option.next) || option.next === "end" || !stepById.has(option.next)) continue;
          if (state.get(option.next) === 1) {
            const cycle = [...stack.slice(stack.indexOf(option.next)), option.next].join(" > ");
            if (!reported.has(cycle)) {
              reported.add(cycle);
              error(where, label + " の steps に循環があります: " + cycle);
            }
          } else if (!state.has(option.next)) {
            visit(option.next);
          }
        }
        stack.pop();
        state.set(id, 2);
      }
      visit(startId);
    }

    // required / forbidden の id が実在し、重複も共通もないこと。
    function idList(field) {
      const value = task[field];
      if (!Array.isArray(value) || !value.every(isText)) {
        error(where, label + " の " + field + " は選択肢 id の配列にしてください: " + show(value));
        return null;
      }
      const seen = new Set();
      for (const id of value) {
        if (seen.has(id)) error(where, label + " の " + field + " に同じ id が重複しています: " + id);
        seen.add(id);
        if (!optionById.has(id)) error(where, label + " の " + field + " の id " + id + " が選択肢にありません");
      }
      return seen;
    }
    const required = idList("required");
    const forbidden = idList("forbidden");
    if (required && forbidden) {
      for (const id of required) {
        if (forbidden.has(id)) error(where, label + " の id " + id + " は required と forbidden の両方にあります");
      }
    }

    // 経路文字列 (選択肢 id を ">" でつないだもの) を実際にたどる。
    function traversePath(answer) {
      if (typeof answer !== "string" || !answer.trim() || !startId) return null;
      const parts = answer.split(">").map(part => part.trim());
      if (parts.some(part => !part)) return null;
      let current = stepById.get(startId);
      const taken = [];
      for (const part of parts) {
        if (!current) return null; // end に着く前に経路が続いている
        const option = (Array.isArray(current.options) ? current.options : [])
          .find(candidate => isMap(candidate) && candidate.id === part);
        if (!option) return null;
        taken.push(part);
        current = option.next === "end" ? null : stepById.get(option.next);
        if (option.next !== "end" && !current) return null; // next の参照切れ
      }
      return current === null ? taken : null; // end までたどったときだけ経路になる
    }
    for (const kind of ["accept", "reject"]) {
      const answers = task[kind];
      if (!Array.isArray(answers)) continue; // 形式は共通検査で報告済み
      answers.forEach((answer, answerIndex) => {
        const answerLabel = label + " の " + kind + "[" + answerIndex + "]";
        const taken = traversePath(answer);
        if (!taken) {
          error(where, answerLabel + " は開始段階から end までたどれる経路にしてください: " + show(answer));
          return;
        }
        if (!required || !forbidden) return; // id の形式は上で報告済み
        const takenSet = new Set(taken);
        const satisfied = [...required].every(id => takenSet.has(id))
          && ![...forbidden].some(id => takenSet.has(id));
        if (kind === "accept" && !satisfied) {
          error(where, answerLabel + " は必須をすべて含み禁止を含まない経路にしてください: " + show(answer));
        }
        if (kind === "reject" && satisfied) {
          error(where, answerLabel + " は禁止を含むか必須が欠ける経路にしてください: " + show(answer));
        }
      });
    }
  }

  const taskIds = new Set();
  spec.tasks.forEach((task, index) => {
    const label = specPath + " tasks[" + index + "]" + (isMap(task) && isText(task.id) ? "(" + task.id + ")" : "");
    if (!isMap(task)) {
      error(where, label + " はマップにしてください");
      return;
    }
    if (!isText(task.id)) {
      error(where, label + " の id は空でない文字列にしてください: " + show(task.id));
    } else if (taskIds.has(task.id)) {
      error(where, label + " の id が重複しています: " + task.id);
    } else {
      taskIds.add(task.id);
    }
    if (task.type !== "value" && task.type !== "command" && task.type !== "choice" && task.type !== "scenario" && task.type !== "order" && task.type !== "label") {
      error(where, label + " の type は value か command か choice か scenario か order か label にしてください: " + show(task.type));
    }
    for (const key of ["accept", "reject"]) {
      const answers = task[key];
      if (!Array.isArray(answers) || answers.length === 0 || !answers.every(a => typeof a === "string")) {
        error(where, label + " の " + key + " は文字列を 1 つ以上含む配列にしてください");
      }
    }
    if (task.type === "choice") checkChoiceTask(task, label);
    else if (task.type === "scenario") checkScenarioTask(task, label);
    else if (task.type === "order") checkOrderTask(task, label);
    else if (task.type === "label") checkLabelTask(task, label);
  });
}

let catalog;
try {
  const bytes = fs.readFileSync(path.join(root, "catalog.jsonl"));
  catalog = new TextDecoder("utf-8", {fatal: true, ignoreBOM: true}).decode(bytes);
} catch (e) {
  console.error("ERROR catalog.jsonl: 読み込めません: " + e.message);
  process.exit(1);
}
if (catalog.startsWith("\uFEFF")) {
  error("catalog.jsonl", "UTF-8 BOM は使用できません");
  catalog = catalog.slice(1);
}
if (catalog.includes("\r")) warn("catalog.jsonl", "改行は LF にしてください");

const ids = new Set();
const graph = [];
catalog.split(/\r?\n/).forEach((raw, index) => {
  const line = raw.trim();
  if (!line || line.startsWith("#")) return;
  count++;
  const lineWhere = "catalog.jsonl:" + (index + 1);
  let item;
  try {
    item = JSON.parse(line);
  } catch (e) {
    error(lineWhere, "JSON を解析できません: " + e.message);
    return;
  }
  if (!item || typeof item !== "object" || Array.isArray(item)) {
    error(lineWhere, "JSON オブジェクトではありません");
    return;
  }
  const where = isText(item.id) ? lineWhere + " [" + item.id + "]" : lineWhere;
  if (legacy.has(item.id)) legacyCount++;
  else newCount++;

  for (const key of required) {
    if (typeof item[key] !== "string" || item[key].trim() === "") {
      error(where, "必須フィールド " + key + " は空でない文字列にしてください"
        + (key === "version" ? " (例: \"1.0.0\")" : ""));
    }
  }
  if ("version" in item && isText(item.version) && !isVersion(item.version)) {
    error(where, "version は \"MAJOR.MINOR.PATCH\" 形式にしてください: " + show(item.version));
  }
  if (typeof item.id === "string" && item.id) {
    if (ids.has(item.id)) error(where, "id が重複しています: " + item.id + "（master を取り込んで残った場合は node scripts/finish-merge.mjs --resolve-catalog）");
    ids.add(item.id);
    if (/[\\/:*?"<>|\u0000-\u001f]/.test(item.id) || item.id === "." || item.id === "..") {
      error(where, "id はダウンロードファイル名として使えません: " + item.id);
    }
  }
  if (isText(item.tag)) {
    if (/\u3000|\s{2}|^\s|\s$|\s・|・\s/.test(item.tag)) {
      warn(where, "tag の空白をそろえてください (半角スペース 1 つ。「・」の前後には置かない): " + show(item.tag));
    } else if (tagMajors && !tagMajors.has(item.tag.split(" ")[0])) {
      warn(where, "tag の大分類が common-spec.yaml の catalog_tag.majors にありません: " + show(item.tag));
    }
  }
  if (typeof item.color === "string" && item.color && !/^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(item.color)) {
    error(where, "color は #RRGGBB などの16進カラーにしてください");
  }
  if ("author" in item && (typeof item.author !== "string" || !item.author.trim())) {
    error(where, "author は空でない文字列にしてください");
  }
  if ("updated" in item && !validDate(item.updated)) {
    error(where, "updated は YYYY-MM-DD 形式の日付にしてください");
  }
  // New required catalog fields: track / level / prereq / tasks / minutes.
  if (!isText(item.track) || !trackIds.has(item.track)) {
    error(where, "track は tracks.json の id のいずれかにしてください (" + [...trackIds].join(", ") + "): " + show(item.track));
  }
  if (!Number.isInteger(item.level) || item.level < 1 || item.level > 3) {
    error(where, "level は 1〜3 の整数にしてください: " + show(item.level));
  }
  if (!Array.isArray(item.prereq) || !item.prereq.every(isText)) {
    error(where, "prereq は前提教材 id の配列にしてください (なければ []): " + show(item.prereq));
  } else if (new Set(item.prereq).size !== item.prereq.length) {
    error(where, "prereq には同じ id を重ねて書かないでください: " + show(item.prereq));
  }
  if (!Number.isInteger(item.tasks) || item.tasks < 1) {
    error(where, "tasks は 1 以上の整数にしてください (spec.yaml の問題数と一致させます): " + show(item.tasks));
  }
  if (!Number.isInteger(item.minutes) || item.minutes < 1) {
    error(where, "minutes は 1 以上の整数 (目安の分数) にしてください: " + show(item.minutes));
  }
  if (isText(item.id)) graph.push({ id: item.id, prereq: Array.isArray(item.prereq) ? item.prereq : [], where });

  if (!isText(item.path) || !item.path.endsWith("/") || !safeSegments(item.path.slice(0, -1))) {
    error(where, "path は folder/ 形式の相対パスにしてください: " + show(item.path));
    return;
  }
  if (!isText(item.file) || !safeSegments(item.file)) {
    error(where, "file はフォルダ内の相対ファイル名にしてください: " + show(item.file));
    return;
  }
  if (item.file !== "index.html") {
    error(where, "file は index.html にしてください: " + item.file);
  }

  const relative = LESSONS_DIR + "/" + item.path + item.file;
  try {
    const target = path.join(root, ...relative.split("/"));
    if (!existsExact(relative) || !fs.statSync(target).isFile()) {
      error(where, "ファイルがありません: " + relative);
      return;
    }
    if (!insideRoot(target)) {
      error(where, "リポジトリ外のファイルです: " + relative);
      return;
    }
    const bytes = fs.readFileSync(target);
    if (bytes.length > 100 * 1024) {
      warn(where, relative + " は 100KB を超えています (" + (bytes.length / 1024).toFixed(1)
        + " KB)。100KB を超える理由を " + LESSONS_DIR + "/" + item.path + "spec.yaml に書いてください");
    }
    const html = bytes.toString("utf8");
    checkSelfContained(html, where + " (" + relative + ")");
    checkAdditionalResources(html, where + " (" + relative + ")");
    checkLesson(item, html, where);
  } catch (e) {
    error(where, relative + " を読み込めません: " + e.message);
  }
});

// prereq の存在と循環の検査 (全行を読み終えてから)。
{
  const byId = new Map(graph.map(entry => [entry.id, entry]));
  for (const entry of graph) {
    for (const pre of entry.prereq) {
      if (pre === entry.id) error(entry.where, "prereq に自分自身を指定しています: " + pre);
      else if (!ids.has(pre)) error(entry.where, "prereq の教材がカタログにありません: " + pre);
    }
  }
  const state = new Map(); // id -> 1: 探索中, 2: 探索済み
  const stack = [];
  const reported = new Set();
  function visit(id) {
    state.set(id, 1);
    stack.push(id);
    for (const pre of byId.get(id)?.prereq ?? []) {
      if (!byId.has(pre)) continue;
      if (state.get(pre) === 1) {
        const cycle = [...stack.slice(stack.indexOf(pre)), pre].join(" → ");
        if (!reported.has(cycle)) { reported.add(cycle); error("catalog.jsonl", "prereq に循環があります: " + cycle); }
      } else if (!state.has(pre)) {
        visit(pre);
      }
    }
    stack.pop();
    state.set(id, 2);
  }
  for (const entry of graph) if (!state.has(entry.id)) visit(entry.id);
}

// courses.json の lessons が実在することと、コース内の重複がないこと。
if (coursesData) {
  const courseIds = new Set(coursesData.map((course) => isMap(course) ? course.id : null));
  for (const course of coursesData) {
    if (!isMap(course) || !("next" in course)) continue;
    if (!Array.isArray(course.next) || !course.next.every((id) => id !== course.id && courseIds.has(id))) {
      error("courses.json [" + course.id + "]", "next は実在する別のコースの id の配列にしてください: " + show(course.next));
    }
  }
  for (const course of coursesData) {
    if (!isMap(course) || !Array.isArray(course.lessons)) continue;
    const where = "courses.json [" + (isText(course.id) ? course.id : "?") + "]";
    const seen = new Set();
    for (const lessonId of course.lessons) {
      if (!isText(lessonId)) continue;
      if (seen.has(lessonId)) error(where, "lessons に同じ教材が重複しています: " + lessonId);
      seen.add(lessonId);
      if (!ids.has(lessonId)) error(where, "lessons の教材がカタログにありません: " + lessonId);
    }
    // A prerequisite in the same course must come before the lesson.
    const position = new Map(course.lessons.map((id, index) => [id, index]));
    for (const line of fs.readFileSync(path.join(root, "catalog.jsonl"), "utf8").split(/\r?\n/)) {
      let item;
      try { item = JSON.parse(line); } catch { continue; }
      if (!item || !position.has(item.id) || !Array.isArray(item.prereq)) continue;
      for (const pre of item.prereq) {
        if (position.get(pre) > position.get(item.id)) error(where, pre + " は前提なので " + item.id + " より前に置いてください");
      }
    }
  }
}

// 次に作る表に、作り終えた教材の行が残っていないこと。直しの行(fix-<教材id>)は、対応する教材があることだけ確かめる。
const nextList = path.join(root, "docs/proposals/next.tsv");
if (fs.existsSync(nextList)) {
  for (const line of fs.readFileSync(nextList, "utf8").split(/\r?\n/)) {
    const id = line.split("\t")[0];
    if (id.startsWith("fix-")) {
      if (!ids.has(id.slice(4))) warn("docs/proposals/next.tsv", "直しの行に対応する教材がカタログにありません: " + id);
      continue;
    }
    if (ids.has(id)) warn("docs/proposals/next.tsv", "一覧に載った教材の行が残っています。マージ担当がマージするときに消してください: " + id);
  }
}

const failed = errors > 0 || (strict && warnings > 0);
console.log((failed ? "FAILED" : "OK") + ": " + count + " entries (legacy " + legacyCount
  + ", new " + newCount + "), " + errors + " errors, " + warnings + " warnings"
  + (strict ? " [strict]" : ""));
process.exitCode = failed ? 1 : 0;
