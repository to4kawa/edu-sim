// Build dist/ containing only the files that may be published:
//   index.html, catalog.jsonl, tracks.json, courses.json, 404.html, favicon.ico,
//   common-spec.yaml, per catalog entry <path><file> + <path>spec.yaml,
//   the generated course pages courses/<id>/index.html, and the generated
//   downloads downloads/edu-sim-all.zip + downloads/<track>.zip.
// Sources: lesson files come from lessons/<path>..., the top site's
// index.html / tracks.json / courses.json / 404.html / favicon.ico come from site/,
// and catalog.jsonl / common-spec.yaml stay at the repository root.
// Destination paths in dist/ are unchanged by this layout.
// The publish set is decided by catalog.jsonl, not by scanning folders:
// a lesson folder that is not in the catalog is never published, and a
// catalog entry whose files are missing fails the build.
// Everything else (docs/, scripts/, package.json, ...) stays out.
// .assetsignore does not apply to `wrangler pages deploy`, so the allowlist
// is enforced here instead. Note: a zone WAF rule blocks .yaml/.yml on all
// hosts except edu-sim.to4kawa.dev, which is why specs can be published here.
//
// The catalog / tracks / courses data (and the badge reference date: the
// build date in UTC) are embedded into the built
// index.html and the course pages, so dist/index.html also works over
// file:// where fetch("catalog.jsonl") would be refused. Over HTTP the top
// page still fetches the JSON files as before and only falls back to the
// embedded data if fetching fails.
//
// Zips are written with node: builtins only, stored (no compression).
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = dirname(fileURLToPath(new URL('../package.json', import.meta.url)));
const distDir = join(rootDir, 'dist');

const LESSONS_DIR = 'lessons';
const SITE_DIR = 'site';
// Destination names in dist/; sources differ (see sourceRelFor below).
const SITE_FILES = ['index.html', 'tracks.json', 'courses.json', '404.html', 'favicon.ico'];
const ROOT_FILES = ['catalog.jsonl', 'common-spec.yaml'];
const COPY_ROOT_FILES = [...SITE_FILES, ...ROOT_FILES].filter(file => file !== 'index.html');

// --- Decide the publish set from catalog.jsonl ------------------------------
function safeSegments(value) {
  return value.split('/').every(s => s !== '' && s !== '.' && s !== '..' && !/[\\:?#\s\u0000-\u001f]/.test(s));
}

function readCatalog() {
  const catalogPath = join(rootDir, 'catalog.jsonl');
  if (!existsSync(catalogPath)) throw new Error('required public file missing: catalog.jsonl');
  const entries = [];
  readFileSync(catalogPath, 'utf8').split(/\r?\n/).forEach((raw, index) => {
    const line = raw.trim();
    if (!line || line.startsWith('#')) return;
    let item;
    try {
      item = JSON.parse(line);
    } catch (e) {
      throw new Error(`catalog.jsonl:${index + 1}: JSON を解析できません: ${e.message}`, { cause: e });
    }
    if (!item || typeof item !== 'object' || Array.isArray(item)
      || typeof item.path !== 'string' || typeof item.file !== 'string') {
      throw new Error(`catalog.jsonl:${index + 1}: path と file を持つオブジェクトにしてください`);
    }
    if (!item.path.endsWith('/') || !safeSegments(item.path.slice(0, -1))
      || !safeSegments(item.file)) {
      throw new Error(`catalog.jsonl:${index + 1} [${item.id}]: path/file が安全な相対パスではありません: ${item.path}${item.file}`);
    }
    if (typeof item.id !== 'string' || !item.id || /[\\/\u0000-\u001f]/.test(item.id)) {
      throw new Error(`catalog.jsonl:${index + 1}: id がダウンロードファイル名として使えません: ${JSON.stringify(item.id)}`);
    }
    entries.push(item);
  });
  return entries;
}

// Map a published (dist) path back to its source path in the repo.
function sourceRelFor(destRel) {
  if (SITE_FILES.includes(destRel)) return SITE_DIR + '/' + destRel;
  if (catalog.some(item => destRel === item.path + item.file || destRel === item.path + 'spec.yaml')) {
    return LESSONS_DIR + '/' + destRel;
  }
  return destRel;
}

function readJson(name) {
  const filePath = join(rootDir, SITE_DIR, name);
  if (!existsSync(filePath)) throw new Error(`required public file missing: ${name}`);
  try {
    return JSON.parse(readFileSync(filePath, 'utf8'));
  } catch (e) {
    throw new Error(`${name}: JSON を解析できません: ${e.message}`, { cause: e });
  }
}

const catalog = readCatalog();
const byId = new Map();
for (const item of catalog) {
  if (byId.has(item.id)) throw new Error(`catalog.jsonl: id が重複しています: ${item.id}`);
  byId.set(item.id, item);
}

const tracksData = readJson('tracks.json');
if (!tracksData || !Array.isArray(tracksData.tracks) || tracksData.tracks.length === 0) {
  throw new Error('tracks.json: tracks は 1 件以上の配列にしてください');
}
const tracks = tracksData.tracks;
const trackById = new Map();
for (const [index, track] of tracks.entries()) {
  if (!track || typeof track.id !== 'string' || !track.id
    || typeof track.label !== 'string' || !track.label
    || typeof track.color !== 'string' || !/^#[0-9a-f]{3,8}$/i.test(track.color)) {
    throw new Error(`tracks.json tracks[${index}]: id・label・color を持つオブジェクトにしてください`);
  }
  if (trackById.has(track.id)) throw new Error(`tracks.json: id が重複しています: ${track.id}`);
  trackById.set(track.id, track);
}
for (const item of catalog) {
  if (!trackById.has(item.track)) {
    throw new Error(`catalog entry [${item.id}]: track が tracks.json にありません: ${JSON.stringify(item.track)}`);
  }
}

const coursesData = readJson('courses.json');
if (!coursesData || !Array.isArray(coursesData.courses) || coursesData.courses.length === 0) {
  throw new Error('courses.json: courses は 1 件以上の配列にしてください');
}
const courses = coursesData.courses;
{
  const seenCourses = new Set();
  for (const [index, course] of courses.entries()) {
    if (!course || typeof course.id !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(course.id)
      || typeof course.title !== 'string' || !course.title
      || !Array.isArray(course.lessons) || course.lessons.length === 0) {
      throw new Error(`courses.json courses[${index}]: id・title・lessons を持つオブジェクトにしてください`);
    }
    if (seenCourses.has(course.id)) throw new Error(`courses.json: id が重複しています: ${course.id}`);
    seenCourses.add(course.id);
    const seenLessons = new Set();
    for (const lessonId of course.lessons) {
      if (!byId.has(lessonId)) throw new Error(`courses.json [${course.id}]: lessons の教材がカタログにありません: ${lessonId}`);
      if (seenLessons.has(lessonId)) throw new Error(`courses.json [${course.id}]: lessons に重複があります: ${lessonId}`);
      seenLessons.add(lessonId);
    }
  }
}

// Publish list (dist paths): site/root files + each catalog entry's
// file and spec.yaml. Sources are resolved via sourceRelFor().
const publishList = [];
for (const file of [...SITE_FILES, ...ROOT_FILES]) publishList.push(file);
for (const item of catalog) {
  publishList.push(item.path + item.file);
  publishList.push(item.path + 'spec.yaml');
}

// Fail before touching dist/ if anything the catalog promises is missing.
for (const rel of [...new Set(publishList)]) {
  const srcRel = sourceRelFor(rel);
  if (!existsSync(join(rootDir, srcRel)) || !statSync(join(rootDir, srcRel)).isFile()) {
    const entry = catalog.find(item => rel === item.path + item.file || rel === item.path + 'spec.yaml');
    throw new Error(`catalog entry file missing: ${srcRel}` + (entry ? ` (id: ${entry.id})` : ''));
  }
}

// --- Embedded data for the top page and the course pages --------------------
// Badge reference date: the actual build date (UTC). The top page badges
// lessons updated within 14 days of it, limited to the last 8 such lessons
// in catalog order.
const referenceDate = new Date().toISOString().slice(0, 10);
const embeddedData = { catalog, tracks, courses, referenceDate };

function jsonForScript(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}

const EMBED_TOKEN = '__EDU_SIM_EMBEDDED_DATA__';
const sourceIndex = readFileSync(join(rootDir, SITE_DIR, 'index.html'), 'utf8');
if (sourceIndex.split(EMBED_TOKEN).length !== 2) {
  throw new Error(`${SITE_DIR}/index.html: 埋め込み用トークン ${EMBED_TOKEN} がちょうど 1 か所必要です`);
}
const builtIndex = sourceIndex.replace(EMBED_TOKEN, () => jsonForScript(embeddedData));

// --- Course pages ------------------------------------------------------------
function escapeHtml(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function prereqLinks(item) {
  const prereq = Array.isArray(item.prereq) ? item.prereq : [];
  if (prereq.length === 0) return '<span>なし</span>';
  return prereq.map(id => {
    const pre = byId.get(id);
    if (!pre) return `<span>${escapeHtml(id)}</span>`;
    return `<a href="../../${escapeHtml(pre.path + pre.file)}">${escapeHtml(pre.title)}</a>`;
  }).join('、');
}

function coursePage(course) {
  const nextLinks = (course.next || []).map(id =>
    `<a href="../${escapeHtml(id)}/index.html">${escapeHtml(courses.find(c => c.id === id).title)}</a>`).join('、');
  const next = nextLinks ? `  <p class="next">次に進むコース: ${nextLinks}</p>\n` : '';
  const items = course.lessons.map((lessonId, index) => {
    const item = byId.get(lessonId);
    const track = trackById.get(item.track);
    return `      <li class="lesson">
        <p class="step">${index + 1}.</p>
        <div class="lesson-body">
          <h2><a href="../../${escapeHtml(item.path + item.file)}">${escapeHtml(item.title)}</a></h2>
          <p class="meta"><span class="tag" style="color:${escapeHtml(track.color)}">${escapeHtml(item.tag)}</span>・レベル ${escapeHtml(item.level)}・問題 ${escapeHtml(item.tasks)}問・目安 ${escapeHtml(item.minutes)}分</p>
          <p class="desc">${escapeHtml(item.desc)}</p>
          <p class="prereq">前提: ${prereqLinks(item)}</p>
        </div>
      </li>`;
  }).join('\n');
  const hours = Math.round(course.lessons.reduce((sum, id) => sum + byId.get(id).minutes, 0) / 30) / 2;
  const total = `全${course.lessons.length}本・目安 約${hours}時間`;
  const description = typeof course.description === 'string' && course.description
    ? `  <p class="lead">${escapeHtml(course.description)}</p>\n`
    : '';
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(course.title)} | edu-sim</title>
<style>
  :root{--bg:#0b1018;--panel:#151d2b;--line:#2b3a52;--text:#e3ecf8;--dim:#93a4bb;--accent:#58a6ff;}
  *{box-sizing:border-box}
  body{margin:0;background:radial-gradient(1200px 600px at 50% -10%,#17263c 0%,var(--bg) 60%);color:var(--text);font-family:system-ui,"Segoe UI",Meiryo,sans-serif;min-height:100vh}
  .wrap{max-width:920px;margin:0 auto;padding:48px 20px 60px}
  h1{font-size:26px;margin:0 0 8px}
  .lead{color:var(--dim);margin:0 0 24px;line-height:1.6}
  .total{color:var(--dim);margin:0 0 16px;font-size:13px}
  .back{display:inline-block;margin-bottom:20px;color:var(--accent);text-decoration:none;font-size:14px}
  .back:hover{text-decoration:underline}
  ol.lessons{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}
  .lesson{display:flex;gap:12px;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:16px 18px;min-width:0}
  .step{margin:0;color:var(--accent);font-weight:700;font-size:18px}
  .lesson-body{min-width:0;flex:1}
  .lesson h2{font-size:17px;margin:2px 0 6px}
  .lesson h2 a{color:inherit;text-decoration:none}
  .lesson h2 a:hover{text-decoration:underline}
  .meta{margin:0 0 6px;font-size:12px;color:var(--dim);line-height:1.6}
  .desc{margin:0 0 8px;color:var(--dim);font-size:13px;line-height:1.55}
  .prereq{margin:0;font-size:12px;color:var(--dim);line-height:1.6}
  .prereq a{color:var(--accent)}
  .next{margin-top:24px;line-height:1.8}
  .next a{color:var(--accent)}
  footer{margin-top:32px;color:var(--dim);font-size:12px;line-height:1.6}
  a:focus-visible,button:focus-visible,input:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
</style>
</head>
<body>
<div class="wrap">
  <a class="back" href="../../index.html">トップページ（edu-sim — IT・AI 学習シミュレータ）に戻る</a>
  <h1>${escapeHtml(course.title)}</h1>
${description}  <p class="total">${total}</p>
  <ol class="lessons">
${items}
  </ol>
${next}  <footer>各教材は単一 HTML です。タイトルから開いて、オフラインで使えます。</footer>
</div>
<script id="embedded-data" type="application/json">${jsonForScript({ ...embeddedData, course })}</script>
</body>
</html>
`;
}

// --- Zips (stored, node: builtins only) --------------------------------------
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let crc = 0xffffffff;
  for (const byte of buf) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function dosDateTime(date) {
  const clamped = new Date(Math.min(Math.max(date.getTime(), Date.UTC(1980, 0, 1)), Date.UTC(2107, 11, 31, 23, 59, 58)));
  const time = (clamped.getUTCHours() << 11) | (clamped.getUTCMinutes() << 5) | (clamped.getUTCSeconds() >> 1);
  const day = ((clamped.getUTCFullYear() - 1980) << 9) | ((clamped.getUTCMonth() + 1) << 5) | clamped.getUTCDate();
  return { time, day };
}

function zipStored(entries) {
  // entries: [{ name, data: Buffer, mtime: Date }]
  const localChunks = [];
  const centralChunks = [];
  let offset = 0;
  for (const entry of entries) {
    const name = Buffer.from(entry.name, 'utf8');
    const crc = crc32(entry.data);
    const { time, day } = dosDateTime(entry.mtime);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0, 6);
    local.writeUInt16LE(0, 8); // stored
    local.writeUInt16LE(time, 10);
    local.writeUInt16LE(day, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(entry.data.length, 18);
    local.writeUInt32LE(entry.data.length, 22);
    local.writeUInt16LE(name.length, 26);
    local.writeUInt16LE(0, 28);
    localChunks.push(local, name, entry.data);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0, 8);
    central.writeUInt16LE(0, 10); // stored
    central.writeUInt16LE(time, 12);
    central.writeUInt16LE(day, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(entry.data.length, 20);
    central.writeUInt32LE(entry.data.length, 24);
    central.writeUInt16LE(name.length, 28);
    central.writeUInt32LE(offset, 42);
    centralChunks.push(central, name);
    offset += local.length + name.length + entry.data.length;
  }
  const centralSize = centralChunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(centralSize, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...localChunks, ...centralChunks, end]);
}

function lessonZipEntries(items) {
  return items.map(item => {
    const src = join(rootDir, LESSONS_DIR, item.path + item.file);
    return { name: `${item.id}.html`, data: readFileSync(src), mtime: statSync(src).mtime };
  });
}

const generated = []; // { rel, content: string | Buffer }
generated.push({ rel: 'index.html', content: builtIndex });
for (const course of courses) {
  generated.push({ rel: `courses/${course.id}/index.html`, content: coursePage(course) });
}
generated.push({ rel: 'downloads/edu-sim-all.zip', content: zipStored(lessonZipEntries(catalog)) });
for (const track of tracks) {
  const items = catalog.filter(item => item.track === track.id);
  generated.push({ rel: `downloads/${track.id}.zip`, content: zipStored(lessonZipEntries(items)) });
}

// --- Copy + write -------------------------------------------------------------
rmSync(distDir, { recursive: true, force: true });
mkdirSync(distDir, { recursive: true });

const copied = [];
function copyFrom(srcRel, dstRel) {
  const src = join(rootDir, srcRel);
  const dst = join(distDir, dstRel);
  mkdirSync(dirname(dst), { recursive: true });
  copyFileSync(src, dst);
  copied.push(dstRel.split(sep).join('/'));
}
function writeInto(rel, content) {
  const dst = join(distDir, rel);
  mkdirSync(dirname(dst), { recursive: true });
  writeFileSync(dst, content);
  copied.push(rel.split(sep).join('/'));
}

for (const rel of [...new Set([...COPY_ROOT_FILES])]) copyFrom(sourceRelFor(rel), rel);
function withHomeLink(html) {
  if (html.includes('← 一覧')) return html;
  return html.replace('</h1>', '</h1>\n  <a class="home" href="https://edu-sim.to4kawa.dev/" style="color:var(--dim,#93a4bb);font-size:12px;text-decoration:none">← 一覧</a>');
}
for (const item of catalog) {
  const src = join(rootDir, LESSONS_DIR, item.path + item.file);
  writeInto(item.path + item.file, withHomeLink(readFileSync(src, 'utf8')));
  copyFrom(LESSONS_DIR + '/' + item.path + 'spec.yaml', item.path + 'spec.yaml');
}
for (const file of generated) writeInto(file.rel, file.content);

// Safety net: fail the build if anything outside the allowlist slips in.
const ALLOWED = /^(index\.html|catalog\.jsonl|tracks\.json|courses\.json|404\.html|favicon\.ico|common-spec\.yaml|courses\/[^/]+\/index\.html|downloads\/[^/]+\.zip|(?:[^/]+\/)+(?:index\.html|spec\.yaml))$/;
const ALLOWED_SET = new Set([
  ...COPY_ROOT_FILES,
  ...catalog.flatMap(item => [item.path + item.file, item.path + 'spec.yaml']),
  ...generated.map(file => file.rel)
]);
function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else {
      const rel = relative(distDir, full).split(sep).join('/');
      if (!ALLOWED.test(rel) || !ALLOWED_SET.has(rel)) {
        throw new Error(`unexpected file in dist: ${rel} (stat ${statSync(full).size} bytes)`);
      }
    }
  }
}
walk(distDir);

console.log(`dist built: ${copied.length} files (${copied.join(', ')})`);
