import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

// Server URLs set in the front matter of a page, over the URL of the site, and the host in remark_config.
const valid = {
  path: ['https://remark42.example/comments/', 'https://remark42.example/comments'],
  port: ['http://remark42.example:8080', 'http://remark42.example:8080'],
  ipv6: ['https://[::1]:8443/', 'https://[::1]:8443'],
  ipv4: ['https://192.168.0.255', 'https://192.168.0.255'],
  // A trailing dot is part of the domain name.
  dot: ['https://remark42.example./', 'https://remark42.example.'],
  // A last label that is not a number is part of a domain name.
  'not-hex': ['https://remark42.0x1g', 'https://remark42.0x1g'],
  'ipv4-dot': ['http://192.168.0.1.:8080', 'http://192.168.0.1.:8080'],
};
const invalid = {
  ftp: 'ftp://remark42.example',
  relative: 'remark42.example',
  'zero-port': 'https://remark42.example:0',
  credentials: 'https://user:secret@remark42.example',
  query: 'https://remark42.example/?key=token-in-query',
  fragment: 'https://remark42.example/#comments',
  script: 'javascript:alert(1)//remark42.example',
  escape: 'https://remark42.example/%ZZ',
  // Browsers refuse a host whose last label is a number when it is not an IPv4 address.
  'bad-ipv4': 'https://256.1.1.1',
  'ipv4-label': 'https://remark42.123',
  'hex-label': 'https://remark42.0x1f',
  // Browsers read fullwidth digits and dots as ASCII ones.
  fullwidth: 'https://256.1.1.１',
  'fullwidth-dot': 'https://256．1．1．1',
};

const front = (title, comment) => `---\ntitle: ${JSON.stringify(title)}\ndate: 2025-01-01\n${comment ? `comment:\n${comment}` : ''}---\n\nText.\n`;
const option = (name, value) => `  remark42:\n    ${name}: ${JSON.stringify(value)}\n`;

function build(binary, site, host, pages, languages = '') {
  mkdirSync(path.join(site, 'content/posts'), { recursive: true });
  for (const [name, content] of Object.entries(pages)) writeFileSync(path.join(site, 'content/posts', name), content);
  writeFileSync(path.join(site, 'hugo.toml'), [
    'baseURL = "https://example.org/"',
    `theme = ${JSON.stringify(path.basename(root))}`,
    `themesDir = ${JSON.stringify(path.dirname(root))}`,
    languages,
    '[params.page.comment]',
    'enable = true',
    'type = "remark42"',
    '[params.page.comment.remark42]',
    `host = ${JSON.stringify(host)}`,
  ].join('\n'));
  return spawnSync(binary, ['--source', site, '--environment', 'production', '--noBuildLock'], { cwd: site, env: toolEnv, encoding: 'utf8' });
}

const config = html => JSON.parse(html.match(/window\.config=(\{.*?\});/s)[1]);

test('Remark42 comments pass the server URL and the options of the page to remark_config', async () => {
  const { binary } = await getHugo();
  const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-remark42-'));
  try {
    const site = path.join(temporary, 'site');
    const result = build(binary, site, 'https://remark42.example/', {
      'default.md': front('A <b>"quoted"</b> & title'),
      'options.md': front('options', [
        '  remark42:',
        '    siteId: blog',
        '    locale: de',
        '    maxShownComments: 20',
        '    showEmailSubscription: false',
        '    showRssSubscription: false',
        '    simpleView: true',
        '    noFooter: true',
        '',
      ].join('\n')),
      'off.md': front('off', '  enable: false\n'),
      ...Object.fromEntries(Object.entries(valid).map(([name, [url]]) => [`${name}.md`, front(name, option('host', url))])),
      ...Object.fromEntries(Object.entries(invalid).map(([name, url]) => [`${name}.md`, front(name, option('host', url))])),
    });
    assert.equal(result.status, 0, result.stderr);
    const output = result.stdout + result.stderr;
    const page = name => readFileSync(path.join(site, 'public/posts', name, 'index.html'), 'utf8');

    // The defaults: the site ID of Remark42, the permalink, title and language of the page.
    let html = page('default');
    assert.deepEqual(config(html).comment, {
      remark42: {
        host: 'https://remark42.example',
        site_id: 'remark',
        url: 'https://example.org/posts/default/',
        page_title: 'A "quoted" & title',
        locale: 'en',
      },
    });
    assert.match(html, /<div id="?remark42"? class="?comment"?><\/div>/);
    assert.match(html, /<noscript>\s*Please enable JavaScript to view the comments powered by <a href="?https:\/\/remark42\.com\/"?>Remark42<\/a>/);

    assert.deepEqual(config(page('options')).comment.remark42, {
      host: 'https://remark42.example',
      site_id: 'blog',
      url: 'https://example.org/posts/options/',
      page_title: 'options',
      locale: 'de',
      max_shown_comments: 20,
      show_email_subscription: false,
      show_rss_subscription: false,
      simple_view: true,
      no_footer: true,
    });

    for (const [name, [, host]] of Object.entries(valid)) assert.equal(config(page(name)).comment.remark42.host, host, name);

    html = page('off');
    assert.doesNotMatch(html, /id="?remark42"?/);
    assert.equal(config(html).comment?.remark42, undefined);

    for (const name of Object.keys(invalid)) {
      html = page(name);
      assert.doesNotMatch(html, /id="?remark42"?|embed\.mjs/, name);
      assert.equal(config(html).comment?.remark42, undefined, name);
    }
    // One warning for all the bad URLs, which does not quote them: they may hold a password or a token.
    assert.match(output, /WARN.*The Remark42 server URL \(comment\.remark42\.host\) is not the http\(s\) URL/);
    assert.equal(output.split('The Remark42 server URL').length - 1, 1);
    assert.doesNotMatch(output, /secret|token-in/);

    // Without the URL of the server, the site builds with a single warning, not one per page.
    const missing = path.join(temporary, 'missing');
    const { status, stdout, stderr } = build(binary, missing, ' ', { 'one.md': front('one'), 'two.md': front('two') });
    assert.equal(status, 0, stderr);
    assert.equal((stdout + stderr).split('params.page.comment.remark42.host is empty').length - 1, 1);
    assert.doesNotMatch(readFileSync(path.join(missing, 'public/posts/one/index.html'), 'utf8'), /remark42|id="?comments"?/);
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
});

test('Remark42 is shown in the language of each site, or in English when it has no translation for it', async () => {
  const { binary } = await getHugo();
  const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-remark42-'));
  try {
    const site = path.join(temporary, 'site');
    // The site language and the language Remark42 is shown in, with a default language other than English:
    // a language without a translation file of the theme (Finnish, Danish) does not take the default one.
    const expected = { fr: 'fr', fi: 'fi', da: 'en', 'zh-hk': 'zh-tw', 'zh-cn': 'zh', 'zh-hans-hk': 'zh', 'zh-hant': 'zh-tw', 'zh-hans-x-hant': 'zh', 'zh-latn-hk': 'zh', 'pt-pt': 'pt-BR', 'en-gb': 'en', hi: 'en' };
    const languages = ['defaultContentLanguage = "fr"', ...Object.keys(expected).flatMap((lang, weight) => [`[languages.${lang}]`, `weight = ${weight + 1}`])].join('\n');
    const pages = Object.fromEntries(Object.keys(expected).map(lang => [lang === 'fr' ? 'post.md' : `post.${lang}.md`, front('post')]));
    pages['locale.md'] = front('locale', '  remark42:\n    locale: ja\n');
    const result = build(binary, site, 'https://remark42.example', pages, languages);
    assert.equal(result.status, 0, result.stderr);
    const remark42 = file => config(readFileSync(path.join(site, 'public', file), 'utf8')).comment.remark42;
    for (const [lang, locale] of Object.entries(expected)) {
      const prefix = lang === 'fr' ? '' : `${lang}/`;
      assert.equal(remark42(`${prefix}posts/post/index.html`).locale, locale, lang);
    }
    assert.equal(remark42('zh-hk/posts/post/index.html').url, 'https://example.org/zh-hk/posts/post/');
    // The locale option wins.
    assert.equal(remark42('posts/locale/index.html').locale, 'ja');
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
});
