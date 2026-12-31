import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const { binary } = await getHugo();

test('a documentation has one page tree, also for the neighbors of each page', t => {
  const site = mkdtempSync(path.join(os.tmpdir(), 'loveit-docs-'));
  t.after(() => rmSync(site, { recursive: true, force: true }));
  const write = (file, front = '') => {
    mkdirSync(path.dirname(path.join(site, 'content', file)), { recursive: true });
    writeFileSync(path.join(site, 'content', file), `---\ntitle: ${path.basename(file, '.md') === '_index' ? path.basename(path.dirname(file)) : path.basename(file, '.md')}\n${front}---\nText.\n`);
  };
  writeFileSync(path.join(site, 'hugo.json'), JSON.stringify({ baseURL: 'https://example.org/', theme: path.basename(root), themesDir: path.dirname(root) }));
  write('docs/_index.md');
  // Hugo escapes "+" in the links of the tree.
  write('docs/c++/_index.md', 'weight: 1\n');
  write('docs/c++/one.md', 'weight: 1\nlinkTitle: First & <one>\n');
  write('docs/c++/excluded.md', 'weight: 2\nsidebar:\n  exclude: true\n');
  write('docs/c++/plain/two.md', 'weight: 3\n');
  write('docs/group/_index.md', 'weight: 2\nsidebar:\n  open: true\nbuild:\n  render: never\n');
  write('docs/group/three.md', 'next: false\n');
  write('docs/other.md', 'weight: 3\ntype: page\n');
  write('docs/last.md', 'weight: 4\nprev: /docs/c++\nnext: /docs/group\nsidebar: false\n');
  write('docs/empty/_index.md', 'weight: 5\nlistStyle: none\n');
  write('docs/empty/hidden.md', 'sidebar:\n  exclude: true\n');
  write('projects/_index.md');
  write('projects/lone.md', 'type: docs\n');
  write('projects/app/_index.md', 'cascade:\n  type: docs\nsidebar:\n  open: true\n');
  write('projects/app/start.md', 'weight: 1\n');
  write('projects/app/opened/_index.md', 'weight: 2\n');
  write('projects/app/opened/below/_index.md');
  write('projects/app/opened/below/four.md');
  write('projects/app/closed/_index.md', 'weight: 3\nsidebar:\n  open: false\n');
  write('projects/app/closed/five.md');
  mkdirSync(path.join(site, 'content/projects/app/untitled'));
  writeFileSync(path.join(site, 'content/projects/app/untitled/_index.md'), '');
  const result = spawnSync(binary, ['--environment', 'production', '--noBuildLock', '--panicOnWarning'], { cwd: site, env: toolEnv, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stdout + result.stderr);

  const read = file => {
    const html = readFileSync(path.join(site, 'public', file, 'index.html'), 'utf8');
    const nav = html.match(/<nav class="toc docs-nav".*?<\/nav>/s)?.[0] ?? '';
    const link = (tag, rel) => html.match(new RegExp(`<${tag} [^>]*rel="${rel}"[^>]*>`))?.[0].match(/href="(?:https:\/\/example\.org)?([^"]*)"/)[1].replaceAll('&#43;', '+');
    // The links in the head and in the page are the same.
    for (const rel of ['prev', 'next']) assert.equal(link('a', rel), link('link', rel), `${file} ${rel}`);
    return {
      html,
      tree: [...nav.matchAll(/<(?:a|summary)[^>]*>([^<]+)<\/(?:a|summary)>/g)].map(match => match[1]),
      current: [...nav.matchAll(/aria-current="page"[^>]*>([^<]+)</g)].map(match => match[1]),
      // The names of the sections that are open.
      open: [...nav.matchAll(/<details([^>]*)><summary(?: aria-label="([^"]*)")?>([^<]*)/g)].filter(match => match[1].includes('open')).map(match => (match[2] ?? match[3]).replaceAll('&#43;', '+')),
      neighbors: [link('a', 'prev'), link('a', 'next')],
      breadcrumb: [...(html.match(/<nav class="docs-breadcrumb".*?<\/nav>/s)?.[0] ?? '').matchAll(/<(?:a|span)[^>]*>([^<]*)/g)].map(match => match[1].replaceAll('&#43;', '+')),
      listed: [...html.matchAll(/class="simple-item-link">([^<]*)/g)].map(match => match[1].replaceAll('&#43;', '+')),
    };
  };

  const docs = read('docs');
  assert.deepEqual(docs.tree, ['docs', 'c++', 'First &amp; &lt;one&gt;', 'two', 'group', 'three', 'last', 'empty']);
  assert.deepEqual(docs.current, ['docs']);
  assert.deepEqual(docs.open, ['group']);
  assert.deepEqual(docs.breadcrumb, []);
  assert.deepEqual(docs.listed, ['c++', 'last', 'empty']);
  assert.deepEqual(docs.neighbors, [undefined, '/docs/c++/']);

  const one = read('docs/c++/one');
  assert.deepEqual(one.current, ['First &amp; &lt;one&gt;']);
  assert.deepEqual(one.open, ['c++', 'group']);
  assert.deepEqual(one.breadcrumb, ['docs', 'c++']);
  assert.deepEqual(one.neighbors, ['/docs/c++/', '/docs/c++/plain/two/']);
  // Its file has no date.
  assert.doesNotMatch(one.html, /0001-01-01|post-info-mod/);

  // Across the sections, without the excluded page and the section without a URL.
  assert.deepEqual(read('docs/c++/plain/two').neighbors, ['/docs/c++/one/', '/docs/group/three/']);
  assert.deepEqual(read('docs/c++/excluded').neighbors, [undefined, undefined]);
  const three = read('docs/group/three');
  assert.deepEqual(three.neighbors, ['/docs/c++/plain/two/', undefined]);
  assert.deepEqual(three.breadcrumb, ['docs', 'group']);
  assert.deepEqual(read('docs/last').neighbors, ['/docs/c++/', undefined]);

  // Another documentation has its own tree, and a page outside of any has none.
  const start = read('projects/app/start');
  assert.deepEqual(start.tree, ['app', 'start', 'opened', 'below', 'four', 'closed', 'five', 'untitled']);
  assert.deepEqual(read('projects/app').listed, ['start', 'opened', 'closed', 'untitled']);
  assert.deepEqual(start.open, ['opened']);
  assert.deepEqual(read('projects/lone').tree, []);
});
