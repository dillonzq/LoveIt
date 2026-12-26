import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const { binary } = await getHugo();
const posterSource = path.join(root, 'exampleSite/content/posts/theme-documentation-extended-shortcodes/video-demo.jpg');
const file = 'https://example.org/blog/posts/a/demo.mp4';

function build(t, body, files = {}, params = {}) {
  const site = mkdtempSync(path.join(os.tmpdir(), 'loveit-video-'));
  t.after(() => rmSync(site, { recursive: true, force: true }));
  mkdirSync(path.join(site, 'content/posts/a'), { recursive: true });
  writeFileSync(path.join(site, 'content/posts/a/index.md'), `---\ntitle: A\ndate: 2026-01-01\n---\n${body}\n`);
  writeFileSync(path.join(site, 'content/posts/a/demo.mp4'), '');
  copyFileSync(posterSource, path.join(site, 'content/posts/a/poster.jpg'));
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(site, name)), { recursive: true });
    writeFileSync(path.join(site, name), content);
  }
  writeFileSync(path.join(site, 'hugo.json'), JSON.stringify({
    baseURL: 'https://example.org/blog/', theme: path.basename(root), themesDir: path.dirname(root),
    outputs: { home: ['html', 'rss'], page: ['html', 'markdown'] },
    markup: { goldmark: { renderer: { unsafe: true } } },
    params: { page: { rssFullText: true, ...params } },
  }));
  const { status, stdout, stderr } = spawnSync(binary, ['--source', site, '--environment', 'production', '--noBuildLock'], { cwd: site, env: toolEnv, encoding: 'utf8' });
  const read = name => readFileSync(path.join(site, 'public', name), 'utf8');
  return { status, output: `${stdout}\n${stderr}`, read };
}

const players = html => html.match(/<figure class="?video.*?<\/figure>/gs) || [];

test('videos play in the browser and are links elsewhere', t => {
  const { status, output, read } = build(t, [
    'Intro {{< video "demo.mp4" >}} text.',
    '<!--more-->',
    '{{< video src="demo.mp4#t=1,2" poster="poster.jpg?v=1" title="A [1]/[2] :(fas fa-play): *b* <i>" caption="**Bold** [link](https://example.com/) \\*" >}}',
    '{{< video src="demo.mp4" caption="Only a *caption*" >}}',
    '{{< video src="https://example.com/b.mp4?x=1&y=2" title="Remote" >}}',
    '{{< video src="https://example.com/c.mp4?q=foo\'bar" title="Quoted" >}}',
  ].join('\n\n'));
  assert.equal(status, 0, output);

  const figures = players(read('posts/a/index.html'));
  assert.equal(figures.length, 5);
  assert.match(figures[0], /data-title="?demo\.mp4"?>.*src="\/blog\/posts\/a\/demo\.mp4" aria-label="?demo\.mp4"?>/s);
  assert.match(figures[1], /src="\/blog\/posts\/a\/demo\.mp4#t=1,2".* poster="\/blog\/posts\/a\/poster\.jpg\?v=1" width="?1280"? height="?720"?>/s);
  assert.match(figures[1], /<figcaption class="?image-caption"?><strong>Bold<\/strong>/);
  assert.match(figures[2], /aria-label="Only a caption"/);
  assert.doesNotMatch(figures.join(''), /autoplay/);

  // The home page lists the summary, without players.
  assert.deepEqual(players(read('index.html')), []);
  assert.match(read('index.html'), new RegExp(`Intro <a href="?${file}"?>demo\\.mp4</a> text\\.`));

  const rss = read('index.xml');
  assert.deepEqual(players(rss), []);
  assert.ok(rss.includes(`<a href="${file}#t=1,2">A &#91;1]/&#91;2] &#58;(fas fa-play): *b* &lt;i&gt;</a>`), rss);
  assert.ok(rss.includes('<a href="https://example.com/b.mp4?x=1&amp;y=2">Remote</a>'), rss);
  assert.ok(rss.includes('<a href="https://example.com/c.mp4?q=foo%27bar">Quoted</a>'), rss);

  const markdown = read('posts/a/index.md');
  assert.ok(markdown.includes(`Intro [demo.mp4](${file}) text.`), markdown);
  assert.ok(markdown.includes(`[A \\[1\\]/\\[2\\] :(fas fa-play): \\*b\\* \\<i>](${file}#t=1,2) *Bold link \\**`), markdown);
  assert.ok(markdown.includes(`[Only a caption](${file})\n`), markdown);
  assert.ok(markdown.includes('[Remote](https://example.com/b.mp4?x=1&y=2)'), markdown);
  assert.ok(markdown.includes('[Quoted](https://example.com/c.mp4?q=foo%27bar)'), markdown);
});

test('the content around a video is kept', t => {
  const similar = '<figure class="video"><video controls><a href="old.mp4">Old</a></video></figure>';
  const exact = `<figure class="video" data-title="demo.mp4"><video controls playsinline preload="metadata" loading="lazy" src="/blog/posts/a/demo.mp4" aria-label="demo.mp4"><a href="${file}">demo.mp4</a></video></figure>`;
  const open = '<figure class="video"><video controls playsinline preload="metadata" loading="lazy"><a href="old.mp4">Old</a></video><figcaption class="image-caption">Old</figcaption>\n</figure>';
  const { status, output, read } = build(t, [
    `\`\`\`html\n${similar}\n${exact}\n\`\`\``, 'KEEP-1',
    `> ~~~html\n> ${exact}\n> ~~~`,
    `Inline \`${exact}\` and \`\`${exact}\`\` stay literal.`,
    `    ${exact}`,
    `- ~~~text\n  ${exact}\n\n{{< video "demo.mp4" >}}`,
    `-\t\`\`\`html\n    ${exact}\n    \`\`\``,
    `- > \`\`\`html\n  > ${exact}\n  > \`\`\``,
    `1. > \`\`\`html\n   > ${exact}\n   > \`\`\``,
    `1.  Quoted fence in list\n\n    > \`\`\`html\n    > ${exact}\n    > \`\`\``,
    `- List item\n> \`\`\`html\n> ${exact}\n> \`\`\``,
    `Unmatched \` before figure\n{{< video "demo.mp4" >}}\nAfter \`code\` span.`,
    `Code \`before\n    ${exact}\nafter\`.`,
    `- List item\n\n    {{< video src="demo.mp4" title="In list" >}}\n\n      ${exact}`,
    open, 'KEEP-2',
    '<figure>\nKEEP-3\n</figure>',
    '<figure><figure>one</figure><figure>two</figure><figcaption>GALLERY</figcaption></figure>',
    '<figure><figure><figure>one</figure></figure><figcaption>DEEP</figcaption></figure>',
    '<figure data-note=">">attr</figure> KEEP-4 {{< image src="poster.jpg" caption="One" >}} KEEP-5 {{< image src="poster.jpg" caption="Two" >}}',
    `{{< video src="demo.mp4" title="Run \`hugo\`" caption="Real ![image](poster.jpg 'Title') <figure data-note=\\">\\">kept</figure>" >}}`, 'KEEP-6',
  ].join('\n\n'));
  assert.equal(status, 0, output);
  const html = read('posts/a/index.html');
  const rss = read('index.xml');
  const markdown = read('posts/a/index.md');
  for (let i = 1; i <= 6; i++) {
    assert.ok(rss.includes(`KEEP-${i}`), `RSS ${i}`);
    assert.ok(markdown.includes(`KEEP-${i}`), `Markdown ${i}`);
  }
  assert.doesNotMatch(rss, /GALLERY|DEEP|<figcaption>/);
  assert.ok(markdown.includes(`\`\`\`html\n${similar}\n${exact}\n\`\`\``), markdown);
  assert.ok(markdown.includes(`> ~~~html\n> ${exact}\n> ~~~`), markdown);
  assert.ok(markdown.includes(`Inline \`${exact}\` and \`\`${exact}\`\` stay literal.`), markdown);
  assert.ok(markdown.includes(`\n\n    ${exact}\n\n`), markdown);
  assert.ok(markdown.includes(`- ~~~text\n  ${exact}\n\n[demo.mp4](${file})`), markdown);
  assert.ok(markdown.includes(`-\t\`\`\`html\n    ${exact}\n    \`\`\``), markdown);
  assert.ok(markdown.includes(`- > \`\`\`html\n  > ${exact}\n  > \`\`\``), markdown);
  assert.ok(markdown.includes(`1. > \`\`\`html\n   > ${exact}\n   > \`\`\``), markdown);
  assert.ok(markdown.includes(`1.  Quoted fence in list\n\n    > \`\`\`html\n    > ${exact}\n    > \`\`\``), markdown);
  assert.ok(markdown.includes(`- List item\n> \`\`\`html\n> ${exact}\n> \`\`\``), markdown);
  assert.ok(markdown.includes(`Unmatched \` before figure\n[demo.mp4](${file})\nAfter \`code\` span.`), markdown);
  assert.ok(markdown.includes(`Code \`before\n    ${exact}\nafter\`.`), markdown);
  assert.ok(markdown.includes(`- List item\n\n    [In list](${file})\n\n      ${exact}`), markdown);
  assert.ok(markdown.includes(`[Run \\\`hugo\\\`](${file}) *Real Title kept*`), markdown);
  assert.doesNotMatch(html, /">kept/);
  assert.match(html, /Real .*kept<\/figcaption>/s);
});

test('a video truncated in an automatic summary becomes a link', t => {
  const words = Array.from({ length: 65 }, (_, i) => `word${i}`).join(' ');
  const body = `${words}\n\n{{< video src="demo.mp4" caption=\`first para w1 w2 w3 w4 w5 w6\n\nsecond para w7 w8\` >}}\n\nafter paragraph.`;
  const { status, output, read } = build(t, body, {}, { rssFullText: false });
  assert.equal(status, 0, output);
  for (const name of ['index.html', 'index.xml']) {
    const out = read(name);
    assert.deepEqual(players(out), [], name);
    assert.doesNotMatch(out, /<video\b/, name);
    assert.ok(out.includes(file), name);
  }
});

test('the poster gives the missing dimensions', t => {
  const { status, output, read } = build(t, ['', 'width="640"', 'height="360"', 'width="0"', 'width="50%"'].map(size => `{{< video src="demo.mp4" poster="poster.jpg" ${size} >}}`).join('\n\n'));
  assert.equal(status, 0, output);
  const sizes = players(read('posts/a/index.html')).map(figure => figure.match(/<video [^>]*>/)[0].match(/(width|height)="?[\d%]+/g).join(' ').replaceAll('"', ''));
  assert.deepEqual(sizes, ['width=1280 height=720', 'width=640 height=360', 'width=640 height=360', 'width=1280 height=720', 'width=50%']);
});

test('a video shortcode of the site itself keeps working', t => {
  for (const [template, content] of [['OWN {{ .Inner }}', '{{< video >}}a.mp4{{< /video >}}'], ['OWN {{ .Get "file" }}', '{{< video file="a.mp4" >}}']]) {
    const { status, output, read } = build(t, content, { 'layouts/_shortcodes/video.html': template });
    assert.equal(status, 0, output);
    for (const name of ['posts/a/index.html', 'posts/a/index.md', 'index.xml']) assert.match(read(name), /OWN a\.mp4/, name);
  }
  const own = '<figure class="video"><video controls playsinline preload="metadata" loading="lazy" src="/x.mp4"><a href="https://custom.example/fallback">Custom</a></video></figure>';
  const { status, output, read } = build(t, '{{< video >}}', { 'layouts/_shortcodes/video.html': own });
  assert.equal(status, 0, output);
  assert.doesNotMatch(read('index.xml'), /custom\.example\/fallback/);
  assert.ok(read('posts/a/index.md').includes(own));
});

test('a video without a file stops the build', t => {
  const { status, output } = build(t, '{{< video title="None" >}}');
  assert.notEqual(status, 0);
  assert.match(output, /The "video" shortcode needs a file: .*index\.md:5/);
});
