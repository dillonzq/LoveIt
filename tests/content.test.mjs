import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const { binary } = await getHugo();
const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-content-'));
test.after(() => rmSync(temporary, { recursive: true, force: true }));

const shape = (style, name) => readFileSync(path.join(root, `assets/lib/fontawesome-free/sprites/${style}.svg`), 'utf8')
  .match(new RegExp(`<symbol id="${name}"[^>]*>\\s*<path[^>]* d="([^"]+)"`))[1];
const rocket = shape('solid', 'rocket');
const unchecked = shape('regular', 'square');

let count = 0;
function render(body, { xhtml = false } = {}) {
  const directory = path.join(temporary, String(count++));
  mkdirSync(path.join(directory, 'content/posts'), { recursive: true });
  writeFileSync(path.join(directory, 'content/posts/a.md'), `---\ntitle: A\ndate: 2025-01-01\n---\n\n${body}\n`);
  writeFileSync(path.join(directory, 'hugo.toml'), `
baseURL = "https://example.org/"
theme = ${JSON.stringify(path.basename(root))}
themesDir = ${JSON.stringify(path.dirname(root))}
[markup.goldmark.renderer]
unsafe = true
xhtml = ${xhtml}
[markup.goldmark.extensions.passthrough]
enable = true
[markup.goldmark.extensions.passthrough.delimiters]
block = [["$$", "$$"]]
inline = [["$", "$"]]
[params.page]
ruby = true
fraction = true
fontawesome = true
`);
  const { status, stdout, stderr } = spawnSync(binary, ['--source', directory, '--environment', 'production', '--noBuildLock', '--panicOnWarning'], { cwd: directory, env: toolEnv, encoding: 'utf8' });
  assert.equal(status, 0, `${stdout}\n${stderr}`);
  const html = readFileSync(path.join(directory, 'public/posts/a/index.html'), 'utf8');
  const start = html.search(/<div class="?content"?>/);
  assert.notEqual(start, -1);
  return { html, content: html.slice(start, html.search(/<div class="?post-footer/)) };
}

const includes = (html, parts) => parts.forEach(part => assert.ok(html.includes(part), `missing ${part} in\n${html}`));

test('the extended syntax works in text, with inline formatting', () => {
  const { content } = render(`
[Note] on [Hugo]^(Tool), [**EN**]^([link](/x)) and [INFO] [1]/[2], [*a*]/[$x^2$].

Across tags: [a <b>b]^(c</b>) and [a <em>b]/[c</em>].

Go :(fas fa-rocket): now, :(iconfont icon-x): and sad :( really sad ):.

{?:}joy{?:} {?<}tag{?>} {{??}X}
`);
  includes(content, [
    '[Note] on <strong><ruby>Hugo<rt>Tool</rt></ruby></strong>',
    '<ruby><strong>EN</strong><rt><a href=',
    '[INFO] <sup>1</sup>/<sub>2</sub>, <sup><em>a</em></sup>/<sub><span class="katex">',
    '[a <b>b]^(c</b>) and [a <em>b]/[c</em>]',
    'Go&nbsp;<svg',
    '</svg>&nbsp;now',
    rocket,
    '<i class="iconfont icon-x" aria-hidden="true"></i>',
    'sad :( really sad ):',
    ':joy: &lt;tag&gt; {?X}',
  ]);
});

test('code, attributes, scripts, comments, SVG and math are kept as they are', () => {
  const syntax = '[a]^(b) [1]/[2] :(fas fa-rocket):';
  const kept = [
    `<a href="/x" title="${syntax} {?X}">link</a>`,
    `<script>const s = "${syntax} {?X}";</script>`,
    `<style>/* ${syntax} {?X} */</style>`,
    `<!-- ${syntax} {?X} -->`,
    `<svg viewBox="0 0 1 1"><text>${syntax} {?X}</text></svg>`,
  ];
  const { content } = render([
    ...kept,
    `\`${syntax}\``,
    `\`\`\`\n${syntax}\n\`\`\``,
    '$\\text{[a]/[b]}$',
    '`[a]{?^}(b)`',
    '```\n{?X}\n```',
  ].join('\n\n'));
  includes(content, [...kept, `<code>${syntax}</code>`, '\\text{[a]/&#91;b]}</annotation>', '<code>[a]{?^}(b)</code>']);
  assert.match(content, /<pre[^>]*><code[^>]*>(?:<span[^>]*>)*\{\?X\}/);
  assert.equal(content.split(syntax).length, 8);
  assert.doesNotMatch(content, /<ruby>|<sup>|<i\b/);
});

// Each body is followed by syntax for every scanner: content, icons, checkbox and escape.
for (const [name, body] of Object.entries({
  'with "<" and an apostrophe': '<script>\nfor (let i = 0; i<n; i++) {} // don\'t\n</script>',
  'that writes a script from a comment': '<script><!--\ndocument.write("<script src=\'/ad.js\'><\\/script>");\n//--></script>',
  'next to an SVG with a comment': '<svg viewBox="0 0 1 1"><!-- a --><style/><title>x</title></svg>\n\n<script>let a = "<b>";</script>',
})) {
  test(`content after a script ${name} is processed`, () => {
    const { content } = render(`${body}

[1]/[2] {?X} :(fas fa-rocket):

- [ ] Task

<script>0</script>`);
    includes(content, ['<sup>1</sup>/<sub>2</sub> X', rocket, unchecked]);
  });
}

test('only task lists get checkbox icons, also with xhtml', () => {
  const form = '<form><ul><li><input disabled="" type="checkbox"></li></ul></form>';
  for (const xhtml of [false, true]) {
    const { content } = render(`- [ ] Tight\n\n${form}\n\n1. [ ] Loose\n\n2. [ ] Loose`, { xhtml });
    assert.equal(content.split(unchecked).length, 4, `xhtml = ${xhtml}`);
    includes(content, [form]);
  }
});

test('an icon with ">" in an attribute is inlined', () => {
  const { content } = render('Go <i class="fas fa-rocket" aria-label="a > b"></i>');
  includes(content, [rocket, 'aria-label="a &gt; b"']);
});

test('shortcodes in headings keep the heading whole and IDs unique', () => {
  const { html, content } = render('## A {{% typeit tag=span %}}B{{% /typeit %}} {{% person "https://example.org" C %}} {{% style "color: red" span %}}D{{% /style %}} E\n\n{{% typeit %}}F{{% /typeit %}}\n## G');
  assert.match(content, /<h2 id="?a--c-d-e"?>.* E<\/span><\/h2>/s);
  assert.match(content, /<h2 id="?g"?>/);
  const ids = [...html.matchAll(/ id="?([^"\s>]+)/g)].map(match => match[1]);
  assert.deepEqual(ids.filter((id, index) => ids.indexOf(id) !== index), []);
});

test('the ruby shortcode shows plain text on one line and needs both parameters', () => {
  const { content } = render('## {{% ruby `漢\n字` "kan<ji" %}} A');
  includes(content, ['<ruby>漢 字<rp>(</rp><rt>kan&lt;ji</rt><rp>)</rp></ruby> A</span></h2>']);
  assert.throws(() => render('{{< ruby "漢字" >}}'), /The ruby shortcode needs two parameters/);
});
