import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const { binary } = await getHugo();

function build(t, body, outputs = ['html', 'markdown']) {
  const site = mkdtempSync(path.join(os.tmpdir(), 'loveit-button-'));
  t.after(() => rmSync(site, { recursive: true, force: true }));
  mkdirSync(path.join(site, 'content/docs'), { recursive: true });
  writeFileSync(path.join(site, 'content/docs/_index.md'), '---\ntitle: Docs\n---\n');
  writeFileSync(path.join(site, 'content/a.md'), `---\ntitle: A\n---\n${body}\n`);
  writeFileSync(path.join(site, 'hugo.json'), JSON.stringify({
    baseURL: 'https://example.org/blog/', theme: path.basename(root), themesDir: path.dirname(root),
    outputs: { page: outputs },
  }));
  const { status, stdout, stderr } = spawnSync(binary, ['--source', site, '--environment', 'production', '--noBuildLock'], { cwd: site, env: toolEnv, encoding: 'utf8' });
  const read = file => readFileSync(path.join(site, 'public/a', file), 'utf8');
  return { status, output: `${stdout}\n${stderr}`, read };
}

test('buttons are links with plain text', t => {
  const { status, output, read } = build(t, [
    '{{< button "/docs/" >}}\n  Read\n  *a* <b> &amp; [1]/[2] :(fas fa-heart):\n{{< /button >}}',
    '{{< button "https://example.com/" secondary >}}{{< /button >}}',
    '{{< button href="#top" type="other" icon="fas fa-download" >}}Top{{< /button >}}',
  ].join('\n\n'));
  assert.equal(status, 0, output);
  assert.match(output, /Unknown type "other" of the button shortcode.*a\.md:\d+/);
  const buttons = read('index.html').match(/<a [^>]*link-button.*?<\/a>/gs).map(button => button.replace(/<svg.*?<\/svg>/s, '<svg>'));
  assert.equal(buttons.length, 3);
  assert.match(buttons[0], /href="\/blog\/docs\/".*class="link-button link-button-primary"><span>Read \*a\* &lt;b&gt; &amp;amp; &#91;1\]\/&#91;2\] &#58;\(fas fa-heart\):<\/span>/);
  assert.match(buttons[1], /href="https:\/\/example\.com\/" target="_blank".*class="link-button link-button-secondary"><span>https:\/\/example\.com\/<\/span>/);
  assert.match(buttons[2], /href="#top".*class="link-button link-button-primary"><svg> <span>Top<\/span>/);
  const markdown = read('index.md');
  assert.ok(markdown.includes('[Read \\*a\\* \\<b> \\&amp; \\[1\\]/\\[2\\] :(fas fa-heart):](https://example.org/blog/docs/)'), markdown);
  assert.ok(markdown.includes('[https://example.com/](https://example.com/)'), markdown);
});

test('a button without a link stops the build', t => {
  for (const outputs of ['html', 'markdown']) {
    const { status, output } = build(t, '{{< button >}}Text{{< /button >}}', [outputs]);
    assert.notEqual(status, 0, outputs);
    assert.match(output, /The "button" shortcode needs a link: .*a\.md:4/);
  }
});
