import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { manifest, render, stylesheet } from '../scripts/style.mjs';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const { binary } = await getHugo();
const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-style-'));
test.after(() => rmSync(temporary, { recursive: true, force: true }));
const prebuilt = readFileSync(path.join(root, stylesheet), 'utf8');

// PATH without Dart Sass: no directory with a Dart Sass executable, such as node_modules/.bin.
const executables = ['sass', 'dart-sass', 'dart-sass-embedded'].flatMap(name => ['', '.exe', '.cmd', '.bat'].map(extension => name + extension));
const sassless = Object.fromEntries(Object.entries(toolEnv).filter(([key]) => key.toUpperCase() !== 'PATH'));
sassless.PATH = toolEnv.PATH.split(path.delimiter)
  .filter(directory => directory && !executables.some(name => existsSync(path.join(directory, name))))
  .join(path.delimiter);

let count = 0;
function build({ files = {}, sass = false } = {}) {
  const directory = path.join(temporary, String(count++));
  mkdirSync(path.join(directory, 'content'), { recursive: true });
  writeFileSync(path.join(directory, 'content/_index.md'), '---\ntitle: Home\n---\n');
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(directory, file)), { recursive: true });
    writeFileSync(path.join(directory, file), content);
  }
  writeFileSync(path.join(directory, 'hugo.toml'), [
    'baseURL = "https://example.org/"',
    'title = "Test Site"',
    `themesDir = ${JSON.stringify(path.dirname(path.resolve(root)))}`,
    `theme = ${JSON.stringify(path.basename(path.resolve(root)))}`,
    'disableKinds = ["taxonomy", "term", "section", "page", "rss", "sitemap"]',
  ].join('\n'));
  const result = spawnSync(binary, ['--source', directory, '--environment', 'production', '--noBuildLock'], { cwd: directory, env: sass ? toolEnv : sassless, encoding: 'utf8' });
  const output = `${result.stdout}\n${result.stderr}`;
  const [css, ...others] = ['style.min.css', 'style.custom.min.css'].map(file => path.join(directory, 'public/css', file)).filter(file => existsSync(file));
  assert.equal(others.length, 0, 'a site publishes one theme stylesheet');
  return { status: result.status, output, css: css && readFileSync(css, 'utf8'), compiled: css?.endsWith('custom.min.css') };
}

const theme = file => readFileSync(path.join(root, 'assets', file), 'utf8');

test('the prebuilt stylesheet is up to date; run `npm run style` after changing the Sass sources', async () => {
  for (const [file, content] of Object.entries(await render())) {
    assert.equal(readFileSync(path.join(root, file), 'utf8'), content, `${file} is out of date: run \`npm run style\` and commit it`);
  }
});

test('Dart Sass compiles the theme styles into the prebuilt stylesheet', () => {
  // Compiles: the extra file is not imported, so it only makes the theme compile the styles.
  const { status, output, css, compiled } = build({ files: { 'assets/css/_extra.scss': '' }, sass: true });
  assert.equal(status, 0, output);
  assert.ok(compiled);
  assert.equal(css, prebuilt);
});

test('a site that keeps the theme styles builds without Dart Sass', () => {
  const { status, output, css, compiled } = build();
  assert.equal(status, 0, output);
  assert.equal(compiled, false);
  assert.equal(css, prebuilt);
});

test('override files with only comments, and theme files with CRLF line endings, keep the prebuilt stylesheet', () => {
  const { status, output, css, compiled } = build({
    files: {
      'assets/css/_override.scss': '\ufeff// Override variables\n/* none yet */\n\n',
      // A loud comment marker in a line comment is part of the line comment.
      'assets/css/_custom.scss': '// /*! license marker */\n',
      'assets/css/_core/_base.scss': theme('css/_core/_base.scss').replaceAll('\r\n', '\n').replaceAll('\n', '\r\n'),
    },
  });
  assert.equal(status, 0, output);
  assert.equal(compiled, false);
  assert.equal(css, prebuilt);
});

test('a site that changes the theme styles needs Dart Sass, and the error names the changed files', () => {
  for (const files of [
    { 'assets/css/_custom.scss': '.custom { color: red; }\n' },
    // A "/*" in a line comment starts no block comment, and a lone CR ends a line comment.
    { 'assets/css/_custom.scss': '// note /*\n.custom { color: red; }\n/* end */\n' },
    { 'assets/css/_custom.scss': '// /*\n.custom { color: red; }\n// */\n' },
    { 'assets/css/_override.scss': '// comment\r$global-font-size: 18px;\n' },
    { 'assets/css/_override.scss': '/*! loud */\n' },
    { 'assets/css/_core/_base.scss': `${theme('css/_core/_base.scss')}\n.base { color: red; }\n` },
    { 'assets/css/_extra.sass': '' },
    { 'assets/lib/modern-normalize/modern-normalize.css': '' },
  ]) {
    const [file] = Object.keys(files);
    const { status, output } = build({ files });
    assert.notEqual(status, 0, file);
    assert.match(output, /LoveIt compiles css\/style\.scss with Dart Sass/, file);
    assert.ok(output.includes(file.replace('assets/', '')), output);
  }
});

test('Dart Sass compiles the changed theme styles', () => {
  const { status, output, css, compiled } = build({
    files: {
      'assets/css/_override.scss': '$global-link-hover-color: #123456;\n',
      'assets/css/_custom.scss': '.custom { color: red; }\n',
    },
    sass: true,
  });
  assert.equal(status, 0, output);
  assert.ok(compiled);
  assert.notEqual(css, prebuilt);
  assert.match(css, /\.custom\{color:red\}/);
  assert.match(css, /#123456/);
});

test('the manifest lists every Sass source of the theme', () => {
  const { files } = JSON.parse(readFileSync(path.join(root, manifest), 'utf8'));
  assert.ok(files['css/style.scss']);
  assert.ok(files['css/_custom.scss']);
  assert.ok(files['lib/modern-normalize/modern-normalize.css']);
});
