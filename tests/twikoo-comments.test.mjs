import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const pages = {
  // A Twikoo server (Vercel, Netlify, a self-hosted server, ...) has an http(s) URL.
  server: { envId: 'https://twikoo.example.com/' },
  // Anything else is the ID of a Tencent CloudBase environment.
  cloudbase: { envId: 'twikoo-1a2b3c', region: 'ap-guangzhou' },
  // The page sets a language of its own.
  korean: { envId: 'https://twikoo.example.com/', lang: 'ko' },
  // Enabled without a server: warns and renders no comments.
  missing: { envId: '  ' },
};

const escape = text => text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

// Each case builds a site and says where the client (a pattern of its URL) and its translations come from.
const cdnBase = 'https://cdn.jsdelivr.net/npm/twikoo@2.0.22/dist';
const cases = {
  local: { fingerprint: '', cdn: '', src: file => escape(`/blog/lib/twikoo/${file}`), localeBaseUrl: () => '/blog/lib/twikoo' },
  // A fingerprinted client keeps the translations at their own paths, which Twikoo builds from the base.
  fingerprinted: {
    fingerprint: 'sha384', cdn: '', localeBaseUrl: () => '/blog/lib/twikoo',
    src: file => `${escape(`/blog/lib/twikoo/${file.replace(/\.js$/, '')}`)}\\.[0-9a-f]{64,}\\.js`, integrity: true,
  },
  jsdelivr: { fingerprint: 'sha384', cdn: 'jsdelivr.yml', src: file => escape(`${cdnBase}/${file}`), localeBaseUrl: () => cdnBase },
  // The translations are next to the script, whatever its query or fragment, and keep its escapes and empty segments.
  // Twikoo drops the trailing slashes of the base, so an empty last segment is followed by "/.".
  custom: {
    fingerprint: '', cdn: 'custom.yml',
    data: 'prefix:\n  libFiles: ""\nlibFiles:\n  twikooJS: https://cdn.example/a//v2//twikoo.min.js?cache=release/v2\n  twikooAllJS: //cdn.example/v%231/twikoo.all.min.js#v2/x\n',
    src: file => escape(file === 'twikoo.min.js' ? 'https://cdn.example/a//v2//twikoo.min.js?cache=release/v2' : '//cdn.example/v%231/twikoo.all.min.js#v2/x'),
    localeBaseUrl: file => (file === 'twikoo.min.js' ? 'https://cdn.example/a//v2//.' : '//cdn.example/v%231'),
  },
  // A script tag: the base comes from its src, a URL or a path from the site root.
  tag: {
    fingerprint: '', cdn: 'tag.yml',
    data: 'prefix:\n  libFiles: ""\nlibFiles:\n  twikooJS: \'<script src="https://cdn.example/dist/twikoo.min.js?v=1&amp;cache=release/v2" defer></script>\'\n  twikooAllJS: \'<script src=/js/twikoo.all.min.js?cache=release/v2></script>\'\n',
    src: file => escape(file === 'twikoo.min.js' ? 'https://cdn.example/dist/twikoo.min.js?v=1&amp;cache=release/v2' : '/js/twikoo.all.min.js?cache=release/v2'),
    localeBaseUrl: file => (file === 'twikoo.min.js' ? 'https://cdn.example/dist' : '/js'),
  },
  // A relative path leaves the base to Twikoo, and a script at the site root has "/." as its base.
  relative: {
    fingerprint: '', cdn: 'relative.yml',
    data: 'prefix:\n  libFiles: ""\nlibFiles:\n  twikooJS: \'<script src="js/twikoo.min.js"></script>\'\n  twikooAllJS: \'<script src="/twikoo.all.min.js"></script>\'\n',
    src: file => escape(file === 'twikoo.min.js' ? 'js/twikoo.min.js' : '/twikoo.all.min.js'),
    localeBaseUrl: file => (file === 'twikoo.min.js' ? undefined : '/.'),
  },
};

function build(binary, site, { fingerprint, cdn, data }) {
  mkdirSync(path.join(site, 'content/posts'), { recursive: true });
  if (data) {
    mkdirSync(path.join(site, 'assets/data/cdn'), { recursive: true });
    writeFileSync(path.join(site, 'assets/data/cdn', cdn), data);
  }
  for (const [name, twikoo] of Object.entries(pages)) {
    writeFileSync(path.join(site, 'content/posts', `${name}.md`),
      `---\ntitle: ${name}\ndate: 2025-01-01\ncomment:\n  twikoo: ${JSON.stringify(twikoo)}\n---\n\nText.\n`);
  }
  writeFileSync(path.join(site, 'content/posts/server.ja.md'),
    `---\ntitle: server\ndate: 2025-01-01\ncomment:\n  twikoo: ${JSON.stringify(pages.server)}\n---\n\nText.\n`);
  writeFileSync(path.join(site, 'hugo.toml'), [
    'baseURL = "https://example.org/blog/"',
    `theme = ${JSON.stringify(path.basename(root))}`,
    `themesDir = ${JSON.stringify(path.dirname(root))}`,
    'defaultContentLanguage = "en"',
    '[languages.en]',
    'weight = 1',
    '[languages.ja]',
    'weight = 2',
    '[params]',
    `fingerprint = ${JSON.stringify(fingerprint)}`,
    '[params.cdn]',
    `data = ${JSON.stringify(cdn)}`,
    '[params.page.comment]',
    'enable = true',
    'type = "twikoo"',
  ].join('\n'));
  return spawnSync(binary, ['--source', site, '--environment', 'production', '--noBuildLock'], { cwd: site, env: toolEnv, encoding: 'utf8' });
}

const config = html => JSON.parse(html.match(/window\.config=(\{.*?\});/s)[1]);
// The names that the theme gives the controls of Twikoo, in the language of the page.
const labels = {
  en: { comment: 'Your comment', like: 'Like', dislike: 'Dislike', reply: 'Reply', delete: 'Delete', markdown: 'Markdown is supported' },
  ja: { comment: 'コメント', like: '高評価', dislike: '低評価', reply: '返信', delete: '削除', markdown: 'Markdown に対応しています' },
};
const scripts = html => html.match(/<script[^>]*src=[^>]*twikoo[^>]*>/g) ?? [];
const locales = readdirSync(path.join(root, 'assets/lib/twikoo/locales')).sort();

test('Twikoo comments load the build for the server and its translations', async () => {
  const { binary } = await getHugo();
  const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-twikoo-'));
  try {
    for (const [name, options] of Object.entries(cases)) {
      const site = path.join(temporary, name);
      const result = build(binary, site, options);
      assert.equal(result.status, 0, result.stderr);
      const output = result.stdout + result.stderr;
      const page = (name, lang = '') => readFileSync(path.join(site, 'public', lang, 'posts', name, 'index.html'), 'utf8');
      for (const [post, lang, file, expected] of [
        ['server', '', 'twikoo.min.js', { envId: 'https://twikoo.example.com/', lang: 'en' }],
        ['server', 'ja', 'twikoo.min.js', { envId: 'https://twikoo.example.com/', lang: 'ja-JP' }],
        ['korean', '', 'twikoo.min.js', { envId: 'https://twikoo.example.com/', lang: 'ko' }],
        ['cloudbase', '', 'twikoo.all.min.js', { envId: 'twikoo-1a2b3c', lang: 'en', region: 'ap-guangzhou' }],
      ]) {
        const html = page(post, lang);
        const where = `${name}: ${lang || 'en'}/${post}`;
        // Twikoo renders a #twikoo element of its own inside the container.
        assert.match(html, /<div id="?tcomment"? class="?comment"?><\/div>/, where);
        assert.doesNotMatch(html, /id="?twikoo"?/, where);
        const localeBaseUrl = options.localeBaseUrl(file);
        assert.deepEqual(config(html).comment.twikoo, { el: 'div#tcomment', labels: labels[lang || 'en'], ...(localeBaseUrl && { localeBaseUrl }), ...expected }, where);
        const tags = scripts(html);
        assert.equal(tags.length, 1, where);
        assert.match(tags[0], new RegExp(`src="?${options.src(file)}"?[ >]`), where);
        if (options.integrity) assert.match(tags[0], /integrity="?sha384-/, where);
        else assert.doesNotMatch(tags[0], /integrity/, where);
      }

      const html = page('missing');
      assert.doesNotMatch(html, /tcomment/);
      assert.deepEqual(scripts(html), []);
      assert.equal(config(html).comment?.twikoo, undefined);
      assert.equal(output.match(/WARN.*The Twikoo comments are enabled without comment\.twikoo\.envId/g)?.length, 1);

      // A copy served from the site has the translations and the license next to it.
      const published = path.join(site, 'public/lib/twikoo');
      if (options.cdn) {
        assert.equal(existsSync(published), false, name);
      } else {
        assert.deepEqual(readdirSync(path.join(published, 'locales')).sort(), locales);
        for (const locale of locales) {
          assert.equal(readFileSync(path.join(published, 'locales', locale), 'utf8'),
            readFileSync(path.join(root, 'assets/lib/twikoo/locales', locale), 'utf8'), locale);
        }
        assert.ok(existsSync(path.join(published, 'LICENSE')));
      }
    }
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
});

test('the CDN data files load the bundled Twikoo version', () => {
  const bundled = readFileSync(path.join(root, 'assets/lib/twikoo/twikoo.min.js'), 'utf8');
  const all = readFileSync(path.join(root, 'assets/lib/twikoo/twikoo.all.min.js'), 'utf8');
  const version = readFileSync(path.join(root, 'assets/lib/VERSION.md'), 'utf8').match(/\| twikoo +\| +(\d+\.\d+\.\d+) \|/)[1];
  for (const file of [bundled, all]) assert.ok(file.includes(`\`${version}\``));
  for (const name of readdirSync(path.join(root, 'assets/data/cdn'))) {
    const data = readFileSync(path.join(root, 'assets/data/cdn', name), 'utf8');
    assert.match(data, new RegExp(`twikooJS: twikoo@${version}/dist/twikoo\\.min\\.js\\n`), name);
    assert.match(data, new RegExp(`twikooAllJS: twikoo@${version}/dist/twikoo\\.all\\.min\\.js\\n`), name);
  }
});
