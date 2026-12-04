import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

// A 600×400 JPEG: a Markdown image, the image shortcode and the featured image of one post.
const photo = path.join(root, 'tests/fixtures/content/posts/image-processing/featured-image.jpg');
const attribute = (tag, name) => tag?.match(new RegExp(`\\s${name}=(?:"([^"]*)"|([^\\s>]*))`))?.slice(1).find(value => value !== undefined);
const widthsOf = tag => (attribute(tag, 'srcset') ?? '').split(', ').filter(Boolean).map(candidate => candidate.split(' ')[1]);

function build(site, config) {
  const post = path.join(site, 'content/posts/photo');
  mkdirSync(post, { recursive: true });
  copyFileSync(photo, path.join(post, 'photo.jpg'));
  copyFileSync(photo, path.join(post, 'featured-image.jpg'));
  writeFileSync(path.join(post, 'index.md'), [
    '---', 'title: Photo', 'date: 2025-01-01', 'featuredImage: featured-image.jpg', '---', '',
    '![Markdown](photo.jpg)', '',
    '{{< image src="photo.jpg" alt="Shortcode" linked=false >}}', '',
  ].join('\n'));
  writeFileSync(path.join(site, 'hugo.toml'), [
    'baseURL = "https://example.org/"',
    `theme = ${JSON.stringify(path.basename(root))}`,
    `themesDir = ${JSON.stringify(path.dirname(root))}`,
    'disableKinds = ["taxonomy", "term", "rss", "sitemap"]',
    config,
  ].join('\n'));
}

// The sizes of the content column, the default of plugin/img.html.
const contentSizes = '(max-width: 680px) 100vw, (max-width: 960px) 80vw, (max-width: 1280px) 52vw, (max-width: 1440px) 56vw, (max-width: 1688px) 64vw, 1080px';

const variants = {
  // The theme default: one copy, at the width of the image because 800 is not below it.
  default: { config: '', widths: ['600w'] },
  // Copies below the image width, then the original.
  list: { config: '[params.image]\nwidths = [200, 400]\nsizes = "(max-width: 600px) 100vw, 600px"', widths: ['200w', '400w', '600w'], sizes: '(max-width: 600px) 100vw, 600px' },
  // Widths at or above the image width become one copy at its own width.
  wide: { config: '[params.image]\nwidths = [300, 1024, 1440]', widths: ['300w', '600w'] },
  // Fractional widths are rounded to whole pixels; values that are not positive numbers are left out.
  rounded: { config: '[params.image]\nwidths = [199.6, 400.4, 0, -5, "x"]', widths: ['200w', '400w', '600w'] },
  // A single number is a list of one.
  single: { config: '[params.image]\nwidths = 300', widths: ['300w', '600w'] },
  // An empty list turns the copies off; the size stays.
  off: { config: '[params.image]\nwidths = []', widths: [] },
};

test('params.image sets the widths and sizes of content images', async () => {
  const { binary } = await getHugo();
  const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-image-widths-'));
  try {
    for (const [variant, { config, widths, sizes }] of Object.entries(variants)) {
      const site = path.join(temporary, variant);
      build(site, config);
      const result = spawnSync(binary, ['--source', site, '--quiet'], { env: toolEnv, encoding: 'utf8' });
      assert.equal(result.status, 0, `${variant}: ${result.stderr}`);
      const html = readFileSync(path.join(site, 'public/posts/photo/index.html'), 'utf8');
      const tags = {
        markdown: html.match(/<img[^>]*alt="?Markdown"?[^>]*>/)?.[0],
        shortcode: html.match(/<img[^>]*alt="?Shortcode"?[^>]*>/)?.[0],
        featured: html.match(/<figure class="?featured-image"?>.*?(<img[^>]*>)/s)?.[1],
      };
      for (const [name, tag] of Object.entries(tags)) {
        assert.ok(tag, `${variant}: no ${name} image`);
        assert.deepEqual(widthsOf(tag), widths, `${variant}: srcset of the ${name} image`);
        assert.equal(attribute(tag, 'width'), '600', `${variant}: width of the ${name} image`);
        if (widths.length) {
          assert.equal(attribute(tag, 'sizes'), sizes ?? contentSizes, `${variant}: sizes of the ${name} image`);
        } else {
          assert.equal(attribute(tag, 'sizes'), undefined, `${variant}: sizes of the ${name} image`);
        }
      }
    }
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
});
