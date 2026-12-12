import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const attribute = (tag, name) => tag?.match(new RegExp(`\\s${name}=(?:"([^"]*)"|([^\\s>]*))`))?.slice(1).find(value => value !== undefined);
const widthsOf = tag => (attribute(tag, 'srcset') ?? '').split(', ').filter(Boolean).map(candidate => candidate.split(' ')[1]);
const profile = html => html.match(/<div class="?home-profile"?>(.*?)<\/div>\s*(?:<div class="?summary|<\/div>|<article)/s)?.[1] ?? html;
const avatar = html => profile(html).match(/<div class="?home-avatar"?>.*?(<img[^>]*>)/s)?.[1];

// WebP copies need the extended edition of Hugo before 0.153.0; without them, img.html keeps the original.
const encodesWebP = version => {
  const [major, minor] = version.match(/v(\d+)\.(\d+)\./).slice(1).map(Number);
  return version.includes('+extended') || major > 0 || minor >= 153;
};

const variants = {
  // The avatar is 6rem wide above the posts: copies for 1x, 2x and 3x screens.
  posts: { config: '', sizes: '6rem', widths: ['96w', '192w', '288w'] },
  // Without the posts it is 8rem wide.
  profile: { config: '[params.home.posts]\nenable = false', sizes: '8rem', widths: ['128w', '256w', '384w'] },
};

function build(site, config) {
  mkdirSync(path.join(site, 'content/posts'), { recursive: true });
  writeFileSync(path.join(site, 'content/posts/post.md'), '---\ntitle: Post\ndate: 2025-01-01\n---\n\nText.\n');
  mkdirSync(path.join(site, 'assets/images'), { recursive: true });
  copyFileSync(path.join(root, 'exampleSite/assets/images/avatar.png'), path.join(site, 'assets/images/avatar.png'));
  writeFileSync(path.join(site, 'hugo.toml'), [
    'baseURL = "https://example.org/"',
    'title = "Site Title"',
    `theme = ${JSON.stringify(path.basename(root))}`,
    `themesDir = ${JSON.stringify(path.dirname(root))}`,
    'disableKinds = ["taxonomy", "term", "rss", "sitemap"]',
    '[params.home.profile]',
    'enable = true',
    'avatarURL = "/images/avatar.png"',
    'title = "Jane <em>Doe</em> &amp; Co"',
    'disclaimer = "Opinions are <a href=\\"/about/\\">my own</a>."',
    config,
  ].join('\n'));
}

test('home profile: disclaimer paragraph, avatar alt text and widths', async () => {
  const { binary, version } = await getHugo();
  const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-home-profile-'));
  try {
    for (const [variant, { config, sizes, widths }] of Object.entries(variants)) {
      const site = path.join(temporary, variant);
      build(site, config);
      const result = spawnSync(binary, ['--source', site, '--quiet'], { env: toolEnv, encoding: 'utf8' });
      assert.equal(result.status, 0, `${variant}: ${result.stderr}`);
      const html = readFileSync(path.join(site, 'public/index.html'), 'utf8');

      // The disclaimer is no heading: the post titles below are h2, an h3 before them skipped a level.
      assert.match(html, /<p class="?home-disclaimer"?>Opinions are <a href="?\/about\/"?>my own<\/a>\.<\/p>/, `${variant}: disclaimer`);
      assert.doesNotMatch(html, /<h\d class="?home-disclaimer/, `${variant}: disclaimer heading`);

      const tag = avatar(html);
      assert.ok(tag, `${variant}: no avatar`);
      // The profile title as plain text, not the file name.
      assert.equal(attribute(tag, 'alt'), 'Jane Doe &amp; Co', `${variant}: alt`);
      if (encodesWebP(version)) {
        assert.deepEqual(widthsOf(tag), widths, `${variant}: srcset`);
        assert.equal(attribute(tag, 'sizes'), sizes, `${variant}: sizes`);
      }
    }
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
});

test('home profile: the avatar falls back to the site title as alt text', async () => {
  const { binary } = await getHugo();
  const site = mkdtempSync(path.join(os.tmpdir(), 'loveit-home-profile-alt-'));
  try {
    build(site, '');
    const config = path.join(site, 'hugo.toml');
    writeFileSync(config, readFileSync(config, 'utf8').replace(/^title = "Jane.*$/m, ''));
    const result = spawnSync(binary, ['--source', site, '--quiet'], { env: toolEnv, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    const tag = avatar(readFileSync(path.join(site, 'public/index.html'), 'utf8'));
    assert.equal(attribute(tag, 'alt'), 'Site Title');
  } finally {
    rmSync(site, { recursive: true, force: true });
  }
});
