import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const { binary } = await getHugo();
const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-icons-'));
test.after(() => rmSync(temporary, { recursive: true, force: true }));

const library = path.join(root, 'assets/lib/fontawesome-free');
const stylesheet = readFileSync(path.join(library, 'css/all.min.css'), 'utf8');
const sprites = Object.fromEntries(['solid', 'regular', 'brands'].map(style => [style, readFileSync(path.join(library, `sprites/${style}.svg`), 'utf8')]));
const styles = { fas: 'solid', 'fa-solid': 'solid', fa: 'solid', far: 'regular', 'fa-regular': 'regular', fab: 'brands', 'fa-brands': 'brands' };
const symbols = Object.fromEntries(Object.entries(sprites).map(([style, sprite]) => [style, new Set([...sprite.matchAll(/<symbol id="([^"]+)"/g)].map(match => match[1]))]));

// The names that share a rule of the stylesheet: the current name of an icon and its legacy ones.
const names = new Map();
for (const [, selectors] of stylesheet.matchAll(/((?:\.fa-[\w-]+,?)+)\{--fa:/g)) {
  const group = selectors.split(',').map(selector => selector.slice('.fa-'.length));
  for (const name of group) names.set(name, group);
}

// Every "<style> fa-<name>" pair in the theme's templates and social data.
function themeIcons() {
  const files = readdirSync(path.join(root, 'layouts'), { recursive: true })
    .filter(file => file.endsWith('.html'))
    .map(file => path.join(root, 'layouts', file));
  files.push(path.join(root, 'assets/data/social.yml'));
  const icons = new Set();
  for (const file of files) {
    // Template comments only document the syntax, e.g. function/fontawesome.html.
    const source = readFileSync(file, 'utf8').replace(/\{\{-?\s*\/\*[\s\S]*?\*\/\s*-?\}\}/g, '');
    for (const [, prefix, name] of source.matchAll(/(?<![\w-])(fa-solid|fa-regular|fa-brands|fas|far|fab|fa)\s+fa-([a-z0-9-]+)/g)) {
      icons.add(`${styles[prefix]}/${name}`);
    }
  }
  return [...icons];
}

test('the Font Awesome sprites are of the same release as the stylesheet', () => {
  const version = stylesheet.match(/Font Awesome Free (\S+) by @fontawesome/)[1];
  const license = new RegExp(`<!--!\\s+Font Awesome Free ${version.replaceAll('.', '\\.')} by @fontawesome - https://fontawesome\\.com\\s+License - https://fontawesome\\.com/license/free`);
  for (const [style, sprite] of Object.entries(sprites)) assert.match(sprite, license, style);
});

test('the Font Awesome sprites have every icon the theme uses', () => {
  const icons = themeIcons();
  assert.ok(icons.length > 50);
  for (const icon of icons) {
    const [style, name] = icon.split('/');
    assert.ok([name, ...names.get(name) ?? []].some(candidate => symbols[style].has(candidate)), icon);
  }
});

test('Simple Icons has every icon of the code block languages', () => {
  const source = readFileSync(path.join(root, 'layouts/_partials/function/code-icon.html'), 'utf8');
  const icons = new Set(readdirSync(path.join(root, 'assets/lib/simple-icons/icons')));
  const names = [...source.matchAll(/^ {4}"[^"]+" "([^" ]+)"$/gm)].map(match => match[1]);
  assert.ok(names.length);
  assert.deepEqual(names.filter(name => !icons.has(`${name}.svg`)), []);
});

const rocket = '<i class="fas fa-rocket"></i>';
const posts = {
  // Inlined.
  syntax: ':(fas fa-rocket):',
  'long-style': ':(fa-solid fa-rocket):',
  digit: ':(fas fa-1):',
  fixed: ':(fas fa-rocket fa-fw):',
  html: `Go ${rocket} now`,
  shortcode: '{{< icon "fas fa-rocket" >}}',
  unquoted: '{{< icon fas fa-rocket >}}',
  // Not inlined: modifiers, other attributes and elements, and names without an icon.
  spin: ':(fas fa-spinner fa-spin):',
  size: ':(fas fa-rocket fa-2x):',
  'shortcode-spin': '{{< icon "fas fa-rocket fa-spin" >}}',
  attribute: 'Go <i class="fas fa-rocket" style="color: red"></i> now',
  span: 'Go <span class="fas fa-rocket"></span> now',
  unknown: ':(fas fa-no-such-icon):',
  'other-style': ':(far fa-rocket):',
  // Inserted by a script after load, as it is.
  raw: `{{< raw >}}${rocket}{{< /raw >}}`,
};

let count = 0;
function build(config, contents, files = {}) {
  const directory = path.join(temporary, String(count++));
  mkdirSync(path.join(directory, 'content/posts'), { recursive: true });
  for (const [name, content] of Object.entries(contents)) {
    const [frontMatter, body] = Array.isArray(content) ? content : ['', content];
    writeFileSync(path.join(directory, `content/posts/${name}.md`), `---\ntitle: ${name}\ndate: 2025-01-01\n${frontMatter}---\n\n${body}\n`);
  }
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(directory, name)), { recursive: true });
    writeFileSync(path.join(directory, name), content);
  }
  writeFileSync(path.join(directory, 'hugo.toml'), [
    'baseURL = "https://example.org/"',
    `theme = ${JSON.stringify(path.basename(root))}`,
    `themesDir = ${JSON.stringify(path.dirname(root))}`,
    'title = "Icons"',
    '[markup.goldmark.renderer]',
    'unsafe = true',
    '[params.page]',
    'fontawesome = true',
    config,
  ].join('\n'));
  const { status, stdout, stderr } = spawnSync(binary, ['--source', directory, '--environment', 'production', '--noBuildLock', '--panicOnWarning'], { cwd: directory, env: toolEnv, encoding: 'utf8' });
  assert.equal(status, 0, `${stdout}\n${stderr}`);
  return name => readFileSync(path.join(directory, 'public', name, 'index.html'), 'utf8');
}

const loadsFont = html => /fontawesome-free\/css\/all\.min\.css/.test(html);
const content = html => html.match(/<div class="?content"?>(.*?)<\/div>/s)[1];
// The path of an icon in its sprite.
const shape = (style, name) => sprites[style].match(new RegExp(`<symbol id="${name}"[^>]*>\\s*<path[^>]* d="([^"]+)"`))[1];

test('icons in content are inline SVG, and only fontawesomeCSS loads the webfont', () => {
  const read = build('', {
    ...posts,
    legacy: ':(far fa-file-archive):',
    named: 'Go <i class="fas fa-rocket my-icon" aria-label="Launch &amp; go"></i> now',
    quoted: `Go <i aria-label='The class="fas fa-star" icon' class="fas fa-rocket"></i> now`,
    hidden: 'Go <i class="fas fa-rocket" aria-hidden="true" aria-label="Launch"></i> now',
    // Without the extended syntax, HTML is still converted.
    off: ['fontawesome: false\n', `:(fas fa-anchor): ${rocket}`],
    mixed: ':(fas fa-rocket): and :(fas fa-spinner fa-spin):',
    typeit: `{{< typeit >}}Go ${rocket}{{< /typeit >}}`,
    on: ['fontawesomeCSS: true\n', posts.spin],
    auto: ['fontawesomeCSS: auto\n', posts.spin],
  });
  for (const name of ['syntax', 'long-style', 'fixed', 'html', 'shortcode', 'unquoted', 'named', 'quoted', 'hidden', 'off']) {
    const html = read(`posts/${name}`);
    assert.ok(content(html).includes(shape('solid', 'rocket')), name);
    assert.doesNotMatch(content(html), /<i\b/, name);
  }
  assert.ok(content(read('posts/digit')).includes(shape('solid', '1')));
  // The sprites name the icon "file-zipper".
  assert.ok(content(read('posts/legacy')).includes(shape('regular', 'file-zipper')));
  assert.match(content(read('posts/named')), /<svg class="icon my-icon" viewBox="0 0 \d+ \d+" [^>]*role="img" aria-label="Launch &amp; go"/);
  assert.match(content(read('posts/hidden')), /<svg class="?icon"? [^>]*aria-hidden="?true"?/);
  assert.doesNotMatch(content(read('posts/hidden')), /aria-label/);
  assert.match(content(read('posts/off')), /:\(fas fa-anchor\):/);
  // The attribution that the CC BY 4.0 license of the icons asks for.
  assert.match(content(read('posts/syntax')), /<!--! Font Awesome Free \S+ by @fontawesome - https:\/\/fontawesome\.com License - https:\/\/fontawesome\.com\/license\/free /);

  for (const name of ['spin', 'size', 'shortcode-spin', 'attribute', 'span', 'unknown', 'other-style', 'raw', 'mixed', 'auto']) assert.ok(!loadsFont(read(`posts/${name}`)), name);
  assert.ok(loadsFont(read('posts/on')));
  assert.ok(read('posts/typeit').includes(shape('solid', 'rocket')));
  const mixed = content(read('posts/mixed'));
  assert.ok(mixed.includes(shape('solid', 'rocket')));
  assert.match(mixed, /<i class="fas fa-spinner fa-spin" aria-hidden="true"><\/i>/);
});

test('icons inside scripts, comments and attributes are kept as they are', () => {
  const script = `<script>document.title = '${rocket}';</script>`;
  const attribute = `<span title='${rocket}'>tip</span>`;
  const comment = `<!-- ${rocket} -->`;
  // The end tag of another element does not end a script or a textarea.
  const nested = `<script>const template = "<title>Go</title><i class='fas fa-rocket'></i>";</script>`;
  const textarea = `<textarea><style></style>${rocket}</textarea>`;
  // A comment like the markers of function/icons.html stays in its place.
  const marker = '<!--loveit-icons-0-->';
  const html = content(build('', {
    kept: `<section>${marker} ${rocket} ${attribute} ${script} ${comment} ${script} ${attribute} ${nested} ${textarea} ${rocket}</section>`,
  })('posts/kept'));
  for (const text of [nested, textarea]) assert.ok(html.includes(text), text);
  for (const text of [script, attribute]) assert.equal(html.split(text).length, 3, text);
  assert.ok(html.includes(comment));
  assert.equal(html.split(shape('solid', 'rocket')).length, 3);
  assert.ok(html.trimStart().startsWith(`<section>${marker}`));
  assert.equal(html.split('loveit-icons').length, 2);
});

test('icons in image captions are inline SVG', () => {
  const credit = icon => `By <i class='fas fa-${icon}'></i> Alice`;
  const featured = icon => `featuredImage: /photo.jpg\nfeaturedImageCaption: "${credit(icon)}"\n`;
    const image = `![Photo](/photo.jpg "${credit('camera')}")`;
  const read = build('lightbox = true', {
    featured: [featured('camera'), ':(fas fa-rocket):'],
    lightbox: image,
  });
  const camera = shape('solid', 'camera');
  const figcaption = html => html.match(/<figcaption class="[\w-]+">(.*?)<\/figcaption>/s)[1];
  for (const name of ['featured', 'lightbox']) assert.ok(figcaption(read(`posts/${name}`)).includes(camera), name);
});

test('icons in configured HTML are inline SVG', () => {
  const config = (icon, typeit = false) => [
    `license = '${icon('gavel')}'`,
    `fontawesomeCSS = ${typeit}`,
    '[params.header.title]',
    `typeit = ${typeit}`,
    `name = '${icon('leaf')}'`,
    '[params.footer]',
    `custom = '''${icon('rocket')}<script>window.icon = '${icon('anchor')}';</script>'''`,
    `license = '${icon('scale-balanced')}'`,
    `icp = '${icon('flag')}'`,
    '[params.home.profile]',
    'enable = true',
    `typeit = ${typeit}`,
    `title = '${icon('house')}'`,
    `subtitle = '${icon('star')}'`,
    `extra = '${icon('heart')}'`,
    `disclaimer = '${icon('bell')}'`,
    '[params.typeit]',
    'speed = 100',
    '[params.home.posts]',
    'enable = true',
  ].join('\n');
  const shown = { home: ['rocket', 'scale-balanced', 'flag', 'house', 'star', 'heart', 'bell'], 'posts/plain': ['rocket', 'scale-balanced', 'flag', 'gavel'] };
  const plain = { plain: ['', 'Text.'] };

  const read = build(config(name => `<i class="fas fa-${name}"></i>`), plain);
  for (const [page, icons] of Object.entries(shown)) {
    const html = read(page === 'home' ? '' : page);
    for (const name of icons) assert.ok(html.includes(shape('solid', name)), `${page}: ${name}`);
    assert.ok(html.includes(`<script>window.icon = '<i class="fas fa-anchor"></i>';</script>`), page);
  }

  // The typing animation types inline SVG too, also in both headers.
  const typed = build(config(name => `<i class="fas fa-${name}"></i>`, true), { ...plain, off: ['fontawesomeCSS: false\n', 'Text.'] });
  assert.ok(typed('').includes(shape('solid', 'star')));
  assert.equal(typed('').split(shape('solid', 'leaf')).length, 3);
  // A page overrides the site.
  assert.deepEqual(['', 'posts/plain', 'posts/off'].map(page => loadsFont(typed(page))), [true, true, false]);
});

test('the icon shortcode has a label, stays out of the TOC and warns about unknown icons', () => {
  const html = build('', {
    icon: ['toc: true\n', '## {{< icon name="fas fa-star" label="New" >}} Title {#title}\n\n## {{% icon "fas fa-star" %}} Other\n\n{{< icon "bi bi-star" >}}'],
  })('posts/icon');
  assert.match(content(html), /<svg class="?icon"? [^>]*role="?img"? aria-label="?New"?/);
  for (const name of ['Title', 'Other']) assert.match(html, new RegExp(`<a href="?#${name.toLowerCase()}"?>${name}</a>`));
  for (const name of ['far fa-rocket', 'fas fa-no-such-icon fa-spin', 'fa-star', 'star', 'lucide:house']) {
    assert.throws(() => build('', { wrong: `{{< icon "${name}" >}}` }), new RegExp(`Unknown icon "${name}" .*wrong\\.md:6:1`), name);
  }
});

test('icons of other libraries are read from assets/icons, and missing ones warn', () => {
  const svg = inner => `<svg\n  class="my-house"\n  viewBox="0 0 24 24"\n>\n  ${inner}\n</svg>\n`;
  const files = {
    'assets/icons/my/house.svg': svg('<path d="M1 1" />'),
    'assets/icons/my/gradient.svg': svg('<linearGradient id="a" /><path fill="url(#a)" />'),
  };
  const config = (menu, social) => `[[menus.main]]\nname = "Home"\nurl = "/"\n[menus.main.params]\nicon = "${menu}"\n[params.social.Mine]\nid = "me"\ntitle = "Mine"\nicon = "${social}"\n[params.home.profile]\nenable = true`;
  const read = build(config('my:house', 'simple-icons:gitea'), {
    heading: '## {{% icon "my:house" %}} Title',
    button: '{{< button href="/" icon="my:house" >}}Go{{< /button >}}',
    card: '{{< card title="Go" icon="my:house" >}}',
    // Classes with a colon are no icons.
    html: '<i class="md:hidden my:house"></i> <i class="md:hidden"></i>',
    // Its ID would clash with those of other icons.
    gradient: '{{< icon "my:gradient" >}}',
  }, files);
  const house = /<svg class="[\w: -]*icon my-house"/;
  assert.match(content(read('posts/heading')), /<h2[^>]*>.*<svg class="icon my-house".*Title.*<\/h2>/);
  for (const name of ['button', 'card', 'html']) assert.match(content(read(`posts/${name}`)), house, name);
  assert.match(content(read('posts/html')), /<i class="?md:hidden"?><\/i>/);
  assert.match(content(read('posts/gradient')), /<img class="?icon"? src="?\/icons\/my\/gradient\.svg"?/);
  const home = read('');
  assert.match(home.match(/<header class="desktop".*?<\/header>/s)[0], house);
  assert.match(home, /<svg class="?icon"? [^>]*aria-label="?Mine"?/);

  assert.throws(() => build(config('my:nope', 'my:house'), {}, files), /Unknown icon "my:nope".*menu "Home"/);
  assert.throws(() => build(config('my:house', 'my:nope'), {}, files), /Unknown icon "my:nope".*params\.social\.mine/);
  assert.throws(() => build('', { wrong: '{{< cards >}}\n{{< card title="Go" icon="my:nope" >}}\n{{< /cards >}}' }, files), /Unknown icon "my:nope".*wrong\.md:6:1/);
});
