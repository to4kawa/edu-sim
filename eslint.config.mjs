import js from '@eslint/js';
import globals from 'globals';

export default [
  {
    ignores: ['node_modules/**', 'dist/**', 'lessons/**', 'docs/**', '.venv/**', 'test-results/**'],
  },
  js.configs.recommended,
  {
    files: ['scripts/**/*.mjs', '*.mjs'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.node },
    },
  },
  {
    // page.evaluate() の中など、ブラウザ側の名前も使うファイル。
    files: ['tests/**/*.mjs', 'scripts/check-overflow.mjs', 'scripts/review-export.mjs'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.node, ...globals.browser },
    },
  },
  {
    // Cloudflare Pages Functions。ブラウザと同じWeb API(Request/Response/fetch等)を使う。
    files: ['functions/**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.browser },
    },
    rules: {
      'no-control-regex': 'off',
    },
  },
  {
    // パスに含まれる制御文字を検出するための正規表現。
    files: ['scripts/build-dist.mjs', 'scripts/check-catalog.mjs'],
    rules: {
      'no-control-regex': 'off',
    },
  },
  {
    // shared/*.js は教材 HTML に書き写して使うブラウザ用コード。
    // shared/ を直すと全使用教材の版上げが必要になるため、既存コードに合わせて規則を緩める。
    files: ['shared/**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'script',
      globals: { ...globals.browser, TASKS: 'writable', UI: 'writable' },
    },
    rules: {
      'no-useless-assignment': 'off',
      'no-fallthrough': 'off',
      'no-ex-assign': 'off',
      'no-control-regex': 'off',
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' }],
    },
  },
];
