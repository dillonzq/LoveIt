import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const { binary } = await getHugo();
const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-section-'));
test.after(() => rmSync(temporary, { recursive: true, force: true }));

const pages = section => ({
  [`content/${section}/old.md`]: '---\ntitle: Old\ndate: 2023-02-01\ntags: One\nfeaturedImage: https://example.org/old.png\n---\nText of old.\n',
  [`content/${section}/new.md`]: '---\ntitle: New\ndate: 2024-03-01\ndescription: What is <new>\nfeaturedImage: https://example.org/new.png\n---\n',
  [`content/${section}/undated.md`]: '---\ntitle: Undated\n---\nText of undated.\n',
  [`content/${section}/first.md`]: '---\ntitle: First\ndate: 2022-01-01\nweight: 1\n---\n',
  [`content/${section}/guide/_index.md`]: '---\ntitle: Guide\ndate: 2021-01-01\n---\n',
});
const unrendered = '---\ntitle: Unrendered\ndate: 2025-01-01\nbuild:\n  render: never\n---\n';
const index = (section, title, style, extra = '') => ({
  ...pages(section),
  [`content/${section}/_index.md`]: `---\ntitle: ${title}\nlistStyle: ${style}\n${extra}---\nAbout **${section}**.\n\n{{< script >}}document.querySelector('.content strong').id = 'about';{{< /script >}}\n`,
});

function build(params, files) {
  const site = mkdtempSync(path.join(temporary, 'site-'));
  writeFileSync(path.join(site, 'hugo.json'), JSON.stringify({
    baseURL: 'https://example.org/',
    theme: path.basename(root),
    themesDir: path.dirname(root),
    pagination: { path: 'p' },
    markup: { goldmark: { renderer: { unsafe: true } } },
    params,
  }));
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(site, file)), { recursive: true });
    writeFileSync(path.join(site, file), text);
  }
  const result = spawnSync(binary, ['--environment', 'production', '--noBuildLock'], { cwd: site, env: toolEnv, encoding: 'utf8' });
  const output = result.stdout + result.stderr;
  assert.equal(result.status, 0, output);
  return {
    output,
    read(file) {
      const target = path.join(site, 'public', file, 'index.html');
      if (!existsSync(target)) return undefined;
      const html = readFileSync(target, 'utf8');
      return { html, main: html.match(/<main.*<\/main>/s)[0] };
    },
  };
}

const titles = main => [...main.matchAll(/<a href="[^"]*"(?: class="(?:archive|simple)-item-link"| rel="")?>(Old|New|Undated|First|Guide)<\/a>/g)].map(match => match[1]);
const heading = main => main.match(/<h1[^>]*>([^<]*)<\/h1>/)[1];

test('a section shows its content and lists its pages in its list style', () => {
  const { read, output } = build({ section: { listStyle: 'simple' } }, {
    ...index('archive', 'Archive', 'archive'),
    ...index('summary', 'News', 'summary'),
    ...index('cards', 'Projects', 'cards'),
    'content/cards/first.md': '---\ntitle: First\ndate: 2022-01-01\nweight: 1\nfeaturedImagePreview: https://example.org/preview.png\n---\n',
    'content/cards/new.md': '---\ntitle: What is <new>\ndate: 2024-03-01\ndescription: What is <new>\nfeaturedImage: https://example.org/new.png\nfeaturedImagePreview: https://example.org/preview.png\n---\n',
    ...index('none', 'Bare', 'none'),
    ...index('unknown', 'Unknown', 'grid'),
    ...index('empty', 'Empty', '[]'),
    ...pages('wiki'),
    'content/wiki/nested/_index.md': '',
    'content/archive/unrendered.md': unrendered,
    'content/summary/unrendered.md': unrendered,
    'content/wiki/unrendered.md': unrendered,
  });

  for (const section of ['archive', 'summary', 'cards', 'none', 'unknown']) {
    assert.match(read(section).main, new RegExp(`<div class="content"><p>About <strong>${section}</strong>.</p>`), section);
  }

  // By year, then the pages without a date, which show none.
  const archive = read('archive').main;
  assert.deepEqual([...archive.matchAll(/<h2 class="group-title">(\d+)|<hr class="(group-divider)">|item-link">(\w+)|item-date">([\d-]+)/g)].map(match => match.slice(1).find(Boolean)), [
    '2024', 'New', '03-01', '2023', 'Old', '02-01', '2022', 'First', '01-01', '2021', 'Guide', '01-01', 'group-divider', 'Undated',
  ]);

  // The other styles use the default order of Hugo.
  const order = ['First', 'New', 'Old', 'Guide', 'Undated'];
  const summary = read('summary').main;
  assert.deepEqual(titles(summary), order);
  assert.equal(heading(summary), 'All News');
  assert.match(summary, /Text of undated\./);
  assert.match(summary, /<a href="\/tags\/one\/">One<\/a>/);
  assert.doesNotMatch(summary + read('wiki').main, /Unrendered/);
  assert.doesNotMatch(summary, /0001/);
  // The first image of the list only, although the pages of other lists have the same one.
  assert.deepEqual([...summary.matchAll(/<img[^>]*>/g)].map(([img]) => [/\w+\.png/.exec(img)[0], img.includes('fetchpriority="high"')]), [['new.png', true], ['old.png', false]]);

  // The style of the site, in a section without content.
  const simple = read('wiki').main;
  assert.deepEqual(titles(simple), order);
  assert.deepEqual([...simple.matchAll(/<p [^>]*>([^<]*)<\/p>/g)].map(match => match[1]), ['What is &lt;new&gt;']);
  assert.doesNotMatch(simple, /class="content"/);

  // Not the name of the section around it.
  assert.equal(heading(read('wiki/nested').main), 'All nested');

  // The featured image, else the preview; the cards without one have only text.
  const cards = read('cards').main;
  assert.match(cards, /<div class="cards"><article class="card">/);
  assert.deepEqual([...cards.matchAll(/<a href="([^"]*)"[^>]*>([^<]*)<\/a>/g)].map(match => match.slice(1)), [
    ['/cards/first/', 'First'], ['/cards/new/', 'What is &lt;new&gt;'], ['/cards/old/', 'Old'], ['/cards/guide/', 'Guide'], ['/cards/undated/', 'Undated'],
  ]);
  assert.deepEqual([...cards.matchAll(/<img[^>]*>/g)].map(([img]) => [/\w+\.png/.exec(img)[0], img.includes('alt=""'), img.includes('fetchpriority="high"')]), [['preview.png', true, true], ['new.png', true, false], ['old.png', true, false]]);
  assert.match(cards, /<p class="card-description">What is &lt;new&gt;<\/p>/);

  const none = read('none');
  assert.deepEqual(titles(none.main), []);
  assert.equal(heading(none.main), 'Bare');
  assert.match(none.html, /<title>Bare - /);

  assert.match(output, /Unknown listStyle "grid" for "\/unknown"/);
  assert.match(output, /Unknown listStyle "\[\]" for "\/empty"/);
  for (const section of ['unknown', 'empty']) assert.match(read(section).main, /<h2 class="group-title">2024/, section);
});

test('the home page lists the sections of params.home.posts.sections', () => {
  const { read, output } = build({ home: { posts: { sections: ['news', 'typo'] } } }, {
    'content/posts/old.md': '---\ntitle: Old\n---\n',
    'content/news/new.md': '---\ntitle: New\n---\n',
    'content/news/unrendered.md': unrendered,
  });
  const { main } = read('');
  assert.deepEqual(titles(main), ['New']);
  assert.doesNotMatch(main, /Unrendered/);
  assert.match(output, /section "typo"/);
  assert.doesNotMatch(output, /section "news"/);
});

test('every list style but "none" is paginated', () => {
  const { read } = build({ section: { paginate: 2 } }, {
    ...index('archive', 'Archive', 'archive'),
    ...index('summary', 'News', 'summary'),
    ...index('simple', 'Docs', 'simple', 'showContent: first\n'),
    ...index('cards', 'Projects', 'cards'),
    ...index('none', 'Bare', 'none'),
  });
  assert.deepEqual(titles(read('archive/p/2').main), ['First', 'Guide']);
  // Only pages without a date: nothing to divide them from.
  assert.deepEqual(titles(read('archive/p/3').main), ['Undated']);
  assert.doesNotMatch(read('archive/p/3').main, /group-/);
  for (const section of ['summary', 'simple', 'cards']) {
    assert.deepEqual(titles(read(`${section}/p/2`).main), ['Old', 'Guide'], section);
    assert.deepEqual(titles(read(`${section}/p/3`).main), ['Undated'], section);
  }
  assert.equal(read('none/p/2'), undefined);
  // The content and its scripts are on every page, or with "showContent: first" only on the first one.
  for (const text of [/class="content"/, /\.content strong/]) {
    for (const page of ['cards', 'cards/p/2', 'simple']) assert.match(read(page).html, text, page);
    assert.doesNotMatch(read('simple/p/2').html, text);
  }
});

test('the content of the home page keeps its relative links on the other pages of the list', () => {
  const html = `[About](about/?a=1&b=2) [Top](#top) [Site](https://example.org/) <a href='raw/'>Raw</a> \`<a href="code/">\`

{{< image src="a.png" src_s="s.png" src_l="l.png" >}}`;
  const files = {
    ...pages('posts'),
    // A template of the site, in which the content comes before the posts.
    'layouts/_partials/home/templates/mine.html': '{{ partial "home/content.html" . }}{{ partial "home/posts.html" . }}',
  };
  const links = main => [...main.match(/<div class="content">.*?<\/div>/s)[0].matchAll(/ (?:href|src|srcset)=["']([^"']*)["']/g)].map(match => match[1]);
  for (const template of ['profile', 'mine']) {
    const home = { template, posts: { paginate: 2 } };
    const all = build({ home }, { ...files, 'content/_index.md': html }).read;
    const first = ['about/?a=1&amp;b=2', '#top', 'https://example.org/', 'raw/', 'l.png', 'a.png', 's.png, a.png 1.5x, l.png 2x'];
    assert.deepEqual(links(all('').main), first, template);
    assert.deepEqual(links(all('p/2').main), ['/about/?a=1&amp;b=2', '#top', 'https://example.org/', '/raw/', '/l.png', '/a.png', '/s.png, /a.png 1.5x, /l.png 2x'], template);
    const { read } = build({ home }, { ...files, 'content/_index.md': `---\nshowContent: first\n---\n${html}` });
    assert.match(read('').main, /raw\//, template);
    assert.doesNotMatch(read('p/2').main, /raw\//, template);
  }
});
