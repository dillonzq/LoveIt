import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const image = path.join(root, 'exampleSite/assets/images/lighthouse-small.jpg');

const posts = {
  // Inline Markdown, so the photographer and the source can be linked.
  credit: 'featuredImage: photo.jpg\nfeaturedImageCaption: "Photo by [Jane](https://example.com/jane) on *Pexels*"',
  // Without a caption, the figure has only the image.
  plain: 'featuredImage: photo.jpg',
  // A caption without a featured image shows nothing.
  orphan: 'featuredImageCaption: "Not shown"',
};

const figure = html => html.match(/<figure class="?featured-image"?>(.*?)<\/figure>/s)?.[1];
const caption = html => figure(html)?.match(/<figcaption class="?featured-image-caption"?>(.*?)<\/figcaption>/s)?.[1];

test('featured image caption', async () => {
  const { binary } = await getHugo();
  const site = mkdtempSync(path.join(os.tmpdir(), 'loveit-caption-'));
  try {
    for (const [name, front] of Object.entries(posts)) {
      const directory = path.join(site, 'content/posts', name);
      mkdirSync(directory, { recursive: true });
      copyFileSync(image, path.join(directory, 'photo.jpg'));
      writeFileSync(path.join(directory, 'index.md'), `---\ntitle: ${name}\ndate: 2025-01-01\n${front}\n---\n\nText.\n`);
    }
    writeFileSync(path.join(site, 'hugo.toml'), [
      'baseURL = "https://example.org/"',
      `theme = ${JSON.stringify(path.basename(root))}`,
      `themesDir = ${JSON.stringify(path.dirname(root))}`,
      // A site-wide value is not a caption of every image.
      '[params.page]',
      'featuredImageCaption = "Site default"',
    ].join('\n'));
    const result = spawnSync(binary, ['--source', site, '--environment', 'production', '--noBuildLock', '--panicOnWarning'], { cwd: site, env: toolEnv, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    const page = name => readFileSync(path.join(site, 'public/posts', name, 'index.html'), 'utf8');

    const credit = caption(page('credit'));
    assert.match(credit, /^Photo by <a href="?https:\/\/example\.com\/jane"?[^>]*>Jane<\/a> on <em>Pexels<\/em>$/);
    assert.doesNotMatch(credit, /<p>/);
    assert.match(figure(page('credit')), /<img /);

    assert.match(figure(page('plain')), /<img /);
    assert.equal(caption(page('plain')), undefined);

    assert.equal(figure(page('orphan')), undefined);
    assert.doesNotMatch(page('orphan'), /Not shown|Site default/);
  } finally {
    rmSync(site, { recursive: true, force: true });
  }
});
