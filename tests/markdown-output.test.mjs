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

{{< image src="images/chart.png" alt="The [chart]" caption="Numbers of 2025" title="A *chart*" >}}

{{< image "/logo.png" >}}

{{< figure src="images/chart.png" alt="a_b" link="/posts/second/" title="T" attr="by [X](https://e.org/a_(b)) | Y" attrlink="https://example.com/(c)" >}}

{{< person url="https://example.com/" name="Dillon" nick="dillonzq" text="The author" >}}

{{< version 0.2.0 changed >}}

{{< button "/posts/second/" >}}Second{{< /button >}}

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

{{< map 121.485 31.233 12 >}}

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
    '[params]\ndescription = "Notes"',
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

// The content of the first post: its own links stay as written, shortcodes link absolute URLs.
const body = [
  'See ![a chart](images/chart.png), [the second post](../second/) and [this part](#part).',
  '',
  '[ref]: images/chart.png',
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
  // Shortcodes link resources and other paths by their absolute URL; the caption follows on the same line.
  '![The \\[chart\\]](https://example.org/blog/posts/first/images/chart.png) **A \\*chart\\*** *Numbers of 2025*',
  '',
  '![](https://example.org/logo.png)',
  '',
  '[![a\\_b](https://example.org/blog/posts/first/images/chart.png)](https://example.org/blog/posts/second/) **T** [by X \\| Y](https://example.com/%28c%29)',
  '',
  '[Dillon (dillonzq)](https://example.com/ "The author")',
  '',
  // No vertical bar, which would split a table cell.
  '[LoveIt CHANGED 0.2.0](https://github.com/dillonzq/LoveIt/releases/tag/v0.2.0)',
  '',
  '[Second](https://example.org/blog/posts/second/)',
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
  // Scripts leave nothing; the blank lines around them stay.
  '',
  '',
  '```echarts',
  '{"title": {"text": "Chart"}}',
  '```',
  '',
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
  '```md',
  '[kept](images/chart.png)',
  '```',
];

const header = [
  '# First post',
  '',
  '> Two lines.',
  '',
  'URL: https://example.org/blog/posts/first/',
  'Published: 2025-01-02',
  'Last modified: 2025-02-03',
  '',
];

test('the Markdown version of a page renders the shortcodes of LoveIt as Markdown', () => {
  const page = site('markdown', `[outputs]\npage = ["html", "markdown"]`);
  assert.equal(page('posts/first/index.md'), [...header, ...body, ''].join('\n'));
  assert.equal(page('posts/second/index.md'), '# Second post\n\nURL: https://example.org/blog/posts/second/\nPublished: 2025-01-01\n\nText.\n');
  assert.equal(page('zh-cn/about/index.md'), '# 关于\n\nURL: https://example.org/blog/zh-cn/about/\n\n> **注意**\n>\n> 内容\n');
  // The HTML page keeps its shortcodes.
  assert.match(page('posts/first/index.html'), /<details class="details admonition warning" open>/);
  assert.equal(page('llms-full.txt'), undefined);
});

test('admonition styles and titles for types, aliases and unknown names', () => {
  const page = site('admonition-types', '[outputs]\npage = ["html", "markdown"]', {
    'content/about.en.md': '---\ntitle: About\n---\n> [!recipe]\n> Text\n\n> [!CAUTION]\n> Text\n\n'
      + ['Bug', 'FAQ', 'Important', 'caution', 'myRecipe', '404'].map(type => `{{< admonition ${type} >}}\nText\n{{< /admonition >}}\n`).join('\n'),
  });
  const html = page('about/index.html').matchAll(/<details class="details admonition (\w+)" open>\s*<summary class="admonition-title"><svg[^>]* lucide-([\w-]+).*?<\/svg>(\w+)</gs);
  assert.deepEqual([...html].map(match => match.slice(1).join(' ')), [
    'recipe square-pen Recipe', 'danger zap Caution', 'bug bug Bug', 'question circle-question-mark Question',
    'tip lightbulb Important', 'danger zap Caution', 'myRecipe square-pen MyRecipe', '404 square-pen 404',
  ]);
  assert.deepEqual(page('about/index.md').match(/^> \*\*.*/gm), ['> **Bug**', '> **Question**', '> **Important**', '> **Caution**', '> **MyRecipe**', '> **404**']);
});

test('llms-full.txt holds the Markdown version of every page of llms.txt', () => {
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
    'URL: https://example.org/blog/about/',
    '',
    'About me.',
    '',
    '---',
    '',
    ...header,
    ...body,
    '',
    '---',
    '',
    '# Second post',
    '',
    'URL: https://example.org/blog/posts/second/',
    'Published: 2025-01-01',
    '',
    'Text.',
    '',
  ].join('\n'));
  assert.match(page('llms.txt'), /\n- \[Second post\]\(https:\/\/example\.org\/blog\/posts\/second\/index\.md\)\n\n## Full content\n\n- \[llms-full\.txt\]\(https:\/\/example\.org\/blog\/llms-full\.txt\): The Markdown of all pages above in one file\n$/);
  assert.match(page('zh-cn/llms-full.txt'), /^# Test Site\n\n> Notes\n\n---\n\n# 关于\n/);
});

test('llms.txt links no llms-full.txt that the site does not publish', () => {
  const page = site('llms-only', `${formats}\n[outputs]\nhome = ["html", "llms"]\npage = ["html", "markdown"]`);
  assert.equal(page('llms-full.txt'), undefined);
  assert.doesNotMatch(page('llms.txt'), /Full content|llms-full/);
});

test('a section titled "Full content" lists llms-full.txt under the same heading', () => {
  const page = site('full-content', `${formats}\n[outputs]\nhome = ["html", "llms", "llmsfull"]\npage = ["html", "markdown"]`, {
    'content/full/_index.en.md': '---\ntitle: Full content\n---\n',
    'content/full/page.en.md': '---\ntitle: Page\n---\nText.\n',
  });
  const list = page('llms.txt');
  assert.equal(list.match(/## Full content/g).length, 1, list);
  assert.match(list, /## Full content\n\n- \[Page\]\(https:\/\/example\.org\/blog\/full\/page\/index\.md\)\n- \[llms-full\.txt\]/);
});

const edges = {
  // Line ends of Windows; paired shortcodes in a list item keep its indentation.
  'content/posts/list/index.en.md': [
    '---', 'title: " "', 'date: 2025-01-06', '---',
    '- item', '', '  {{< highlight go >}}', '  a := 1', '', '  b := 2', '  {{< /highlight >}}', '',
    '  {{< admonition tip >}}', '  Text', '   ', '  more', '  {{< /admonition >}}', '',
    '  {{< mermaid >}}', '  graph LR;', '  {{< /mermaid >}}', '',
    '  {{< tabs >}}', '  {{< tab "One" >}}', '  Text', '', '  {{< tabs >}}', '  {{< tab title="Two" >}}', '  - a', '    - b', '  {{< /tab >}}', '  {{< /tabs >}}', '  {{< /tab >}}',
    '  {{< tab " Three<T> " true >}}', '  more', '  {{< /tab >}}', '  {{< /tabs >}}', '',
    '  {{< cards cols="2" >}}', '  {{< card href="/a (b)/?c=1" title="One [1]" description="Some *text*" image="a.png" >}}', '  {{< card title="2. Two" >}}', '  {{< /cards >}}', '', '  {{< card title="*Three*" description="Alone" >}}', '',
    '  {{% steps %}}', '  ### One', '', '  {{< steps level="4" >}}', '  #### Two', '  {{< /steps >}}', '  {{% /steps %}}', '',
    '  {{< typeit code=go >}}', '  x := 1', '  {{< /typeit >}}', '',
    '  {{< style "color: red" >}}', '  Red', '  text', '  {{< /style >}}',
    '- next', '',
    '1. {{< image src="a.png" caption="cap" >}}', '',
    '| Version |', '| --- |', '| {{< version 0.3.1 >}} {{< icon "lucide:star" >}}{{< icon name="lucide:check" label="a|*b*" >}} {{< ruby text=" 漢|字 " annotation=" *kanji* " >}} |', '',
    '{{< highlight >}}', 'plain', '{{< /highlight >}}', '',
    // Not a URL, and a path that is no glob pattern: as written, or resolved as in HTML.
    '{{< person url="100%real" name="A" >}} {{< person url="%5B" name="B" >}}', '',
    // Footnotes and percent signs stay as written.
    'Text[^1] and [item](50% off).', '', '[^1]: 50% of users', '',
  ].join('\r\n'),
  'content/posts/hidden.en.md': '---\ntitle: Hidden\ndate: 2025-01-07\nhiddenFromSearchEngines: true\n---\nText.\n',
  'content/posts/copy.en.md': '---\ntitle: Copy\ndate: 2025-01-08\ncanonicalURL: https://elsewhere.example/copy/\n---\nText.\n',
  'content/posts/md-only.en.md': '---\ntitle: Markdown only\ndate: 2025-01-09\noutputs: [markdown]\n---\nText.\n',
};

test('Markdown output keeps list items, tables and line ends intact', () => {
  const page = site('edges', `${formats}\n[outputs]\nhome = ["html", "llms", "llmsfull"]\npage = ["html", "markdown"]`, edges);
  assert.equal(page('posts/list/index.md'), [
    // An untitled page is named by its path.
    '# /posts/list',
    '',
    'URL: https://example.org/blog/posts/list/',
    'Published: 2025-01-06',
    '',
    '- item',
    '',
    '  ```go',
    '  a := 1',
    '',
    '  b := 2',
    '  ```',
    '',
    '  > **Tip**',
    '  >',
    '  > Text',
    '  >',
    '  > more',
    '',
    '  ```mermaid',
    '  graph LR;',
    '  ```',
    '',
    '  **One**',
    '',
    '  Text',
    '',
    '  **Two**',
    '',
    '  - a',
    '    - b',
    '',
    '  **Three\\<T>**',
    '',
    '  more',
    '',
    '  - [One \\[1\\]](https://example.org/a%20%28b%29/?c=1): Some *text*',
    '  - 2\\. Two',
    '',
    '  \\*Three\\*: Alone',
    '',
    '  ### One',
    '',
    '  #### Two',
    '',
    '  ```go',
    '  x := 1',
    '  ```',
    '',
    '  Red',
    '  text',
    '- next',
    '',
    '1. ![cap](https://example.org/blog/posts/list/a.png) *cap*',
    '',
    '| Version |',
    '| --- |',
    '| [LoveIt NEW 0.3.1](https://github.com/dillonzq/LoveIt/releases/tag/v0.3.1) a\\|\\*b\\* 漢\\|字(\\*kanji\\*) |',
    '',
    // No language, no "<no value>".
    '```',
    'plain',
    '```',
    '',
    '[A](100%real) [B](https://example.org/blog/posts/list/%5B)',
    '',
    'Text[^1] and [item](50% off).',
    '',
    '[^1]: 50% of users',
    '',
  ].join('\n'));
  // The canonicalURL follows the URL when it is another one.
  assert.equal(page('posts/copy/index.md'), '# Copy\n\nURL: https://example.org/blog/posts/copy/\nCanonical URL: https://elsewhere.example/copy/\nPublished: 2025-01-08\n\nText.\n');
  // A page without HTML gives the URL of its Markdown version.
  assert.match(page('llms-full.txt'), /\n# Markdown only\n\nURL: https:\/\/example\.org\/blog\/posts\/md-only\/index\.md\n/);
  // A page hidden from search engines is in neither file.
  assert.doesNotMatch(page('llms.txt'), /Hidden/);
  assert.doesNotMatch(page('llms-full.txt'), /# Hidden/);
  assert.notEqual(page('posts/hidden/index.md'), undefined);
});
