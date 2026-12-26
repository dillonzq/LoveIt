import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const { binary } = await getHugo();

const entries = [
  { identifier: 'more', name: 'More', url: '#' },
  { parent: 'more', name: 'Friends', url: '/friends/' },
  { identifier: 'spin', parent: 'more', name: 'Spin', url: '/spin/' },
  { identifier: 'deep', parent: 'spin', name: 'Deep', url: '/deep/', pre: "<i class='fas fa-spinner fa-spin'></i>" },
  { parent: 'deep', name: 'Deeper', url: '/deeper/' },
  { identifier: 'docs', name: 'Docs', pageRef: '/docs' },
  { identifier: 'guides', parent: 'docs', name: 'Guides' },
  { parent: 'guides', name: 'Install', pageRef: '/docs/install' },
];

test('submenus: links, current entries, icons and the depth warning', t => {
  const site = mkdtempSync(path.join(os.tmpdir(), 'loveit-menu-'));
  t.after(() => rmSync(site, { recursive: true, force: true }));
  for (const file of ['docs/_index', 'docs/install', 'friends', 'friends.zh-cn']) {
    mkdirSync(path.dirname(path.join(site, 'content', file)), { recursive: true });
    writeFileSync(path.join(site, 'content', `${file}.md`), `---\ntitle: ${file}\n---\n`);
  }
  writeFileSync(path.join(site, 'hugo.json'), JSON.stringify({
    baseURL: 'https://example.org/blog/', theme: path.basename(root), themesDir: path.dirname(root),
    menus: { main: entries.map((entry, index) => ({ weight: index + 1, ...entry })) },
    // Its URLs have the base path before the language.
    languages: { en: { weight: 1 }, 'zh-cn': { weight: 2, menus: { main: ['/', '/friends/', 'friends/', '/zh-cn/friends/', 'https://example.com/a'].map((url, index) => ({ weight: index + 1, name: `n${index}`, url })) } } },
    params: { home: { profile: { enable: true, avatarURL: '/avatar.png' } } },
  }));
  const { status, stdout, stderr } = spawnSync(binary, ['--source', site, '--environment', 'production', '--noBuildLock'], { cwd: site, env: toolEnv, encoding: 'utf8' });
  assert.equal(status, 0, stderr);
  assert.match(`${stdout}${stderr}`, /entries under "Deep" \(en\) are not shown/);

  const read = page => readFileSync(path.join(site, 'public', page, 'index.html'), 'utf8');
  const header = (html, name) => html.match(new RegExp(`<header class="${name}".*?</header>`, 's'))[0];
  const active = html => [...html.matchAll(/<(?:a|span|summary) class="[^"]* active"[^>]*>\s*([^<]*?)\s*</g)].map(match => match[1]);
  const home = read('');
  // A parent without a link is not a link to the home page.
  assert.deepEqual(active(home), []);
  assert.doesNotMatch(header(home, 'desktop'), /href="[^"]*#"/);
  assert.doesNotMatch(home, /Deeper/);
  assert.match(home, /<div class="home-avatar"><a href="\/blog\/friends\/" title="Friends"/);
  assert.match(home, /fontawesome-free\/css\/all\.min\.css/);
  assert.match(header(home, 'desktop'), /<a class="menu-link" href="\/blog\/docs\/" title="docs\/_index">\s*Docs\s*<\/a><details><summary class="link-like" aria-label="Docs"><\/summary>/);

  assert.deepEqual(active(header(read('friends'), 'desktop')), ['More', 'Friends']);
  const install = read('docs/install');
  assert.deepEqual(active(header(install, 'desktop')), ['Docs', 'Guides', 'Install']);
  // Only the mobile menu starts with the entries around the page unfolded.
  assert.doesNotMatch(header(install, 'desktop'), /<details open/);
  assert.equal(header(install, 'mobile').match(/<details open/g).length, 1);

  const chinese = header(read('zh-cn/friends'), 'desktop');
  assert.deepEqual([...chinese.matchAll(/<a class="menu-item[^>]* href="([^"]*)"/g)].map(match => match[1]),
    ['/blog/zh-cn/', '/blog/zh-cn/friends/', '/blog/zh-cn/friends/', '/blog/zh-cn/friends/', 'https://example.com/a']);
  assert.deepEqual(active(chinese), ['n1', 'n2', 'n3']);
});
