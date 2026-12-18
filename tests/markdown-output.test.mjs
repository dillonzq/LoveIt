import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const { binary } = await getHugo();
const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-markdown-'));
test.after(() => rmSync(temporary, { recursive: true, force: true }));

const formats = [
  '[outputFormats.llms]\nbaseName = "llms"\nmediaType = "text/plain"\nisPlainText = true\nnotAlternative = true',
  '[outputFormats.llmsfull]\nbaseName = "llms-full"\nmediaType = "text/plain"\nisPlainText = true\nnotAlternative = true',
].join('\n');

const post = `---
title: First post
date: 2025-01-02
lastmod: 2025-02-03
description: |
  Two
  lines.
---
See ![a chart](images/chart.png), [the second post](../second/) and [this part](#part).

[ref]: images/chart.png

{{< admonition warning "Watch out" >}}
Text with **bold**.

A {{< link "https://gohugo.io/" "Hugo" >}} link.
{{< /admonition >}}

{{< admonition tip >}}
A tip.
{{< /admonition >}}

{{< image src="images/chart.png" alt="The [chart]" caption="Numbers of 2025" title="Chart" >}}

{{< image "/logo.png" >}}

{{< person url="https://example.com/" name="Dillon" nick="dillonzq" text="The author" >}}

{{< version 0.2.0 changed >}}

{{< highlight go "linenos=table" >}}
fmt.Println("\`\`\`")
{{< /highlight >}}

{{< mermaid >}}
graph LR;
  A --> B
{{< /mermaid >}}

{{< typeit code=java >}}
class A {}
{{< /typeit >}}

{{< typeit >}}
Typed *text*
{{< /typeit >}}

{{< raw >}}<b>raw</b>{{< /raw >}}

{{< script >}}console.log(1);{{< /script >}}

{{< echarts >}}{"title": {"text": "Chart"}}{{< /echarts >}}

{{< music url="song.mp3" name="Song" artist="Singer" cover="cover.png" >}}

{{< music netease song 1 >}}

{{< bilibili BV1Sx411T7QQ 2 >}}

{{< mapbox 121.485 31.233 12 >}}

{{< gist spf13 7896402 "img.html" >}}

\`\`\`md
[kept](images/chart.png)
\`\`\`
`;

const content = {
  'content/posts/first/index.en.md': post,
  'content/posts/first/images/chart.png': 'png',
  'content/posts/second.en.md': '---\ntitle: Second post\ndate: 2025-01-01\n---\nText.\n',
  'content/about.en.md': '---\ntitle: About\n---\nAbout me.\n',
  'content/about.zh-cn.md': '---\ntitle: 关于\n---\n{{< admonition >}}\n内容\n{{< /admonition >}}\n',
};

function site(name, config, files = content) {
  const directory = path.join(temporary, name);
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(directory, file)), { recursive: true });
    writeFileSync(path.join(directory, file), text);
  }
  writeFileSync(path.join(directory, 'hugo.toml'), [
    'baseURL = "https://example.org/blog/"',
    'title = "Test Site"',
    `themesDir = ${JSON.stringify(path.dirname(path.resolve(root)))}`,
    `theme = ${JSON.stringify(path.basename(path.resolve(root)))}`,
    'defaultContentLanguage = "en"',
    'disableKinds = ["taxonomy", "term"]',
    config,
    // The raw shortcode and the link in the admonition write HTML.
    '[markup.goldmark.renderer]\nunsafe = true',
    // The mapbox shortcode warns without an access token.
    '[params]\ndescription = "Notes"\n[params.page.mapbox]\naccessToken = "test"',
    '[languages.en]\nweight = 1',
    '[languages.zh-cn]\nweight = 2',
  ].join('\n'));
  const result = spawnSync(binary, ['--source', directory, '--environment', 'production', '--noBuildLock', '--panicOnWarning'], {
    cwd: directory, env: toolEnv, encoding: 'utf8',
  });
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  return file => {
    const target = path.join(directory, 'public', file);
    return existsSync(target) ? readFileSync(target, 'utf8') : undefined;
  };
}

// The content of the first post, with "base" in front of the links that point next to the page.
const body = base => [
  `See ![a chart](${base}images/chart.png), [the second post](${base ? 'https://example.org/blog/posts/second/' : '../second/'}) and [this part](${base}#part).`,
  '',
  `[ref]: ${base}images/chart.png`,
  '',
  '> **Watch out**',
  '>',
  '> Text with **bold**.',
  '>',
  '> A [Hugo](https://gohugo.io/) link.',
  '',
  // Without a title, the translated type.
  '> **Tip**',
  '>',
  '> A tip.',
  '',
  // Shortcodes link resources and other paths by their absolute URL.
  '![The \\[chart\\]](https://example.org/blog/posts/first/images/chart.png "Chart")',
  '',
  '*Numbers of 2025*',
  '',
  '![/logo.png](https://example.org/logo.png)',
  '',
  '[Dillon (dillonzq)](https://example.com/ "The author")',
  '',
  '[LoveIt CHANGED | 0.2.0](https://github.com/dillonzq/LoveIt/releases/tag/v0.2.0)',
  '',
  '````go',
  'fmt.Println("```")',
  '````',
  '',
  '```mermaid',
  'graph LR;',
  '  A --> B',
  '```',
  '',
  '```java',
  'class A {}',
  '```',
  '',
  'Typed *text*',
  '',
  '<b>raw</b>',
  '',
  // Scripts and charts leave nothing, and the blank lines around them become one.
  '[Song - Singer](https://example.org/blog/posts/first/song.mp3)',
  '',
  // Music given by platform and ID links to NetEase Cloud Music.
  '[netease song 1](https://music.163.com/#/song?id=1)',
  '',
  '[Bilibili BV1Sx411T7QQ](https://www.bilibili.com/video/BV1Sx411T7QQ/?p=2)',
  '',
  '[31.233, 121.485](https://www.openstreetmap.org/?mlat=31.233&mlon=121.485#map=12/31.233/121.485)',
  '',
  '[spf13/7896402 img.html](https://gist.github.com/spf13/7896402#file-img-html)',
  '',
  // Code blocks stay as they are.
  '```md',
  '[kept](images/chart.png)',
  '```',
];

const header = [
  '# First post',
  '',
  '> Two lines.',
  '',
  'Canonical URL: https://example.org/blog/posts/first/',
  'Published: 2025-01-02',
  'Last modified: 2025-02-03',
  '',
];

test('the Markdown version of a page renders the shortcodes of LoveIt as Markdown', () => {
  const page = site('markdown', `[outputs]\npage = ["html", "markdown"]`);
  assert.equal(page('posts/first/index.md'), [...header, ...body(''), ''].join('\n'));
  assert.equal(page('posts/second/index.md'), '# Second post\n\nCanonical URL: https://example.org/blog/posts/second/\nPublished: 2025-01-01\n\nText.\n');
  assert.equal(page('zh-cn/about/index.md'), '# 关于\n\nCanonical URL: https://example.org/blog/zh-cn/about/\n\n> **注意**\n>\n> 内容\n');
  // The HTML page keeps its shortcodes.
  assert.match(page('posts/first/index.html'), /class="details admonition warning open"/);
  assert.equal(page('llms-full.txt'), undefined);
});

test('llms-full.txt holds the Markdown version of every page of llms.txt, with absolute links', () => {
  const page = site('llms-full', `${formats}\n[outputs]\nhome = ["html", "llms", "llmsfull"]\npage = ["html", "markdown"]`);
  assert.equal(page('llms-full.txt'), [
    '# Test Site',
    '',
    '> Notes',
    '',
    '---',
    '',
    '# About',
    '',
    'Canonical URL: https://example.org/blog/about/',
    '',
    'About me.',
    '',
    '---',
    '',
    ...header,
    ...body('https://example.org/blog/posts/first/'),
    '',
    '---',
    '',
    '# Second post',
    '',
    'Canonical URL: https://example.org/blog/posts/second/',
    'Published: 2025-01-01',
    '',
    'Text.',
    '',
  ].join('\n'));
  assert.match(page('llms.txt'), /\n- \[Second post\]\(https:\/\/example\.org\/blog\/posts\/second\/index\.md\)\n\n## Optional\n\n- \[llms-full\.txt\]\(https:\/\/example\.org\/blog\/llms-full\.txt\)\n$/);
  assert.match(page('zh-cn/llms-full.txt'), /^# Test Site\n\n> Notes\n\n---\n\n# 关于\n/);
});

test('llms.txt links no llms-full.txt that the site does not publish', () => {
  const page = site('llms-only', `${formats}\n[outputs]\nhome = ["html", "llms"]\npage = ["html", "markdown"]`);
  assert.equal(page('llms-full.txt'), undefined);
  assert.doesNotMatch(page('llms.txt'), /Optional|llms-full/);
});

const edge = `---
title: Edge
date: 2025-01-03
---
    indented [x](a.png)

See [manual](manual.pdf#page=5), [report](files/report(2025).pdf), \`[span](code.png)\` and [\`code\`](y.md).

    [indented](local.png)

- item

    [continued](item.png)

\`\`\`
\`\`\`python
[fenced](f.png)
\`\`\`

{{< admonition >}}
    [quoted indented](q.png)

\`\`\`md
[quoted fenced](qf.png)
\`\`\`

[quoted](qa.png)
{{< /admonition >}}

{{< image src="a.png" alt=\`C:\\[x]\` title=\`C:\\\` >}}

{{< link href="https://example.com/" content="Guide]" title=\`a"b\\\` >}}

before{{< raw >}} text {{< /raw >}}after

{{< music auto="//music.163.com/#/playlist?id=60198" >}}

{{< music server="tencent" type="song" id="abc" >}}

{{< style "color: red" >}}
    styled code
{{< /style >}}
`;

test('Markdown output keeps code, escapes link texts and titles, and keeps query and fragment', () => {
  const page = site('edge', `${formats}\n[outputs]\nhome = ["html", "llmsfull"]\npage = ["html", "markdown"]`, {
    'content/posts/edge/index.en.md': edge,
    'content/posts/edge/manual.pdf': 'pdf',
  });
  const base = 'https://example.org/blog/posts/edge/';
  const expected = absolute => [
    '# Edge',
    '',
    'Canonical URL: https://example.org/blog/posts/edge/',
    'Published: 2025-01-03',
    '',
    // Indented code keeps its indentation and its links.
    '    indented [x](a.png)',
    '',
    absolute
      ? `See [manual](${base}manual.pdf#page=5), [report](${base}files/report%282025%29.pdf), \`[span](code.png)\` and [\`code\`](${base}y.md).`
      : 'See [manual](manual.pdf#page=5), [report](files/report(2025).pdf), `[span](code.png)` and [`code`](y.md).',
    '',
    '    [indented](local.png)',
    '',
    '- item',
    '',
    // The continuation of a list item is no code.
    `    [continued](${absolute ? base : ''}item.png)`,
    '',
    // A fence followed by text does not close the block.
    '```',
    '```python',
    '[fenced](f.png)',
    '```',
    '',
    '> **Note**',
    '>',
    '>     [quoted indented](q.png)',
    '>',
    '> ```md',
    '> [quoted fenced](qf.png)',
    '> ```',
    '>',
    `> [quoted](${absolute ? base : ''}qa.png)`,
    '',
    `![C:\\\\\\[x\\]](${base}a.png "C:\\\\")`,
    '',
    '[Guide\\]](https://example.com/ "a\\"b\\\\")',
    '',
    'before text after',
    '',
    '<https://music.163.com/#/playlist?id=60198>',
    '',
    'tencent song abc',
    '',
    '    styled code',
  ].join('\n');
  assert.equal(page('posts/edge/index.md'), `${expected(false)}\n`);
  assert.equal(page('llms-full.txt'), `# Test Site\n\n> Notes\n\n---\n\n${expected(true)}\n`);
});

const second = `---
title: More edges
date: 2025-01-04
canonicalURL: https://elsewhere.example/more/
---
\`\`\`
    \`\`\`
[still fenced](f.png)
\`\`\`

A span \`over
[two lines](span.png)\` and [after](after.png).

[a\\\`b](one.png) [c\\\`d](two.png)

before{{< style "color: red" "span" >}}text {{< /style >}}after

\`\`\`
[open at the end](open.png)
`;

test('llms-full.txt keeps code that spans lines, closes a code block left open and names the canonical URL', () => {
  const page = site('more-edges', `${formats}\n[outputs]\nhome = ["html", "llmsfull"]\npage = ["html", "markdown"]`, {
    'content/posts/more/index.en.md': second,
  });
  const base = 'https://example.org/blog/posts/more/';
  const body = absolute => [
    '# More edges',
    '',
    // The canonicalURL of the page, as in its HTML head.
    'Canonical URL: https://elsewhere.example/more/',
    'Published: 2025-01-04',
    '',
    // A fence indented four spaces does not close the block.
    '```',
    '    ```',
    '[still fenced](f.png)',
    '```',
    '',
    `A span \`over`,
    `[two lines](span.png)\` and [after](${absolute ? base : ''}after.png).`,
    '',
    // An escaped backtick opens no code span.
    `[a\\\`b](${absolute ? base : ''}one.png) [c\\\`d](${absolute ? base : ''}two.png)`,
    '',
    'beforetext after',
    '',
    '```',
    '[open at the end](open.png)',
  ];
  assert.equal(page('posts/more/index.md'), `${body(false).join('\n')}\n`);
  // A code block left open ends with its page.
  assert.equal(page('llms-full.txt'), `# Test Site\n\n> Notes\n\n---\n\n${body(true).join('\n')}\n\`\`\`\n`);
});

test('llms-full.txt escapes only the first backtick of a run, rewrites only real reference definitions and closes a code block in its list item', () => {
  const page = site('third-edges', `${formats}\n[outputs]\nhome = ["html", "llmsfull"]\npage = ["html", "markdown"]`, {
    'content/posts/third/index.en.md': '---\ntitle: Third\ndate: 2025-01-05\n---\n\\``[inside](x.png)` [outside](o.png)\n\n`x`[label]: /path\n\n[label]: ref.png\n[other]: other.png\nUse [label]: ref.png\n\n[next]:\n  next.png\n\nText.\n[para]: img.png\n\n- item\n\n  ```\n  [literal](x.png)\n',
  });
  const base = 'https://example.org/blog/posts/third/';
  assert.equal(page('llms-full.txt'), [
    '# Test Site', '', '> Notes', '', '---', '',
    '# Third', '', 'Canonical URL: https://example.org/blog/posts/third/', 'Published: 2025-01-05', '',
    // The second backtick opens a code span.
    `\\\`\`[inside](x.png)\` [outside](${base}o.png)`,
    '',
    // Text after a code span is no reference definition.
    '`x`[label]: /path',
    '',
    // Definitions on consecutive lines; the same text inside a line stays as it is.
    `[label]: ${base}ref.png`,
    `[other]: ${base}other.png`,
    'Use [label]: ref.png',
    '',
    // The destination on the line after the label.
    '[next]:',
    `  ${base}next.png`,
    '',
    // A definition cannot interrupt a paragraph.
    'Text.',
    '[para]: img.png',
    '',
    '- item',
    '',
    '  ```',
    '  [literal](x.png)',
    // The closing fence keeps the indentation of the list item.
    '  ```',
    '',
  ].join('\n'));
});
