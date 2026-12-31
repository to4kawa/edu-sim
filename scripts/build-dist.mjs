// Build dist/ containing only the files that may be published:
//   index.html, catalog.jsonl, 404.html, common-spec.yaml, and per catalog
//   entry <path><file> + <path>spec.yaml.
// The publish set is decided by catalog.jsonl, not by scanning folders:
// a lesson folder that is not in the catalog is never published, and a
// catalog entry whose files are missing fails the build.
// Everything else (docs/, scripts/, package.json, ...) stays out.
// .assetsignore does not apply to `wrangler pages deploy`, so the allowlist
// is enforced here instead. Note: a zone WAF rule blocks .yaml/.yml on all
// hosts except edu-sim.to4kawa.dev, which is why specs can be published here.
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = dirname(fileURLToPath(new URL('../package.json', import.meta.url)));
const distDir = join(rootDir, 'dist');

const ROOT_FILES = ['index.html', 'catalog.jsonl', '404.html', 'common-spec.yaml'];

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
      throw new Error(`catalog.jsonl:${index + 1}: JSON を解析できません: ${e.message}`);
    }
    if (!item || typeof item !== 'object' || Array.isArray(item)
      || typeof item.path !== 'string' || typeof item.file !== 'string') {
      throw new Error(`catalog.jsonl:${index + 1}: path と file を持つオブジェクトにしてください`);
    }
    if (!item.path.endsWith('/') || !safeSegments(item.path.slice(0, -1))
      || !safeSegments(item.file)) {
      throw new Error(`catalog.jsonl:${index + 1} [${item.id}]: path/file が安全な相対パスではありません: ${item.path}${item.file}`);
    }
    entries.push(item);
  });
  return entries;
}

const catalog = readCatalog();

// Publish list: root files + each catalog entry's file and spec.yaml.
const publishList = [];
for (const file of ROOT_FILES) publishList.push(file);
for (const item of catalog) {
  publishList.push(item.path + item.file);
  publishList.push(item.path + 'spec.yaml');
}

// Fail before touching dist/ if anything the catalog promises is missing.
for (const rel of [...new Set(publishList)]) {
  if (!existsSync(join(rootDir, rel)) || !statSync(join(rootDir, rel)).isFile()) {
    const entry = catalog.find(item => rel === item.path + item.file || rel === item.path + 'spec.yaml');
    throw new Error(`catalog entry file missing: ${rel}` + (entry ? ` (id: ${entry.id})` : ''));
  }
}

// --- Copy -------------------------------------------------------------------
rmSync(distDir, { recursive: true, force: true });
mkdirSync(distDir, { recursive: true });

const copied = [];
function copyInto(rel) {
  const src = join(rootDir, rel);
  const dst = join(distDir, rel);
  mkdirSync(dirname(dst), { recursive: true });
  copyFileSync(src, dst);
  copied.push(rel.split(sep).join('/'));
}

for (const rel of [...new Set(publishList)]) copyInto(rel);

// Safety net: fail the build if anything outside the allowlist slips in.
const ALLOWED = /^(index\.html|catalog\.jsonl|404\.html|common-spec\.yaml|(?:[^/]+\/)+(?:index\.html|spec\.yaml))$/;
const ALLOWED_SET = new Set(publishList);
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
