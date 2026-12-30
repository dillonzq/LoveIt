import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';
import { compileCompat, normalize, properties } from './style-compat.mjs';

const { binary } = await getHugo();
const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-style-'));
test.after(() => rmSync(temporary, { recursive: true, force: true }));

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
  const [css, compat, custom] = ['style', 'style.sass', 'custom'].map(name => path.join(directory, `public/css/${name}.min.css`)).map(file => existsSync(file) ? readFileSync(file, 'utf8') : undefined);
  const page = path.join(directory, 'public/index.html');
  const links = existsSync(page) ? readFileSync(page, 'utf8').match(/\/css\/[\w.]*css/g) : [];
  // The styles of the style shortcode, in a file named after its hash.
  const shortcodes = links?.filter(link => /\/[0-9a-f]{6}\.min\.css$/.test(link)).map(link => readFileSync(path.join(directory, 'public', link), 'utf8'));
  return { status: result.status, output, css, compat, custom, links, shortcode: shortcodes?.join('') };
}

const source = file => readFileSync(path.join(root, 'assets/css', file), 'utf8');
const plain = build();

test('a site without styles of its own builds without Dart Sass', () => {
  assert.equal(plain.status, 0, plain.output);
  assert.doesNotMatch(plain.output, /WARN/);
  assert.deepEqual(plain.links, ['/css/style.min.css']);
  // Older browsers get no nested rules.
  assert.doesNotMatch(plain.css, /&/);
});

test('style files with only comments need no Dart Sass', () => {
  const { status, output, css, compat } = build({
    files: {
      'assets/css/_override.scss': '\ufeff// Override variables\n/* none yet */\n\n',
      // A loud comment marker in a line comment is part of the line comment.
      'assets/css/_custom.scss': '// /*! license marker */\n',
    },
  });
  assert.equal(status, 0, output);
  assert.equal(compat, undefined);
  assert.equal(css, plain.css);
  assert.doesNotMatch(output, /WARN/);
});

test('a site with styles in Sass needs Dart Sass, and the error names the files', () => {
  for (const files of [
    // A "/*" in a line comment starts no block comment, and a lone CR ends a line comment.
    { 'assets/css/_custom.scss': '// note /*\n.custom { color: red; }\n/* end */\n' },
    { 'assets/css/_custom.scss': '// /*\n.custom { color: red; }\n// */\n' },
    { 'assets/css/_override.scss': '// comment\r$global-font-size: 18px;\n' },
    { 'assets/css/_override.scss': '/*! loud */\n' },
  ]) {
    const [file] = Object.keys(files);
    const { status, output } = build({ files });
    assert.notEqual(status, 0, file);
    assert.match(output, /LoveIt compiles css\/style\.sass\.scss with Dart Sass/, file);
    assert.ok(output.includes(file.replace('assets/', '')), output);
  }
});

test('custom.css follows the theme styles in the same file, without Dart Sass', () => {
  const { status, output, css, links } = build({
    files: { 'assets/css/custom.css': '@import url("https://example.org/font.css");\n:root { --page-width: 70%; }\n.custom { color: red; &:hover { color: blue; } }\n.static { background: url("/images/static.png"); }\n' },
  });
  assert.equal(status, 0, output);
  assert.deepEqual(links, ['/css/style.min.css']);
  // Browsers ignore an @import after other rules.
  assert.match(css, /^@charset "UTF-8";@import"https:\/\/example\.org\/font\.css";/);
  assert.ok(css.endsWith(':root{--page-width: 70%}.custom{color:red}.custom:hover{color:#00f}.static{background:url(/images/static.png)}\n'), css.slice(-200));
});

test('_override.scss and _custom.scss, which are deprecated, go between the theme styles and custom.css', () => {
  const { status, output, css, compat, custom, links } = build({
    files: {
      'assets/css/_override.scss': '@import url("https://example.org/font.css");\n$code-background-color: #123456;\n$code-font-family: Fira Mono, "Source Code Pro", monospace;\n',
      'assets/css/_custom.scss': '@import "partials/more";\n.custom { color: $code-background-color; @include border-radius(1px); @include link(true, true); }\n',
      'assets/css/partials/_more.scss': '.more { color: red; }\n',
      'assets/css/custom.css': '.last { color: red; }\n',
    },
    sass: true,
  });
  assert.equal(status, 0, output);
  assert.equal(css, plain.css);
  assert.deepEqual(links, ['/css/style.min.css', '/css/style.sass.min.css', '/css/custom.min.css']);
  assert.match(compat, /^@import"https:\/\/example\.org\/font\.css";/);
  assert.match(compat, /--code-background-color: #123456/);
  assert.match(compat, /--code-font-family: Fira Mono, "Source Code Pro", monospace/);
  // The shades derived from the color change with it; other variables are left out.
  assert.match(compat, /--code-header-background-color: /);
  assert.doesNotMatch(compat, /--global-font-color|--code-highlight|--admonition|--waline/);
  assert.match(compat, /\.more\{color:red\}/);
  assert.ok(compat.indexOf('.more{color:red}') < compat.indexOf('.custom{color:#123456'));
  assert.equal(custom, '.last{color:red}\n');
  assert.equal(output.match(/css\/_override\.scss, css\/_custom\.scss is deprecated since v1\.0\.0/g)?.length, 1, output);
});

test('the style shortcode takes CSS, and Sass syntax in it is deprecated but works', () => {
  const page = style => ({ 'content/_index.md': `---\ntitle: Home\n---\n{{< style \`${style}\` >}}Text{{< /style >}}\n` });
  const url = 'background: url("../images/a.png?b=1&c=2");';
  const css = build({ files: page(`color: red; ${url} &:hover, a[href$=".pdf"] { color: rgba(0, 0, 0, .5); }`) });
  assert.equal(css.status, 0, css.output);
  assert.doesNotMatch(css.output, /WARN/);
  assert.match(css.shortcode, /^#[\w-]+\{color:red;background:url\(\.\.\/images\/a\.png\?b=1&c=2\)\}#[\w-]+:hover,#[\w-]+ a\[href\$=["']?\.pdf["']?\]\{color:/);

  // Strings, comments and URLs may contain anything.
  const text = build({ files: page(`/* $red // don't */ background: url(https://example.org/?a=1&b=2); filter: saturate(2) grayscale() invert(var(--x)); &::before { content: "$10 // it's #1"; } h2::before { content: "## "; } a[href^="https://"], a[href*='a=1&b=2'] { color: red; }`) });
  assert.equal(text.status, 0, text.output);
  assert.doesNotMatch(text.output, /WARN/);

  for (const style of [
    '$颜色: red; color: $颜色;', 'color: rgba(Red, .5);', 'color: complement(#0ff);', 'color: invert(#0ff);', '// note\ncolor: red;', 'color: red; // note\n', '&-x { color: red; }',
    '@keyframes x { to { color: red; } }', 'border: { color: red; }', '&::before { content: "#{red}"; }',
  ]) {
    const { status, output, shortcode } = build({ files: page(style), sass: true });
    assert.equal(status, 0, output);
    assert.match(output, /Sass syntax in the style shortcode is deprecated .* in _index\.md\./, style);
    assert.match(shortcode, /red|rgba\(255/, style);
  }
});

test('a copy of the variables of an earlier version keeps its values', () => {
  const { status, output, compat, links } = build({
    files: { 'assets/css/_variables.scss': source('_compat/_variables.scss').replace('$global-font-size: 16px', '$global-font-size: 18px') },
    sass: true,
  });
  assert.equal(status, 0, output);
  assert.match(compat, /--global-font-size: 18px/);
  assert.deepEqual(links, ['/css/style.min.css', '/css/style.sass.min.css']);
});

test('a site can replace a CSS file of the theme, and is warned about the Sass files that no longer apply', () => {
  const { status, output, css } = build({
    files: {
      'assets/css/_core/_footer.css': '.replaced { color: red; }\n',
      'assets/css/_core/_header.scss': '.header { color: red; }\n',
      'assets/css/_mixin/_link.scss': '@mixin link {}\n',
      'assets/css/_partial/_mine.scss': '.mine { color: red; }\n',
    },
  });
  assert.equal(status, 0, output);
  assert.match(css, /\.replaced\{color:red\}/);
  assert.match(output, /these files no longer have an effect: css\/_core\/_header\.scss, css\/_mixin\/_link\.scss\./);
});

test('changed lists of the highlight and of the admonitions get rules of their own', async () => {
  const css = await compileCompat([
    '$code-highlight-color-map: ("k": #ff0000);',
    '$code-highlight-color-map-dark: ();',
    '$admonition-color-list: "note" #448aff rgba(68, 138, 255, 0.1), "mine" #00ff00 rgba(0, 255, 0, .1);',
  ].join('\n'));
  assert.match(css, /:is\(\.k\) \{\s*color: var\(--code-highlight-k\)/);
  assert.match(css, /:is\(\.kc\) \{\s*color: inherit/);
  assert.match(css, /\.admonition\.mine \{\s*--admonition-color: var\(--admonition-mine-color\)/);
  assert.match(css, /\.admonition\.tip \{\s*--admonition-color: var\(--admonition-note-color\)/);
  assert.equal(properties(css, ':root')['--admonition-mine-color'], '#00ff00');

  // Without a light color of their own, the comments have the color of the text around them.
  const light = await compileCompat('$code-highlight-color-map: ("k": #ff0000);');
  assert.equal(properties(light, ':root')['--code-highlight-c'], 'initial');
});

test('the defaults of the Sass variables are those of the theme styles', async () => {
  // Nothing changes without overrides.
  assert.doesNotMatch(await compileCompat(), /[{:]/);

  const all = await compileCompat('', [
    '.root { @include loveit-variables($theme-variables); @include loveit-variables(loveit-theme($scrollbar-colors, 1)); @include loveit-variables(loveit-theme($theme-colors, 1)); }',
    '.dark { @include loveit-variables(loveit-theme($theme-colors, 2)); }',
    '.dark-scrollbar { @include loveit-variables(loveit-theme($scrollbar-colors, 2)); }',
    '.waline { @include loveit-variables($waline-colors); }',
    '.waline-dark { @include loveit-variables($waline-colors-dark); }',
  ].join('\n'));
  // Without comments, which can end the declarations of a block early.
  const css = ['_core/_variables.css', '_core/_base.css', '_partial/_single/_comment.css'].map(source).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
  const light = properties(css, ':root');
  const colors = object => Object.fromEntries(Object.entries(object).filter(([name]) => !/^--(page|hero|content|radius|floating)-/.test(name))
    .map(([name, value]) => [name, normalize(value.replace(/^var\((.*)\)$/, (_, other) => object[other] ?? light[other]))]).sort());
  for (const [selector, computed] of [
    [':root', '.root'],
    ['[theme=dark]', '.dark'],
    ['body:not([theme])', '.dark'],
    ['&:has(> body[theme=dark])', '.dark-scrollbar'],
    ['&:has(> body:not([theme]))', '.dark-scrollbar'],
  ]) {
    assert.deepEqual(colors(properties(css, selector)), colors(properties(all, computed)), selector);
  }
  // Waline has two more, which take their value from the border color.
  for (const [selector, computed] of [['#waline', '.waline'], ['[theme=dark] &', '.waline-dark']]) {
    const { '--waline-bq-color': quote, '--waline-border': border, ...waline } = properties(css, selector);
    assert.deepEqual(colors(waline), colors(properties(all, computed)), selector);
  }
});
