import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const { binary } = await getHugo();
const directory = mkdtempSync(path.join(os.tmpdir(), 'loveit-code-blocks-'));
test.after(() => rmSync(directory, { recursive: true, force: true }));

const lines = count => Array.from({ length: count }, (_, i) => `line ${i + 1}`).join('\n');

const files = {
  'hugo.toml': [
    'baseURL = "https://example.org/"',
    `themesDir = ${JSON.stringify(path.dirname(path.resolve(root)))}`,
    `theme = ${JSON.stringify(path.basename(path.resolve(root)))}`,
    '[markup.goldmark.renderer]',
    'unsafe = true',
  ].join('\n'),
  'content/posts/features.md': [
    '---',
    'title: Code block features',
    '---',
    '',
    '```Python {#py-demo .featured}',
    'print("hi")',
    '```',
    '',
    '```js',
    'const x = 1;',
    '```',
    '',
    '```kql {lineNoStart=5 lineNos=true}',
    'print 1',
    '```',
    '',
    '```',
    'plain text',
    '```',
    '',
    'Inline {{< highlight go "hl_inline = true" >}}fmt.Println("ok"){{< /highlight >}} code.',
    '',
    '```bash {hl_inline=true}',
    'echo "first"',
    '  echo "indented"',
    '```',
    '',
    '{{< highlight bash "lineNos = true, lineNoStart = 4" >}}',
    'echo four',
    '{{< /highlight >}}',
    '',
    '{{< highlight bash "" >}}',
    'echo empty options',
    '{{< /highlight >}}',
    '',
    '```toml {title="a, b & c.toml"}',
    'a = 1',
    '```',
    '',
    '```ini {title=" "}',
    'a = 1',
    '```',
    '',
    '{{< highlight toml "title=hugo.toml, lineNos=true" >}}',
    'a = 1',
    '{{< /highlight >}}',
  ].join('\n'),
  'content/posts/default-lines.md': [
    '---',
    'title: Default maxShownLines',
    '---',
    '',
    '```text',
    lines(15),
    '```',
    '',
    '```text',
    lines(51),
    '```',
  ].join('\n'),
  'content/posts/zero-lines.md': [
    '---',
    'title: Zero maxShownLines',
    'code:',
    '  maxShownLines: 0',
    '  icon: false',
    '---',
    '',
    '```bash {.open .code-wrap .featured}',
    'echo collapsed',
    '```',
    '',
    '<!--more-->',
  ].join('\n'),
  'content/posts/manual-pre-summary.md': [
    '---',
    'title: Manual pre summary',
    '---',
    '',
    `<pre title="Use tabindex='0' for focus" tabindex="0">manual summary</pre>`,
    `<pre-view tabindex="0">custom element</pre-view>`,
    `<pre tabindex=0.5>decimal tabindex</pre>`,
    '',
    '<!--more-->',
  ].join('\n'),
};

for (const [file, content] of Object.entries(files)) {
  mkdirSync(path.dirname(path.join(directory, file)), { recursive: true });
  writeFileSync(path.join(directory, file), content);
}

const buildResult = spawnSync(binary, ['--source', directory, '--environment', 'production', '--minify', '--noBuildLock', '--panicOnWarning'], {
  cwd: directory, env: toolEnv, encoding: 'utf8',
});

const readPost = name => readFileSync(path.join(directory, 'public/posts', name, 'index.html'), 'utf8');

test('code blocks map labels case-insensitively without leaking into page text, pass safe id/class, omit default inline style, and preserve hl_inline whitespace', () => {
  assert.equal(buildResult.status, 0, `${buildResult.stdout}\n${buildResult.stderr}`);
  const html = readPost('features');

  // Attributes id and class pass through to the wrapper, without an inline counter-reset style when lineNoStart=1.
  assert.match(html, /<details id="?py-demo"? class="details code-block featured" open>/);
  assert.match(html, /<summary class="code-header language-python" aria-label="?Python"?>/);

  // Canonical label is set in aria-label (drawn via CSS attr()) so visual & accessible names match without leaking into og:description.
  assert.match(html, /<summary class="code-header language-js" aria-label="?JavaScript"?>/);
  const ogDescMatch = html.match(/<meta property="?og:description"? content=(?:"([^"]*)"|'([^']*)')/);
  const ogDesc = ogDescMatch?.[1] ?? ogDescMatch?.[2] ?? '';
  assert.ok(ogDesc, 'og:description meta tag should be present and non-empty');
  assert.ok(!ogDesc.includes('Python '), `language label leaked into og:description: ${ogDesc}`);
  assert.ok(!ogDesc.includes('JavaScript '), `language label leaked into og:description: ${ogDesc}`);

  // Unknown languages keep their written name; custom lineNoStart emits the inline style.
  assert.match(html, /<details class="details code-block code-line-numbers" style="counter-reset:code-block 4" open>/);
  assert.match(html, /<summary class="code-header language-kql" aria-label="?kql"?>/);

  // Unspecified language falls back to "Code" and omits an empty language- class.
  assert.match(html, /<summary class="?code-header"? aria-label="?Code"?>/);

  // The title replaces the language label, unless it is blank.
  assert.match(html, /<summary class="code-header language-toml" aria-label="a, b &(?:amp;)? c\.toml">/);
  assert.match(html, /<summary class="code-header language-ini" aria-label="?INI"?>/);
  assert.match(html, /<details class="details code-block code-line-numbers" open><summary class="code-header language-toml" aria-label="?hugo\.toml"?>/);

  // The icon of the language shows on the page, unless it is off, but not in feeds, which have no styles for the label.
  assert.match(html, /aria-label="?hugo\.toml"?><svg class="?icon/);
  assert.doesNotMatch(readPost('zero-lines'), /<summary class="?code-header[^>]*><svg/);
  assert.match(readFileSync(path.join(directory, 'public/index.xml'), 'utf8'), /aria-label="?Python"?><\/summary>/);

  // Shortcode with hl_inline=true renders inline inside the paragraph with preserved syntax tokens.
  assert.match(html, /<p>Inline <code class="code-inline language-go"><span class="?nx"?>fmt<\/span>.*<\/code> code\.<\/p>/);

  // Fenced hl_inline=true wraps in <pre> so HTML minification preserves leading indentation and newlines.
  assert.match(html, /<pre tabindex="?0"?><code class="code-inline language-bash">[\s\S]*\n  <span class="?nb"?>echo<\/span>/);

  // dict.html trims whitespace around "=" and skips empty options cleanly.
  assert.match(html, /<details class="details code-block code-line-numbers" style="counter-reset:code-block 3" open>/);
  assert.match(html, /<span class="?nb"?>echo<\/span> empty options/);
});

test('maxShownLines defaults to 50, accepts 0, filters reserved state classes, and strips summary pre tabindex', () => {
  assert.equal(buildResult.status, 0, `${buildResult.stdout}\n${buildResult.stderr}`);
  const defaultHtml = readPost('default-lines');
  const defaultBlocks = [...defaultHtml.matchAll(/<details class="[^"]*\bcode-block\b[^"]*"([^>]*)>/g)].map(match => match[1].includes('open'));
  assert.deepEqual(defaultBlocks, [true, false], 'by default, 15 lines stay open and 51 lines collapse');

  const zeroMatch = readPost('zero-lines').match(/<details class="([^"]*\bcode-block\b[^"]*)"([^>]*)>/);
  const zeroBlock = zeroMatch[1].split(' ');
  assert.ok(!zeroMatch[2].includes('open'), 'maxShownLines: 0 should collapse even when author writes {.open}');
  assert.ok(!zeroBlock.includes('code-wrap'), 'author {.code-wrap} must not bypass wrap state');
  assert.ok(zeroBlock.includes('featured'), 'non-reserved author classes are preserved');

  // Home page summary strips tabindex="0" from <pre> inside clipped previews
  // without altering quoted attribute text, custom <pre-*> elements, or non-zero values like 0.5.
  const homeHtml = readFileSync(path.join(directory, 'public/index.html'), 'utf8');
  assert.doesNotMatch(homeHtml, /<pre(?:\s+(?:[^>"']|"[^"]*"|'[^']*')*?)?\s+tabindex\s*=\s*(?:"0"|'0'|0)[\s/>]/i);
  assert.match(homeHtml, /<pre title="Use tabindex='0' for focus">manual summary<\/pre>/);
  assert.match(homeHtml, /<pre-view tabindex="?0"?>custom element<\/pre-view>/);
  assert.match(homeHtml, /<pre tabindex="?0\.5"?>decimal tabindex<\/pre>/);
});

test('custom markup.highlight.wrapperClass builds cleanly and keeps Chroma classes', () => {
  const customDir = mkdtempSync(path.join(os.tmpdir(), 'loveit-code-wrapper-'));
  try {
    mkdirSync(path.join(customDir, 'content/posts'), { recursive: true });
    writeFileSync(path.join(customDir, 'hugo.toml'), [
      'baseURL = "https://example.org/"',
      `themesDir = ${JSON.stringify(path.dirname(path.resolve(root)))}`,
      `theme = ${JSON.stringify(path.basename(path.resolve(root)))}`,
      '[markup.highlight]',
      'wrapperClass = "custom-wrapper"',
    ].join('\n'));
    writeFileSync(path.join(customDir, 'content/posts/custom.md'), '---\ntitle: Custom wrapper\n---\n\n```js\nconst a = 1;\n```\n');
    const res = spawnSync(binary, ['--source', customDir, '--environment', 'production', '--noBuildLock', '--panicOnWarning'], {
      cwd: customDir, env: toolEnv, encoding: 'utf8',
    });
    assert.equal(res.status, 0, `${res.stdout}\n${res.stderr}`);
    const html = readFileSync(path.join(customDir, 'public/posts/custom/index.html'), 'utf8');
    assert.match(html, /<div class="custom-wrapper"><pre tabindex="0" class="chroma">/);
  } finally {
    rmSync(customDir, { recursive: true, force: true });
  }
});
