import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const image = path.join(root, 'exampleSite/assets/images/lighthouse-small.jpg');

const summaries = html => [...html.matchAll(/<article class="?single summary"?.*?<\/article>/gs)].map(([article]) => article);
const img = article => article.match(/<div class="?featured-image-preview"?>.*?(<img [^>]*>)/s)?.[1];

test('home page summaries', async () => {
  const { binary } = await getHugo();
  const site = mkdtempSync(path.join(os.tmpdir(), 'loveit-summary-'));
  try {
    // Four posts, two per page, newest first. The first one has no featured image;
    // the second one has it as the "featured-image" page resource.
    const posts = {
      first: '',
      second: 'resources:\n  - name: featured-image\n    src: photo.jpg',
      third: 'featuredImage: photo.jpg',
      fourth: 'featuredImage: photo.jpg',
    };
    for (const [day, [name, front]] of Object.entries(posts).entries()) {
      const directory = path.join(site, 'content/posts', name);
      mkdirSync(directory, { recursive: true });
      copyFileSync(image, path.join(directory, 'photo.jpg'));
      writeFileSync(path.join(directory, 'index.md'), `---\ntitle: Post ${name}\ndate: 2025-01-0${9 - day}\n${front}\n---\n\nText.\n`);
    }
    writeFileSync(path.join(site, 'hugo.toml'), [
      'baseURL = "https://example.org/"',
      `theme = ${JSON.stringify(path.basename(root))}`,
      `themesDir = ${JSON.stringify(path.dirname(root))}`,
      '[params.home.profile]',
      'title = "Profile"',
      '[params.home.posts]',
      'paginate = 2',
    ].join('\n'));
    const result = spawnSync(binary, ['--source', site, '--environment', 'production', '--noBuildLock', '--panicOnWarning'], { cwd: site, env: toolEnv, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);

    const home = readFileSync(path.join(site, 'public/index.html'), 'utf8');
    assert.equal(home.match(/<h1[ >]/g).length, 1, 'only the profile title is an h1');
    const [first, second] = summaries(home);
    assert.match(first, /<h2 class="?single-title"?[^>]*>\s*<a href="?\/posts\/first\/"?>Post first<\/a>\s*<\/h2>/);
    assert.equal(img(first), undefined);
    // The first featured image of the page, not the first post, loads eagerly.
    assert.match(img(second), /alt="?Post second"?/);
    assert.match(img(second), /loading="?eager"? fetchpriority="?high"?/);

    // The first featured image of every page is the top of its first screen; later ones stay lazy.
    const [third, fourth] = summaries(readFileSync(path.join(site, 'public/page/2/index.html'), 'utf8'));
    assert.match(img(third), /alt="?Post third"?/);
    assert.match(img(third), /loading="?eager"? fetchpriority="?high"?/);
    assert.match(img(fourth), /alt="?Post fourth"?/);
    assert.match(img(fourth), /loading="?lazy"?/);
    assert.doesNotMatch(img(fourth), /fetchpriority/);
  } finally {
    rmSync(site, { recursive: true, force: true });
  }
});
