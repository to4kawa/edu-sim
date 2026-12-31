// Build dist/ containing only the files that may be published:
//   index.html, catalog.jsonl, 404.html, common-spec.yaml, and per lesson
//   <material>/index.html + <material>/spec.yaml (the AI regeneration spec).
// Everything else (docs/, scripts/, package.json, ...) stays out.
// .assetsignore does not apply to `wrangler pages deploy`, so the allowlist
// is enforced here instead. Note: a zone WAF rule blocks .yaml/.yml on all
// hosts except edu-sim.to4kawa.dev, which is why specs can be published here.
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = dirname(fileURLToPath(new URL('../package.json', import.meta.url)));
const distDir = join(rootDir, 'dist');

const ROOT_FILES = ['index.html', 'catalog.jsonl', '404.html', 'common-spec.yaml'];
// Top-level dirs that are never lessons, even if they contain an index.html.
const DENY_DIRS = new Set(['node_modules', 'dist', 'scripts', 'docs', '.git', '.github']);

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

for (const file of ROOT_FILES) {
  if (!existsSync(join(rootDir, file))) {
    throw new Error(`required public file missing: ${file}`);
  }
  copyInto(file);
}

for (const entry of readdirSync(rootDir, { withFileTypes: true })) {
  if (!entry.isDirectory() || entry.name.startsWith('.') || DENY_DIRS.has(entry.name)) continue;
  const lessonIndex = join(entry.name, 'index.html');
  if (!existsSync(join(rootDir, lessonIndex))) continue;
  copyInto(lessonIndex);
  const lessonSpec = join(entry.name, 'spec.yaml');
  if (!existsSync(join(rootDir, lessonSpec))) {
    throw new Error(`lesson missing spec.yaml: ${entry.name}/`);
  }
  copyInto(lessonSpec);
}

// Safety net: fail the build if anything outside the allowlist slips in.
const ALLOWED = /^(index\.html|catalog\.jsonl|404\.html|common-spec\.yaml|[^/]+\/(index\.html|spec\.yaml))$/;
function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else {
      const rel = relative(distDir, full).split(sep).join('/');
      if (!ALLOWED.test(rel)) {
        throw new Error(`unexpected file in dist: ${rel} (stat ${statSync(full).size} bytes)`);
      }
    }
  }
}
walk(distDir);

console.log(`dist built: ${copied.length} files (${copied.join(', ')})`);
