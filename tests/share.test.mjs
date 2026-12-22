import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const image = path.join(root, 'exampleSite/assets/images/lighthouse-small.jpg');

// Each post: its front matter, the files of its bundle, and the featured image URL that share buttons and feeds get.
const posts = {
  // A file under assets/ is published under the base URL.
  assets: { front: 'featuredImage: /images/cover.jpg', image: 'https://example.org/blog/images/cover.jpg' },
  // The query and fragment of a path are kept.
  versioned: { front: 'featuredImage: "images/cover.jpg?v=2#detail"', image: 'https://example.org/blog/images/cover.jpg?v=2#detail' },
  // A page resource is published next to the page.
  bundle: { front: 'featuredImage: photo.jpg', files: ['photo.jpg'], image: 'https://example.org/blog/posts/bundle/photo.jpg' },
  // The resource named "featured-image", which the page shows, wins over the parameter.
  named: {
    front: 'featuredImage: /images/cover.jpg\nresources:\n  - name: featured-image\n    src: banner.jpg', files: ['banner.jpg'],
    image: 'https://example.org/blog/posts/named/banner.jpg',
  },
  // A static/ path points at the file Hugo publishes under baseURL, with or without a leading slash,
  // unless it already starts with the path of baseURL.
  static: { front: 'featuredImage: images/static.jpg', image: 'https://example.org/blog/images/static.jpg' },
  rooted: { front: 'featuredImage: /images/static.jpg', image: 'https://example.org/blog/images/static.jpg' },
  query: { front: 'featuredImage: "/images/static.jpg?v=2#top"', image: 'https://example.org/blog/images/static.jpg?v=2#top' },
  prefixed: { front: 'featuredImage: /blog/images/static.jpg', image: 'https://example.org/blog/images/static.jpg' },
  // A URL is kept, and a scheme-relative one gets the scheme of baseURL.
  remote: { front: 'featuredImage: https://cdn.example.com/cover.jpg', image: 'https://cdn.example.com/cover.jpg' },
  relative: { front: 'featuredImage: //cdn.example.com/cover.jpg', image: 'https://cdn.example.com/cover.jpg' },
  none: { front: 'featuredImage: "  "', image: undefined },
  // Without featuredImage in the front matter, the one of params.page is used.
  inherited: { front: '', image: undefined },
};

function build(binary, site, { base, prefix = new URL(base).pathname, config = [], page = [], social = [], json }) {
  mkdirSync(path.join(site, 'assets/images'), { recursive: true });
  copyFileSync(image, path.join(site, 'assets/images/cover.jpg'));
  mkdirSync(path.join(site, 'static/images'), { recursive: true });
  copyFileSync(image, path.join(site, 'static/images/static.jpg'));
  for (const [name, post] of Object.entries(posts)) {
    const directory = path.join(site, 'content/posts', name);
    mkdirSync(directory, { recursive: true });
    for (const file of post.files ?? []) copyFileSync(image, path.join(directory, file));
    const front = post.front.replaceAll('/blog/', prefix);
    writeFileSync(path.join(directory, 'index.md'), `---\ntitle: ${name}\ndate: 2025-01-01\n${front}\n---\n\nText.\n`);
  }
  writeFileSync(path.join(site, 'hugo.toml'), [
    `baseURL = ${JSON.stringify(base)}`,
    `theme = ${JSON.stringify(path.basename(root))}`,
    `themesDir = ${JSON.stringify(path.dirname(root))}`,
    ...config,
    // The feeds list every post.
    '[params.home]',
    'rss = 50',
    '[params.section]',
    'rss = 50',
    '[params.page]',
    ...page,
    'share = ["X", "Pinterest", "VK", "Buffer", "Weibo", "Douban"]',
    '[params.social]',
    ...social,
  ].join('\n'));
  const configs = ['hugo.toml'];
  if (json) {
    writeFileSync(path.join(site, 'extra.json'), JSON.stringify(json));
    configs.push('extra.json');
  }
  return spawnSync(binary, ['--source', site, '--config', configs.join(','), '--environment', 'production', '--noBuildLock'], { cwd: site, env: toolEnv, encoding: 'utf8' });
}

// The share page of each service.
const services = [...readFileSync(path.join(root, 'assets/data/share.yml'), 'utf8').matchAll(/^- Key: (\S+)$[\s\S]*?^ {2}Url: "?([^"?\s]+)/gm)];

// The query parameters of each share link, by service.
function buttons(html) {
  const result = {};
  for (const [, link] of (html.match(/<div class="post-info-share">[\s\S]*?<\/div>/)?.[0] ?? '').matchAll(/<a href="([^"]*)"/g)) {
    const href = link.replaceAll('&amp;', '&');
    const [, key] = services.find(([, , url]) => href.split('?')[0] === url);
    result[key] = Object.fromEntries(new URL(href).searchParams);
  }
  return result;
}

// The featured image of each item of an RSS feed, by title.
function feedImages(xml) {
  return Object.fromEntries([...xml.matchAll(/<item>\s*<title>([^<]*)<\/title>[\s\S]*?<\/item>/g)].map(([item, title]) => [
    title, item.match(/<div class="featured-image">\s*<img src="([^"]*)"/)?.[1],
  ]));
}

test('share buttons, feeds and Twitter Cards use absolute featured image URLs and the social account IDs', async () => {
  const { binary } = await getHugo();
  const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-share-'));
  try {
    for (const { name, via, uid, images = {}, base = 'https://example.org/blog/', ...options } of [
      { name: 'ids', social: ['X = "loveit_x"', 'Weibo = 1234567'], via: 'loveit_x', uid: '1234567' },
      { name: 'maps', social: ['X = { id = "@loveit_map", weight = 1 }', 'Weibo = { id = "7654321" }'], via: '@loveit_map', uid: '7654321' },
      // The old Twitter key still names the X account, also when X is only switched on.
      { name: 'twitter', social: ['X = true', 'Twitter = "loveit_old"'], via: 'loveit_old' },
      { name: 'empty', social: ['X = { url = "https://x.com/someone" }'] },
      // A JSON configuration gives numbers as floats, whose digits are kept.
      { name: 'json', json: { params: { social: { X: 'loveit_x', Weibo: { id: 1234567890 } } } }, via: 'loveit_x', uid: '1234567890' },
      // The URLs do not depend on how canonifyURLs or relativeURLs rewrite the links of the page.
      {
        name: 'canonify', config: ['canonifyURLs = true'], page: ['featuredImage = "/images/static.jpg"'], social: ['X = "loveit_x"'], via: 'loveit_x',
        images: { inherited: 'https://example.org/blog/images/static.jpg' },
      },
      { name: 'relative', config: ['relativeURLs = true'], social: ['X = "loveit_x"'], via: 'loveit_x' },
      // A percent-encoded path of baseURL is recognized at the start of a path.
      { name: 'encoded', base: 'https://example.org/my%20blog/', social: ['X = "loveit_x"'], via: 'loveit_x' },
      // An escaped "/" stays escaped, as in the permalinks of the site.
      { name: 'slashed', base: 'https://example.org/cache%2Fphotos/', social: ['X = "loveit_x"'], via: 'loveit_x' },
      // The path of baseURL is recognized whatever the case of its escapes.
      { name: 'escapes', base: 'https://example.org/caf%C3%A9/', prefix: '/caf%c3%a9/', social: ['X = "loveit_x"'], via: 'loveit_x' },
    ]) {
      const site = path.join(temporary, name);
      const result = build(binary, site, { base, ...options });
      assert.equal(result.status, 0, result.stderr);
      const feeds = ['index.xml', 'posts/index.xml'].map(feed => feedImages(readFileSync(path.join(site, 'public', feed), 'utf8')));
      for (const [post, posted] of Object.entries(posts)) {
        const image = (post in images ? images[post] : posted.image)?.replace('https://example.org/blog/', base);
        const where = `${name}: ${post}`;
        // A local image is published where its URL points.
        if (image?.startsWith('https://example.org/')) {
          assert.ok(image.startsWith(base), where);
          const file = new URL(image).pathname.slice(new URL(base).pathname.length);
          assert.ok(existsSync(path.join(site, 'public', decodeURIComponent(file))), where);
        }
        const html = readFileSync(path.join(site, 'public/posts', post, 'index.html'), 'utf8');
        const share = buttons(html);
        assert.equal(share.pinterest.media, image, where);
        assert.equal(share.vk.image, image, where);
        assert.equal(share.buffer.picture, image, where);
        assert.equal(share.weibo.pic, image, where);
        assert.equal(share.douban.image, image, where);
        assert.equal(share.x.via, via, where);
        assert.equal(share.buffer.via, via, where);
        assert.equal(share.weibo.ralateUid, uid, where);
        for (const feed of feeds) {
          assert.ok(post in feed, `${where} (feed)`);
          assert.equal(feed[post], image, `${where} (feed)`);
        }
        const handle = html.match(/<meta name="?twitter:site"? content="?([^"\s>]*)/)?.[1];
        assert.equal(handle, via && (via.startsWith('@') ? via : `@${via}`), `${where} (twitter:site)`);
      }
    }
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
});

test('params.page.share chooses the share buttons and their order', async () => {
  const { binary } = await getHugo();
  const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-share-list-'));
  const pages = {
    inherited: ['', ['weibo', 'x', 'email']],
    list: ['share: [Email, HackerNews]', ['email', 'hackernews']],
    empty: ['share: []', []],
    on: ['share: true', ['weibo', 'x', 'email']],
    off: ['share: false', []],
    // The deprecated switches change the list of the site.
    enabled: ['share: { enable: true }', ['weibo', 'x', 'email']],
    disabled: ['share: { enable: false }', []],
    switches: ['share: { X: false, Reddit: true, Weibo: true }', ['weibo', 'email', 'reddit']],
  };
  try {
    mkdirSync(path.join(temporary, 'content/posts'), { recursive: true });
    for (const [name, [front]] of Object.entries(pages)) {
      writeFileSync(path.join(temporary, 'content/posts', `${name}.md`), `---\ntitle: C++ ${name}\n${front}\n---\n\nText.\n`);
    }
    const deprecated = output => [...output.matchAll(/'loveit-deprecated-([a-z-]+)'/g)].map(([, id]) => id).sort();
    const run = share => {
      writeFileSync(path.join(temporary, 'hugo.toml'), [
        'baseURL = "https://example.org/"',
        `theme = ${JSON.stringify(path.basename(root))}`,
        `themesDir = ${JSON.stringify(path.dirname(root))}`,
        '[params.page]',
        share,
      ].join('\n'));
      const result = spawnSync(binary, ['--source', temporary, '--environment', 'production', '--noBuildLock'], { cwd: temporary, env: toolEnv, encoding: 'utf8' });
      assert.equal(result.status, 0, result.stderr);
      return `${result.stdout}\n${result.stderr}`;
    };
    const output = run('share = ["Weibo", "twitter", "Email", "X"]');
    assert.deepEqual(deprecated(output), ['front-matter-share'], output);
    assert.doesNotMatch(output, /is not a share button/);
    for (const [name, [, expected]] of Object.entries(pages)) {
      const html = readFileSync(path.join(temporary, 'public/posts', name, 'index.html'), 'utf8');
      assert.deepEqual(Object.keys(buttons(html)), expected, name);
      // Mail apps show a "+" as it is: spaces are "%20".
      if (expected.includes('email')) assert.ok(html.includes(`"mailto:?body=C%2B%2B%20${name}%0Ahttps%3A%2F%2Fexample.org%2Fposts%2F${name}%2F&amp;subject=C%2B%2B%20${name}"`), name);
    }
    assert.match(run('share = ["Wiebo", "X"]'), /"Wiebo" in params\.page\.share/);

    // On a site that sets no buttons, the switches keep the default order.
    assert.deepEqual(deprecated(run('')), ['front-matter-share']);
    const shown = name => Object.keys(buttons(readFileSync(path.join(temporary, 'public/posts', name, 'index.html'), 'utf8')));
    assert.deepEqual(shown('switches'), ['threads', 'facebook', 'hackernews', 'reddit', 'line', 'weibo', 'diaspora', 'telegram']);

    // Without buttons on the site, the switches of a page add to none.
    run('share = false');
    assert.deepEqual(['enabled', 'switches', 'inherited', 'on'].map(shown), [[], ['reddit', 'weibo'], [], []]);

    // The deprecated table warns, and keeps the default order and the default switches it does not set.
    assert.deepEqual(deprecated(run('[params.page.share]\nReddit = true\nX = false')), ['front-matter-share', 'params-page-share']);
    assert.deepEqual(shown('inherited'), ['threads', 'facebook', 'hackernews', 'reddit', 'line', 'weibo', 'diaspora', 'telegram']);
    assert.deepEqual(deprecated(run('[params.page.share]\nenable = false')), ['front-matter-share', 'params-page-share']);
    assert.deepEqual(shown('on'), []);
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
});
