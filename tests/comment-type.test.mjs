import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

// Sites with several comment systems configured: a page shows the one that "type" names.
const { binary } = await getHugo();
const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-comment-'));
test.after(() => rmSync(temporary, { recursive: true, force: true }));

const options = [
  '[params.page.comment.giscus]',
  'repo = "owner/repo"',
  '[params.page.comment.utterances]',
  'repo = "owner/repo"',
  '[params.page.comment.waline]',
  'serverURL = "https://waline.example"',
  'pageview = true',
  '[params.page.comment.gitalk]',
  'owner = "owner"',
  'repo = "repo"',
].join('\n');

function build(name, comment, pages, systemOptions = options, language = 'en') {
  const directory = path.join(temporary, name);
  for (const [page, front] of Object.entries(pages)) {
    mkdirSync(path.join(directory, 'content/posts'), { recursive: true });
    writeFileSync(path.join(directory, 'content/posts', `${page}.md`), `---\ntitle: ${page}\ndate: 2025-01-01\n${front}---\n\nText.\n`);
  }
  writeFileSync(path.join(directory, 'hugo.toml'), [
    'baseURL = "https://example.org/"',
    `defaultContentLanguage = "${language}"`,
    `theme = ${JSON.stringify(path.basename(root))}`,
    `themesDir = ${JSON.stringify(path.dirname(root))}`,
    '[params.page.comment]',
    comment,
    systemOptions,
  ].join('\n'));
  const result = spawnSync(binary, ['--source', directory, '--environment', 'production', '--noBuildLock'], {
    cwd: directory, env: toolEnv, encoding: 'utf8',
  });
  const output = `${result.stdout}\n${result.stderr}`;
  assert.equal(result.status, 0, output);
  return { output, html: page => readFileSync(path.join(directory, 'public/posts', page, 'index.html'), 'utf8') };
}

const config = html => JSON.parse(html.match(/window\.config=(\{.*?\});/s)[1]);
// The comment systems on a page: their containers, and those that get a configuration.
const systems = html => ({
  containers: [...html.matchAll(/<div id="?(disqus_thread|gitalk|telegram-comments|utterances|giscus|waline|tcomment|mastodon|comentario|remark42)"? class="?comment"?/g)].map(match => match[1]),
  config: Object.keys(config(html).comment ?? {}),
});
const count = (text, search) => text.split(search).length - 1;

// The URLs of the scripts and stylesheets in HTML.
const assets = html => (html.match(/<script[^>]*\ssrc=[^>]*>|<link[^>]*rel="?(?:stylesheet|modulepreload)[^>]*>/g) ?? [])
  .map(tag => tag.match(/\s(?:src|href)="?([^" >]+)/)[1]);

test('the styles and scripts of a comment system are in a template, which loads nothing by itself', () => {
  const expected = {
    disqus: ['https://example.disqus.com/embed.js'],
    gitalk: ['/lib/gitalk/gitalk.min.css', '/lib/gitalk/gitalk.min.js'],
    telegram: ['https://comments.app/js/widget.js?3'],
    waline: ['/lib/waline/waline.css', '/lib/waline/waline.umd.js'],
    twikoo: ['/lib/twikoo/twikoo.min.js'],
    mastodon: ['/lib/dompurify/purify.min.js'],
    // These add the script of their server themselves when they start.
    giscus: [], utterances: [], comentario: [], remark42: [],
  };
  const { html } = build('assets', 'enable = true', { none: 'comment: false\n', ...Object.fromEntries(Object.keys(expected).map(type => [type, `comment:\n  type: ${type}\n`])) }, [
    options,
    '[params.page.comment.disqus]', 'shortname = "example"',
    '[params.page.comment.telegram]', 'siteID = "example"',
    '[params.page.comment.twikoo]', 'envId = "https://twikoo.example"',
    '[params.page.comment.mastodon]', 'url = "https://mastodon.example/@author/1"',
    '[params.page.comment.comentario]', 'url = "https://comentario.example"',
    '[params.page.comment.remark42]', 'host = "https://remark42.example"',
  ].join('\n'));
  const without = assets(html('none'));
  for (const [type, urls] of Object.entries(expected)) {
    const page = html(type);
    const templates = [...page.matchAll(/<template class="?comment-assets"?>(.*?)<\/template>/gs)].map(match => match[1]);
    assert.deepEqual(templates.flatMap(assets), urls, type);
    assert.equal(templates.length, urls.length ? 1 : 0, type);
    // Outside the template, the page loads what a page without comments loads.
    assert.deepEqual(assets(page.replace(/<template.*?<\/template>/gs, '')), without, type);
    assert.match(page, /<div id="?comments"? data-pending/, type);
  }
});

test('a page shows the one comment system that type names, and the front matter can choose another', () => {
  const { output, html } = build('type', 'enable = true\ntype = "giscus"', {
    site: '',
    page: 'comment:\n  type: utterances\n',
    off: 'comment:\n  enable: false\n',
    hidden: 'comment: false\n',
    // An unused section may be empty.
    empty: 'comment:\n  gitalk: null\n',
  });
  assert.doesNotMatch(output, /WARN/);
  for (const page of ['site', 'empty']) assert.deepEqual(systems(html(page)), { containers: ['giscus'], config: ['giscus'] }, page);
  assert.deepEqual(systems(html('page')), { containers: ['utterances'], config: ['utterances'] });
  for (const page of ['off', 'hidden']) {
    assert.doesNotMatch(html(page), /id="?comments"?/, page);
    assert.deepEqual(systems(html(page)), { containers: [], config: [] }, page);
  }
  // Only the comment system of the page counts the views: not Waline here.
  assert.doesNotMatch(html('site'), /waline-pageview/);
});

test('"comment: true" in the front matter shows the comments of the site on the page', () => {
  const { output, html } = build('front-matter-true', 'enable = false\ntype = "waline"', { site: '', page: 'comment: true\n' });
  assert.doesNotMatch(output, /WARN/);
  assert.doesNotMatch(html('site'), /id="?comments"?/);
  assert.deepEqual(systems(html('page')), { containers: ['waline'], config: ['waline'] });
  assert.match(html('page'), /class="?waline-pageview"?/);
});

test('Twikoo counts the views of a page only where pageview is on', () => {
  const { output, html } = build('twikoo-pageview', 'enable = true\ntype = "twikoo"', {
    site: '',
    page: 'comment:\n  twikoo:\n    pageview: false\n',
    off: 'comment: false\n',
    other: 'comment:\n  type: giscus\n',
  }, `${options}\n[params.page.comment.twikoo]\nenvId = "https://twikoo.example/"\npageview = true`);
  assert.doesNotMatch(output, /WARN/);
  assert.match(html('site'), /<span class="?twikoo-pageview"? hidden>.*?<span id="?twikoo_visitors"? data-count><\/span>&nbsp;views/s);
  assert.doesNotMatch(html('site'), /waline-pageview/);
  // The option is of the theme, not one that Twikoo takes.
  assert.equal('pageview' in config(html('site')).comment.twikoo, false);
  for (const page of ['page', 'off', 'other']) assert.doesNotMatch(html(page), /twikoo_visitors/, page);
});

test('without a type or with comments off, no comment system is shown', () => {
  for (const [name, comment] of [['no-type', 'enable = true'], ['off', 'enable = false\ntype = "giscus"']]) {
    const { output, html } = build(name, comment, { site: '' });
    assert.doesNotMatch(output, /WARN/, name);
    assert.doesNotMatch(html('site'), /id="?comments"?/, name);
    assert.deepEqual(systems(html('site')), { containers: [], config: [] }, name);
  }
});

test('an unknown type warns once for each value and shows no comments', () => {
  const { output, html } = build('unknown', 'enable = true\ntype = "isso"', { first: '', second: '', cased: 'comment:\n  type: Giscus\n' });
  // The type is matched as written, like params.search.type.
  for (const type of ['isso', 'Giscus']) assert.equal(count(output, `LoveIt: "${type}" is not a comment system of the theme`), 1, output);
  for (const page of ['first', 'second', 'cased']) assert.doesNotMatch(html(page), /id="?comments"?/, page);
});

const removed = {
  valine: { name: 'Valine', options: 'appId = "id"\nappKey = "key"\nvisitor = true', traces: /id="?comments"?|leancloud|valine/i },
  // The share buttons of a page link to Facebook too.
  facebook: { name: 'Facebook comments', options: 'appId = "id"\nwidth = "100%"\nnumPosts = 10', traces: /id="?comments"?|fb-root|fb-comments|connect\.facebook\.net/i },
  commento: { name: 'Commento', options: '', instead: ['comentario', 'remark42'], traces: /id="?comments"?|commento/i },
};
for (const [system, { name: label, options: systemOptions, instead = ['twikoo', 'waline'], traces }] of Object.entries(removed)) {
  test(`${label}, removed from the theme, warns and shows no comments`, () => {
    const configured = `${options}\n[params.page.comment.${system}]\n${systemOptions}`;
    const typed = 'comment:\n  type: giscus\n';
    const hidden = 'comment: false\n';
    for (const [name, type, pages] of [
      [`${system}-site`, system, { first: '', second: '', typed, hidden }],
      [`${system}-page`, 'giscus', { first: `comment:\n  type: ${system}\n`, second: `comment:\n  type: ${system}\n`, typed, hidden }],
    ]) {
      const { output, html } = build(name, `enable = true\ntype = "${type}"`, pages, configured);
      assert.equal(count(output, `'loveit-comment-${system}'`), 1, output);
      assert.match(output, new RegExp(`the theme no longer includes ${label} \\(removed in v0\\.4\\.3\\)`));
      assert.match(output, new RegExp(`such as "${instead[0]}" or "${instead[1]}"\\.`));
      assert.doesNotMatch(output, /%!|loveit-comment-type/);
      for (const page of ['first', 'second', 'hidden']) {
        assert.doesNotMatch(html(page), traces, `${name} ${page}`);
        assert.deepEqual(systems(html(page)), { containers: [], config: [] }, `${name} ${page}`);
      }
      assert.deepEqual(systems(html('typed')), { containers: ['giscus'], config: ['giscus'] }, name);
    }
  });
}

test('giscus takes the language of the page, unless lang is set', () => {
  const { output, html } = build('giscus-lang', 'enable = true\ntype = "giscus"', { site: '', page: 'comment:\n  giscus:\n    lang: fr\n' }, options, 'de');
  assert.doesNotMatch(output, /WARN/);
  assert.equal(config(html('site')).comment.giscus.lang, 'de');
  assert.equal(config(html('page')).comment.giscus.lang, 'fr');
});

test('a page without the URL of a Mastodon post has no comments section', () => {
  const { output, html } = build('mastodon', 'enable = true\ntype = "mastodon"', {
    none: '',
    post: 'comment:\n  mastodon:\n    url: https://mastodon.example/@user/123\n',
  });
  assert.doesNotMatch(output, /WARN/);
  assert.doesNotMatch(html('none'), /id="?comments"?/);
  assert.deepEqual(systems(html('post')), { containers: ['mastodon'], config: ['mastodon'] });
});

test('Twikoo without envId, and Comentario and Remark42 without url, warn once and leave no comments section', () => {
  const ids = { twikoo: 'twikoo-envid', comentario: 'comentario-url', remark42: 'remark42-host' };
  for (const [type, id] of Object.entries(ids)) {
    const { output, html } = build(`missing-${type}`, `enable = true\ntype = "${type}"`, { first: '', second: '' });
    assert.equal(count(output, `'loveit-${id}'`), 1, output);
    for (const page of ['first', 'second']) assert.doesNotMatch(html(page), /id="?comments"?/, `${type} ${page}`);
  }
});
