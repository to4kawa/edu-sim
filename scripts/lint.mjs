#!/usr/bin/env node
// ESLint と ShellCheck を実行します。Windows でも同じ動きになるよう、
// npm run のシェル展開(*.sh)や npm.cmd の直接起動に頼らず、node で直接呼びます。
// ShellCheck は PATH 上のものを使い、無ければ公式リリースの固定版（SHA-256 確認済み）を
// ユーザーのキャッシュへダウンロードします（npm の shellcheck パッケージは
// decompress の脆弱性を引くため使いません）。
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmodSync, copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import path from 'node:path';

const SHELLCHECK_VERSION = '0.12.0';
const SHELLCHECK_ASSETS = {
  'win32-x64': {
    file: `shellcheck-v${SHELLCHECK_VERSION}.zip`,
    sha256: '42c9b96f4fe8a066c2895af28eb6ddfc95cc90ec17d0b7ddb8ced40237418507',
  },
  'linux-x64': {
    file: `shellcheck-v${SHELLCHECK_VERSION}.linux.x86_64.tar.gz`,
    sha256: '11b3672390576d2dc9d7172d52d51a90f917100b07e0f840a1a96bcc6bc9294e',
  },
  'linux-arm64': {
    file: `shellcheck-v${SHELLCHECK_VERSION}.linux.aarch64.tar.gz`,
    sha256: '67c620344c90f87fe229844d537bc45499c9e6bb93efeb136d0ccf05b6f51aed',
  },
  'darwin-x64': {
    file: `shellcheck-v${SHELLCHECK_VERSION}.darwin.x86_64.tar.gz`,
    sha256: '5d7d970bb3b1f4bbc085bb832931732628969873df9e13678cd0204ab540fc65',
  },
  'darwin-arm64': {
    file: `shellcheck-v${SHELLCHECK_VERSION}.darwin.aarch64.tar.gz`,
    sha256: 'c014f7e5f766d68c9ce6f2cd322f8c2b7e531dc7ad7f008b30ec76b6d606a307',
  },
};

function runNode(script, args) {
  const r = spawnSync(process.execPath, [script, ...args], { stdio: 'inherit' });
  return r.status ?? 1;
}

function works(bin) {
  const r = spawnSync(bin, ['--version'], { stdio: 'ignore' });
  return !r.error && r.status === 0;
}

async function getShellcheck() {
  if (process.env.SHELLCHECK_BIN && works(process.env.SHELLCHECK_BIN)) return process.env.SHELLCHECK_BIN;
  if (works('shellcheck')) return 'shellcheck';

  const key = `${process.platform}-${process.arch}`;
  const asset = SHELLCHECK_ASSETS[key];
  if (!asset) {
    console.error(
      `lint: ShellCheck が見つかりません（${key}）。shellcheck をインストールするか、`
      + 'SHELLCHECK_BIN に実行ファイルのパスを設定してください。',
    );
    return null;
  }

  const cacheBase = process.env.XDG_CACHE_HOME || path.join(homedir(), '.cache');
  const cacheDir = path.join(cacheBase, 'edu-sim', `shellcheck-${SHELLCHECK_VERSION}`, key);
  const exe = process.platform === 'win32' ? 'shellcheck.exe' : 'shellcheck';
  const cached = path.join(cacheDir, exe);
  if (existsSync(cached) && works(cached)) return cached;

  const url = `https://github.com/koalaman/shellcheck/releases/download/v${SHELLCHECK_VERSION}/${asset.file}`;
  const res = await fetch(url);
  if (!res.ok) {
    console.error(`lint: ShellCheck のダウンロードに失敗しました（${res.status}）: ${url}`);
    return null;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  const digest = createHash('sha256').update(buf).digest('hex');
  if (digest !== asset.sha256) {
    console.error(`lint: ShellCheck の SHA-256 が一致しません（期待 ${asset.sha256}、実際 ${digest}）`);
    return null;
  }

  const temp = mkdtempSync(path.join(tmpdir(), 'edu-sim-shellcheck-'));
  try {
    const archive = path.join(temp, asset.file);
    writeFileSync(archive, buf);
    // Windows の zip は System32 の bsdtar で展開する(Git Bash の GNU tar は zip を読めない)。中身は直下の exe。
    const win = process.platform === 'win32';
    const member = win ? exe : `shellcheck-v${SHELLCHECK_VERSION}/${exe}`;
    const tar = win ? path.join(process.env.SystemRoot, 'System32', 'tar.exe') : 'tar';
    const r = spawnSync(tar, ['-xf', archive, '-C', temp, member], { stdio: 'inherit' });
    if (r.error || r.status !== 0) {
      console.error('lint: ShellCheck の展開に失敗しました（tar が必要です）');
      return null;
    }
    mkdirSync(cacheDir, { recursive: true });
    copyFileSync(path.join(temp, member), cached);
    chmodSync(cached, 0o755);
    return cached;
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

let status = 0;

// ESLint
status = runNode('node_modules/eslint/bin/eslint.js', ['.']) || status;

// ShellCheck: scripts/*.sh と .githooks/pre-push を列挙して渡します（Windows の cmd.exe では *.sh が展開されません）。
const shellFiles = [
  ...readdirSync('scripts').filter((f) => f.endsWith('.sh')).sort().map((f) => path.join('scripts', f)),
  '.githooks/pre-push',
].filter((f) => existsSync(f));
const shellcheck = await getShellcheck();
if (shellcheck) {
  const r = spawnSync(shellcheck, shellFiles, { stdio: 'inherit' });
  if (r.error) {
    console.error(`lint: ShellCheck を実行できません: ${r.error.message}`);
    status = 1;
  } else {
    status = (r.status ?? 1) || status;
  }
} else {
  status = 1;
}
process.exit(status);
