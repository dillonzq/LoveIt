import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const { binary } = await getHugo();

function build(t, body) {
  const site = mkdtempSync(path.join(os.tmpdir(), 'loveit-code-file-'));
  t.after(() => rmSync(site, { recursive: true, force: true }));
  const files = {
    'assets/site.toml': '\ufeff[params]\r\n  a = 1\r\n  b = "<`>"\r\n',
    'assets/data.bin': 'a\0b\n',
    'assets/invalid.bin': Buffer.from([0xff, 0xfe]),
    'assets/utf8.txt': 'ok \ufffd\n',
    'assets/blank.txt': '\r\n',
    'assets/empty.txt': '',
    'assets/a`b': 'x\n',
    'content/a/Dockerfile': 'FROM alpine\n',
    'content/a/page.md': '---\ntitle: Page\n---\nText\n',
    'content/a/index.md': `---\ntitle: A\n---\n${body.join('\n\n')}\n`,
    'hugo.json': JSON.stringify({
      baseURL: 'https://example.org/', theme: path.basename(root), themesDir: path.dirname(root),
      outputs: { page: ['html', 'markdown'] },
    }),
  };
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(site, file)), { recursive: true });
    writeFileSync(path.join(site, file), content);
  }
  const { status, stdout, stderr } = spawnSync(binary, ['--source', site, '--environment', 'production', '--noBuildLock'], { cwd: site, env: toolEnv, encoding: 'utf8' });
  return { status, output: `${stdout}\n${stderr}`, read: file => readFileSync(path.join(site, 'public/a', file), 'utf8') };
}

test('code shows a file or some of its lines', t => {
  const { status, output, read } = build(t, [
    '{{< code file="site.toml" title="" >}}',
    '- item\n\n  {{< code file="site.toml" Lines="2-3" lineNos=true hl_lines="2" >}}',
    '{{< code file="Dockerfile" title="`x`" >}}',
    '{{< code file="a`b" >}}',
    '{{< code file="a`b" title="demo" >}}',
    '{{< code file="utf8.txt" >}}',
    '{{< code file="blank.txt" lines="1" >}}',
  ]);
  assert.equal(status, 0, output);
  const blocks = read('index.html').match(/<details class="details code-block.*?<\/details>/gs);
  const code = blocks.map(block => block.match(/<code.*?<\/code>/s)[0].replace(/<[^>]*>/g, '')
    .replaceAll('&#10;', '\n').replaceAll('&#34;', '"').replaceAll('&lt;', '<').replaceAll('&gt;', '>'));
  assert.deepEqual(code, ['[params]\n  a = 1\n  b = "<`>"', '  a = 1\n  b = "<`>"', 'FROM alpine', 'x', 'x', 'ok \ufffd', '']);
  assert.match(blocks[0], /aria-label="TOML"/);
  assert.match(blocks[1], /code-line-numbers" style="counter-reset: code-block 1".*aria-label="site\.toml"/s);
  assert.deepEqual(blocks[1].match(/class="line( hl)?"/g), ['class="line"', 'class="line hl"']);
  assert.match(blocks[2], /language-dockerfile" aria-label="`x`"/);
  const markdown = read('index.md');
  assert.ok(markdown.includes([
    '```toml', '[params]', '  a = 1', '  b = "<`>"', '```', '',
    '- item', '', '  ```toml {title="site.toml"}', '    a = 1', '    b = "<`>"', '  ```', '',
    '```Dockerfile', 'FROM alpine', '```', '',
    '```', 'x', '```', '',
    '```text {title="demo"}', 'x', '```', '',
    '```txt {title="utf8.txt"}', 'ok \ufffd', '```', '',
    '```txt {title="blank.txt"}', '', '```',
  ].join('\n')), markdown);
});

test('code stops the build when it cannot show the file or the lines', t => {
  for (const [parameters, message] of [
    ['lines="1"', 'needs a file'],
    ['file="none"', 'did not find "none"'],
    ['file="site.toml" line="2"', 'Unknown parameters of the code shortcode: line'],
    ['file="page.md"', 'cannot show the page "page.md"'],
    ['file="data.bin"', 'cannot show "data.bin"'],
    ['file="invalid.bin"', 'cannot show "invalid.bin"'],
    ['file="blank.txt" lines="2"', 'within the 1 lines of "blank.txt", not "2"'],
    ['file="empty.txt" lines="1"', 'within the 0 lines of "empty.txt", not "1"'],
    ...['3-4', '3-2', '1-2-3', '0', ''].map(lines => [`file="site.toml" lines="${lines}"`, `within the 3 lines of "site.toml", not "${lines}"`]),
  ]) {
    const { status, output } = build(t, [`{{< code ${parameters} >}}`]);
    assert.notEqual(status, 0, parameters);
    const line = output.split('\n').find(text => text.includes(message));
    assert.match(line ?? '', /index\.md:4:/, `${parameters}\n${output}`);
  }
});
