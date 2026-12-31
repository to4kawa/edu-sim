#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const required = ["id", "path", "file", "tag", "title", "desc", "color"];
let errors = 0;
let warnings = 0;
let count = 0;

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
  if (imports.some(re => re.test(html))) report("import を使用しています");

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
catalog.split(/\r?\n/).forEach((raw, index) => {
  const line = raw.trim();
  if (!line || line.startsWith("#")) return;
  count++;
  const where = "catalog.jsonl:" + (index + 1);
  let item;
  try {
    item = JSON.parse(line);
  } catch (e) {
    error(where, "JSON を解析できません: " + e.message);
    return;
  }
  if (!item || typeof item !== "object" || Array.isArray(item)) {
    error(where, "JSON オブジェクトではありません");
    return;
  }

  let complete = true;
  for (const key of required) {
    if (typeof item[key] !== "string" || item[key].trim() === "") {
      error(where, "必須フィールド " + key + " は空でない文字列にしてください");
      complete = false;
    }
  }
  if (typeof item.id === "string" && item.id) {
    if (ids.has(item.id)) error(where, "id が重複しています: " + item.id);
    ids.add(item.id);
    if (/[\\/:*?"<>|\u0000-\u001f]/.test(item.id) || item.id === "." || item.id === "..") {
      error(where, "id はダウンロードファイル名として使えません: " + item.id);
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
  if (!complete) return;

  if (!item.path.endsWith("/") || !safeSegments(item.path.slice(0, -1))) {
    error(where, "path は folder/ 形式の相対パスにしてください: " + item.path);
    return;
  }
  if (!safeSegments(item.file)) {
    error(where, "file はフォルダ内の相対ファイル名にしてください: " + item.file);
    return;
  }

  const relative = item.path + item.file;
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
      warn(where, relative + " は 100KB を超えています (" + (bytes.length / 1024).toFixed(1) + " KB)");
    }
    checkSelfContained(bytes.toString("utf8"), where + " (" + relative + ")");
  } catch (e) {
    error(where, relative + " を読み込めません: " + e.message);
  }
});

console.log((errors ? "FAILED" : "OK") + ": " + count + " entries, " + errors + " errors, " + warnings + " warnings");
process.exitCode = errors ? 1 : 0;
