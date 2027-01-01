import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const { binary } = await getHugo();
const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-icons-'));
test.after(() => rmSync(temporary, { recursive: true, force: true }));

test('every icon of the theme has a file', () => {
  const files = readdirSync(path.join(root, 'layouts'), { recursive: true }).filter(file => file.endsWith('.html')).map(file => `layouts/${file}`);
  const sources = [...files, 'assets/data/social.yml', 'assets/data/share.yml']
    // Template comments only document the names, e.g. function/icon.html.
    .map(file => [file, readFileSync(path.join(root, file), 'utf8').replace(/\{\{-?\s*\/\*[\s\S]*?\*\/\s*-?\}\}/g, '')]);
  const icons = new Set();
  for (const [, source] of sources) {
    for (const [, library, name] of source.matchAll(/\b(lucide|simple-icons):([\w-]+)/g)) icons.add(`lib/${library}/icons/${name}.svg`);
    for (const [, name] of source.matchAll(/^ +Src: (\S+)/gm)) icons.add(name);
  }
  const read = file => sources.find(([name]) => name === file)[1];
  for (const [, name] of read('layouts/_partials/function/code-icon.html').matchAll(/^ {4}"[^"]+" "([^":]+)"$/gm)) icons.add(`lib/simple-icons/icons/${name}.svg`);
  for (const [, name] of read('layouts/_partials/plugin/music.html').match(/range slice (.*?) -/)[1].matchAll(/"([\w-]+)"/g)) icons.add(`lib/lucide/icons/${name}.svg`);
  assert.ok(icons.size > 150);
  assert.deepEqual([...icons].filter(name => !existsSync(path.join(root, 'assets', name))), []);
});

const rocket = '<i class="lucide:rocket"></i>';

let count = 0;
// With a list for the warnings, they do not fail the build.
function build(config, contents, files = {}, warnings) {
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
    config,
  ].join('\n'));
  const { status, stdout, stderr } = spawnSync(binary, ['--source', directory, '--environment', 'production', '--noBuildLock', ...(warnings ? [] : ['--panicOnWarning'])], { cwd: directory, env: toolEnv, encoding: 'utf8' });
  assert.equal(status, 0, `${stdout}\n${stderr}`);
  warnings?.push(stdout, stderr);
  return name => readFileSync(path.join(directory, 'public', name, 'index.html'), 'utf8');
}

const content = html => html.match(/<div class="?content"?>(.*?)<\/div>/s)[1];
const shape = name => readFileSync(path.join(root, `assets/lib/lucide/icons/${name}.svg`), 'utf8').match(/<path\s[^>]*?d="([^"]+)"/)[1];

test('icons in content are inline SVG', () => {
  const read = build('', {
    html: `Go ${rocket} now`,
    shortcode: '{{< icon "lucide:rocket" >}}',
    named: 'Go <i class="lucide:rocket my-icon" aria-label="Launch &amp; go"></i> now',
    quoted: `Go <i aria-label='The class="lucide:star" icon' class="lucide:rocket"></i> now`,
    hidden: 'Go <i class="lucide:rocket" aria-hidden="true" aria-label="Launch"></i> now',
    typeit: `{{< typeit >}}Go ${rocket}{{< /typeit >}}`,
  });
  for (const name of ['html', 'shortcode', 'named', 'quoted', 'hidden']) {
    const html = read(`posts/${name}`);
    assert.ok(content(html).includes(shape('rocket')), name);
    assert.doesNotMatch(content(html), /<i\b/, name);
  }
  assert.match(content(read('posts/named')), /<svg class="my-icon icon [^>]*role="img" aria-label="Launch &amp; go"/);
  assert.match(content(read('posts/hidden')), /<svg class="icon [^>]*aria-hidden="true"/);
  assert.doesNotMatch(content(read('posts/hidden')), /aria-label/);
  assert.ok(read('posts/typeit').includes(shape('rocket')));
});

test('Font Awesome icons warn once, unless fontawesomeCSS loads them from a CDN', () => {
  const old = '{{< icon "fas fa-star md:hidden" >}} <i class="fa-solid fa-gear fa-spin"></i> {{< button href="/" icon="fab fa-github" >}}Go{{< /button >}}';
  const posts = { one: old, two: old };
  const warnings = (config, contents) => {
    const lines = [];
    const read = build(config, contents, {}, lines);
    return { read, ids: lines.join('\n').match(/(?<=ignoreLogs = \[')[^']+/g) ?? [] };
  };
  const loads = html => html.includes('<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@');

  const off = warnings('', posts);
  assert.deepEqual(off.ids, ['loveit-fontawesome']);
  assert.match(content(off.read('posts/one')), /<i class="fas fa-star md:hidden" aria-hidden="true"><\/i>/);
  assert.ok(!loads(off.read('posts/one')));

  const on = warnings('fontawesomeCSS = true', { ...posts, page: ['fontawesomeCSS: true\n', old], off: ['fontawesomeCSS: false\n', ''] });
  assert.deepEqual(on.ids, ['loveit-deprecated-params-page-fontawesomecss']);
  assert.deepEqual(['one', 'page', 'off'].map(name => loads(on.read(`posts/${name}`))), [true, true, false]);

  const page = warnings('', { page: ['fontawesomeCSS: true\n', ''], other: '' });
  assert.deepEqual(page.ids, ['loveit-deprecated-params-page-fontawesomecss']);
  assert.deepEqual(['page', 'other'].map(name => loads(page.read(`posts/${name}`))), [true, false]);

  // The default of 0.4.X
  assert.deepEqual(warnings('fontawesomeCSS = "auto"', posts).ids.sort(), ['loveit-deprecated-params-page-fontawesomecss', 'loveit-fontawesome']);
});

test('icons inside scripts, comments and attributes are kept as they are', () => {
  const script = `<script>document.title = '${rocket}';</script>`;
  const attribute = `<span title='${rocket}'>tip</span>`;
  const comment = `<!-- ${rocket} -->`;
  // The end tag of another element does not end a script or a textarea.
  const nested = `<script>const template = "<title>Go</title><i class='lucide:rocket'></i>";</script>`;
  const textarea = `<textarea><style></style>${rocket}</textarea>`;
  // A comment like the markers of function/icons.html stays in its place.
  const marker = '<!--loveit-icons-0-->';
  const html = content(build('', {
    kept: `<section>${marker} ${rocket} ${attribute} ${script} ${comment} ${script} ${attribute} ${nested} ${textarea} ${rocket}</section>`,
  })('posts/kept'));
  for (const text of [nested, textarea]) assert.ok(html.includes(text), text);
  for (const text of [script, attribute]) assert.equal(html.split(text).length, 3, text);
  assert.ok(html.includes(comment));
  assert.equal(html.split(shape('rocket')).length, 3);
  assert.ok(html.trimStart().startsWith(`<section>${marker}`));
  assert.equal(html.split('loveit-icons').length, 2);
});

test('icons in image captions are inline SVG', () => {
  const credit = icon => `By <i class='lucide:${icon}'></i> Alice`;
  const featured = icon => `featuredImage: /photo.jpg\nfeaturedImageCaption: "${credit(icon)}"\n`;
  const image = `![Photo](/photo.jpg "${credit('camera')}")`;
  const read = build('lightbox = true', {
    featured: [featured('camera'), rocket],
    lightbox: image,
  });
  const camera = shape('camera');
  const figcaption = html => html.match(/<figcaption class="[\w-]+">(.*?)<\/figcaption>/s)[1];
  for (const name of ['featured', 'lightbox']) assert.ok(figcaption(read(`posts/${name}`)).includes(camera), name);
});

test('icons in configured HTML are inline SVG', () => {
  const config = (icon, typeit = false) => [
    `license = '${icon('gavel')}'`,
    '[params.header.title]',
    `typeit = ${typeit}`,
    `name = '${icon('leaf')}'`,
    '[params.footer]',
    `custom = '''${icon('rocket')}<script>window.icon = '${icon('anchor')}';</script>'''`,
    `license = '${icon('scale')}'`,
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
  const shown = { home: ['rocket', 'scale', 'flag', 'house', 'star', 'heart', 'bell'], 'posts/plain': ['rocket', 'scale', 'flag', 'gavel'] };
  const plain = { plain: ['', 'Text.'] };

  const read = build(config(name => `<i class="lucide:${name}"></i>`), plain);
  for (const [page, icons] of Object.entries(shown)) {
    const html = read(page === 'home' ? '' : page);
    for (const name of icons) assert.ok(html.includes(shape(name)), `${page}: ${name}`);
    assert.ok(html.includes(`<script>window.icon = '<i class="lucide:anchor"></i>';</script>`), page);
  }

  // The typing animation types inline SVG too, also in both headers.
  const typed = build(config(name => `<i class="lucide:${name}"></i>`, true), plain);
  assert.ok(typed('').includes(shape('star')));
  assert.equal(typed('').split(shape('leaf')).length, 3);
});

test('the icon shortcode has a label, stays out of the TOC and warns about unknown icons', () => {
  const html = build('', {
    icon: ['toc: true\n', '## {{< icon name="lucide:star" label="New" >}} Title {#title}\n\n## {{% icon "lucide:star" %}} Other\n\n{{< icon "bi bi-star" >}}'],
  })('posts/icon');
  assert.match(content(html), /<svg class="?icon"? [^>]*role="?img"? aria-label="?New"?/);
  for (const name of ['Title', 'Other']) assert.match(html, new RegExp(`<a href="?#${name.toLowerCase()}"?>${name}</a>`));
  for (const name of ['star', 'lucide:no-such-icon']) {
    assert.throws(() => build('', { wrong: `{{< icon "${name}" >}}` }), new RegExp(`Unknown icon "${name}".*wrong\\.md:6:1`), name);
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
  // Once for each place, also in HTML, whatever the other classes
  const warnings = [];
  build('', { wrong: '{{< icon "lucide:nope" >}} {{< button href="/" icon="lucide:nope" >}}Go{{< /button >}} <i class="lucide:nope fa-fw"></i>' }, {}, warnings);
  assert.equal(warnings.join('').split('Unknown icon "lucide:nope').length, 4);
});
