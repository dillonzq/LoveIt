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

const rocket = readFileSync(path.join(root, 'assets/lib/lucide/icons/rocket.svg'), 'utf8').match(/<path d="[^"]+"/)[0];
const unchecked = '<rect width="18" height="18" x="3" y="3" rx="2" /></svg>';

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
`);
  const { status, stdout, stderr } = spawnSync(binary, ['--source', directory, '--environment', 'production', '--noBuildLock', '--panicOnWarning'], { cwd: directory, env: toolEnv, encoding: 'utf8' });
  assert.equal(status, 0, `${stdout}\n${stderr}`);
  const html = readFileSync(path.join(directory, 'public/posts/a/index.html'), 'utf8');
  const start = html.search(/<div class="?content"?>/);
  assert.notEqual(start, -1);
  return { html, content: html.slice(start, html.search(/<footer class="?post-footer/)) };
}

const includes = (html, parts) => parts.forEach(part => assert.ok(html.includes(part), `missing ${part} in\n${html}`));

test('Markdown has no syntax of the theme', () => {
  const text = '[a]^(b) [1]/[2] :(lucide-rocket): {?X}';
  const { html, content } = render(`${text}\n\n{{< typeit code=js code-link=true >}}\n// [a](/b)\n{{< /typeit >}}`);
  includes(content, [`<p>${text}</p>`]);
  includes(html, ['// [a](/b)']);
});

// Each body is followed by content for every scanner: icons and checkbox.
for (const [name, body] of Object.entries({
  'with "<" and an apostrophe': '<script>\nfor (let i = 0; i<n; i++) {} // don\'t\n</script>',
  'that writes a script from a comment': '<script><!--\ndocument.write("<script src=\'/ad.js\'><\\/script>");\n//--></script>',
  'next to an SVG with a comment': '<svg viewBox="0 0 1 1"><!-- a --><style/><title>x</title></svg>\n\n<script>let a = "<b>";</script>',
})) {
  test(`content after a script ${name} is processed`, () => {
    const { content } = render(`${body}

Go <i class="lucide:rocket"></i>

- [ ] Task

<script>0</script>`);
    includes(content, [rocket, unchecked]);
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
  const { content } = render('Go <i class="lucide:rocket" aria-label="a > b"></i>');
  includes(content, [rocket, 'aria-label="a &gt; b"']);
});

test('tables are wrapped, but not text that looks like one, and have no empty header', () => {
  const table = '<table title="a < b"><tr><td>1</td></tr></table>';
  const script = '<script>let a = "<table></table>";</script>';
  const { content } = render(`${table}\n\n${script}\n\n| | |\n|-|-|\n| 2 | 3 |`);
  includes(content, [`<div class="table-wrapper" tabindex="0">${table}</div>`, script]);
  assert.equal(content.split('table-wrapper').length, 3);
  assert.doesNotMatch(content, /<th/);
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

test('the image shortcode shows its title as figure does and always names its link', () => {
  const images = [
    ['title="A *b*" caption="Cap **c** $x$"', /^<figure><a [^>]*title="Cap c x" data-title=""><img [^>]*alt="Cap c x"[^>]*><\/a><figcaption class="image-caption"><strong class="image-title">A \*b\*<\/strong> Cap <strong>c<\/strong>/],
    ['title="Only"', /^<figure><a [^>]*title="Only" data-title=""><img [^>]*alt="Only"[^>]*><\/a><figcaption class="image-caption"><strong class="image-title">Only<\/strong><\/figcaption>/],
    ['alt="" title="Only" caption="<i></i>"', /^<figure><a [^>]*title="Only" data-title=""><img [^>]*alt=""/],
    ['class="wide"', /^<figure class="wide"><a [^>]*title="View original image" data-title=""><img [^>]*alt=""[^>]*><\/a><\/figure>/],
    ['alt="Plain"', /^<a [^>]*title="Plain" data-title="Plain"><img [^>]*alt="Plain"[^>]*><\/a>/],
  ];
  const { content } = render(images.map(([params]) => `{{< image src="/a.png" ${params} >}}`).join('\n\n<hr>\n\n'));
  const parts = content.replace(/^.*?(?=<figure)/s, '').split(/\s*<hr>\s*/);
  images.forEach(([params, expected], i) => assert.match(parts[i], expected, params));
});

test('the figure shortcode has the parameters of Hugo and shares the template of image', () => {
  const images = [
    ['figure', '', /^<figure><a class="lightbox-link" [^>]*><img [^>]*loading="lazy"[^>]*><\/a><\/figure>/],
    ['figure', 'alt="__init__.py <b>" link="/posts/a/" target="_blank" rel="nofollow" loading="EAGER"', /^<figure><a href="\/posts\/a\/" title="__init__.py &lt;b&gt;" target="_blank" rel="nofollow"><img src="\/a.png" alt="__init__.py &lt;b&gt;" \/><\/a><\/figure>/],
    ['figure', 'title="T" caption="C" attr="by [*X*](/x)" attrlink="https://e.org/?a=1&b=2"', /<figcaption class="image-caption"><strong class="image-title">T<\/strong> C <a href="https:\/\/e.org\/\?a=1&amp;b=2">by <em>X<\/em><\/a><\/figcaption><\/figure>/],
    ['image', 'link="https://e.org/" src_l="/large.png" attr=" " attrlink="/x"', /^<a href="https:\/\/e.org\/" title="https:\/\/e.org\/"><img src="\/a.png" alt="" loading="lazy" decoding="async" \/><\/a>\s*$/],
  ];
  const { content } = render(images.map(([name, params]) => `{{< ${name} src="/a.png" ${params} >}}`).join('\n\n<hr>\n\n'));
  const parts = content.replace(/^.*?(?=<figure)/s, '').split(/\s*<hr>\s*/);
  images.forEach(([name, params, expected], i) => assert.match(parts[i].replace(/<\/div>.*/s, ''), expected, `${name} ${params}`));
});
