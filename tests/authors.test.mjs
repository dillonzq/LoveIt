import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const { binary } = await getHugo();
const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-authors-'));
test.after(() => rmSync(temporary, { recursive: true, force: true }));

// The byline ends where the post meta continues: with the categories, or at the end of the line.
const byline = html => html.match(/<span class="?post-author"?>(.*?)<\/span>(?:&nbsp;<span class="?post-|<\/div>)/s)?.[1];
// The authors of a byline: a link, or a span without one.
const bylineAuthors = html => [...byline(html).matchAll(/<(a|span)\b([^>]*)>(.*?)<\/\1>/gs)].map(([, tag, attributes, content]) => ({
  link: attributes.match(/\shref=(?:"([^"]*)"|([^\s>]*))/)?.slice(1).find(value => value !== undefined),
  avatar: content.match(/<img[^>]*\ssrc=(?:"([^"]*)"|([^\s>]*))/)?.slice(1).find(value => value !== undefined),
  icon: /<svg class="?icon"?/.test(content),
  name: content.replace(/<svg.*<\/svg>|<img[^>]*>/s, ''),
  tag,
}));
const schema = html => JSON.parse(html.match(/<script type="?application\/ld\+json"?>(.*?)<\/script>/s)[1]);
const authorLinks = html => [...html.matchAll(/<link rel="?author"? href=(?:"([^"]*)"|([^\s>]*))/g)].map(match => match[1] ?? match[2]);
const fontawesome = html => /fontawesome-free\/css\/all\.min\.css/.test(html);

const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"><rect width="1" height="1"/></svg>';

let count = 0;
function site(config, posts) {
  const directory = path.join(temporary, String(count++));
  for (const [file, frontMatter] of Object.entries(posts)) {
    const target = path.join(directory, 'content/posts', file);
    mkdirSync(path.dirname(target), { recursive: true });
    const date = frontMatter.includes('date:') ? '' : 'date: 2025-01-01\n';
    writeFileSync(target, `---\ntitle: ${file}\n${date}${frontMatter}---\n\nText.\n`);
  }
  mkdirSync(path.join(directory, 'static/images'), { recursive: true });
  for (const name of ['site', 'alice']) writeFileSync(path.join(directory, `static/images/${name}.svg`), svg);
  writeFileSync(path.join(directory, 'hugo.toml'), [
    'baseURL = "https://example.org/blog/"',
    `theme = ${JSON.stringify(path.basename(root))}`,
    `themesDir = ${JSON.stringify(path.dirname(root))}`,
    config,
    '[params.author]',
    'name = "Site Author"',
    'link = "about/"',
    'avatar = "images/site.svg"',
    // The key is case-insensitive, as all the keys of params.
    '[params.authors.Alice]',
    'name = "Alice"',
    'link = "https://alice.example/"',
    'avatar = "images/alice.svg"',
    'jobTitle = "Editor"',
    'sameAs = ["https://github.com/alice"]',
    '[params.authors.bob]',
    'name = "Bob"',
    '[params.authors.carol]',
    'name = "Carol Smith"',
    'link = "/carol/"',
    // Without a name, the author is named as the page names it.
    '[params.authors.dan]',
    'link = "https://dan.example/"',
    'jobTitle = "Reviewer"',
    // An empty table is an author too.
    '[params.authors.erin]',
  ].join('\n'));
  return directory;
}

function build(directory, ...args) {
  const result = spawnSync(binary, ['--source', directory, '--environment', 'production', '--noBuildLock', ...args], { cwd: directory, env: toolEnv, encoding: 'utf8' });
  return { status: result.status, output: `${result.stdout}\n${result.stderr}` };
}

const read = (directory, file) => readFileSync(path.join(directory, 'public', file), 'utf8');

const sitePerson = {
  '@type': 'Person',
  '@id': 'https://example.org/blog/#person',
  name: 'Site Author',
  url: 'https://example.org/blog/about/',
  image: 'https://example.org/blog/images/site.svg',
};
const alicePerson = {
  '@type': 'Person',
  '@id': 'https://example.org/blog/#person-alice',
  name: 'Alice',
  url: 'https://alice.example/',
  jobTitle: 'Editor',
  sameAs: ['https://github.com/alice'],
  image: 'https://example.org/blog/images/alice.svg',
};
const bobPerson = { '@type': 'Person', '@id': 'https://example.org/blog/#person-bob', name: 'Bob' };
const carolPerson = { '@type': 'Person', '@id': 'https://example.org/blog/#person-carol', name: 'Carol Smith', url: 'https://example.org/carol/' };
const alice = { tag: 'a', link: 'https://alice.example/', avatar: '/blog/images/alice.svg', icon: false, name: 'Alice' };
const siteAuthor = { tag: 'a', link: '/blog/about/', avatar: '/blog/images/site.svg', icon: false, name: 'Site Author' };

test('authors of the site configuration and of the front matter', () => {
  const directory = site('', {
    // The key of an author of params.authors, in any case.
    'key.md': 'author: ALICE\n',
    // The name of an author of params.authors.
    'name.md': 'author: Carol Smith\n',
    // The newest post, so that it is on the first page of the home page.
    'several.md': 'authors: [alice, Site Author, Guest, bob]\ncategories: [News]\ndate: 2025-01-02\n',
    // "authors" wins over "author".
    'both.md': 'author: Guest\nauthors: [carol]\n',
    // One author can be written without a list; empty values are left out.
    'scalar.md': 'authors: alice\n',
    'empty.md': 'authors: ["", alice]\n',
    // An empty list leaves the author.
    'fallback.md': 'author: bob\nauthors: []\n',
    'nameless.md': 'author: Dan\n',
    'empty-table.md': 'author: Erin\n',
    'site.md': '',
    // A Font Awesome icon in an author name is inlined; one with a modifier loads Font Awesome.
    'icon.md': 'authors: [alice, \'<i class="fab fa-github"></i> Dev\']\n',
    'spinning-icon.md': 'authors: [alice, \'<i class="fab fa-github fa-spin"></i> Dev\']\n',
  });
  const { status, output } = build(directory, '--panicOnWarning');
  assert.equal(status, 0, output);
  const page = name => read(directory, `posts/${name}/index.html`);

  const key = page('key');
  assert.deepEqual(bylineAuthors(key), [alice]);
  assert.deepEqual(schema(key).author, alicePerson);
  assert.equal(schema(key).publisher.name, 'Alice');
  assert.deepEqual(authorLinks(key), ['https://alice.example/']);

  const name = page('name');
  assert.deepEqual(bylineAuthors(name), [{ tag: 'a', link: '/carol/', avatar: undefined, icon: true, name: 'Carol Smith' }]);
  assert.deepEqual(schema(name).author, carolPerson);
  assert.deepEqual(authorLinks(name), ['https://example.org/carol/']);

  // Several authors are separated like the tags; those without a link are no link.
  const several = page('several');
  assert.deepEqual(bylineAuthors(several), [
    alice,
    siteAuthor,
    { tag: 'span', link: undefined, avatar: undefined, icon: true, name: 'Guest' },
    { tag: 'span', link: undefined, avatar: undefined, icon: true, name: 'Bob' },
  ]);
  assert.equal(byline(several).match(/<\/(?:a|span)>(.*?)<(?:a|span)\b/gs).map(between => between.replace(/^<\/(?:a|span)>|<(?:a|span)$/g, '')).join('|'), ', |, |, ');
  assert.deepEqual(schema(several).author, [alicePerson, sitePerson, { '@type': 'Person', name: 'Guest' }, bobPerson]);
  assert.equal(schema(several).publisher.name, 'Alice');
  assert.deepEqual(authorLinks(several), ['https://alice.example/', 'https://example.org/blog/about/']);

  assert.deepEqual(schema(page('both')).author, carolPerson);
  assert.deepEqual(schema(page('scalar')).author, alicePerson);
  assert.deepEqual(schema(page('empty')).author, alicePerson);
  assert.deepEqual(schema(page('fallback')).author, bobPerson);
  const nameless = page('nameless');
  assert.deepEqual(bylineAuthors(nameless), [{ tag: 'a', link: 'https://dan.example/', avatar: undefined, icon: true, name: 'Dan' }]);
  assert.deepEqual(schema(nameless).author, { '@type': 'Person', '@id': 'https://example.org/blog/#person-dan', name: 'Dan', url: 'https://dan.example/', jobTitle: 'Reviewer' });
  assert.deepEqual(schema(page('empty-table')).author, { '@type': 'Person', '@id': 'https://example.org/blog/#person-erin', name: 'Erin' });

  // Without an author, the site author.
  const sitePage = page('site');
  assert.deepEqual(bylineAuthors(sitePage), [siteAuthor]);
  assert.deepEqual(schema(sitePage).author, sitePerson);
  assert.equal(schema(sitePage).publisher.name, 'Site Author');

  assert.ok(!fontawesome(page('icon')), 'icon');
  assert.match(byline(page('icon')), /<svg[^>]*>.*<svg[^>]*>.* Dev/s);
  assert.ok(fontawesome(page('spinning-icon')), 'spinning icon');
  assert.ok(!fontawesome(page('several')), 'several');

  // The summaries on the home page show the authors too, and lazy-load the avatars.
  const home = read(directory, 'index.html');
  const summary = home.split('<article').find(article => /href="?\/blog\/posts\/several\/"?/.test(article));
  assert.deepEqual(bylineAuthors(summary).map(author => author.name), ['Alice', 'Site Author', 'Guest', 'Bob']);
  assert.match(byline(summary), /<img [^>]*loading="?lazy"?/);
  assert.ok(fontawesome(home), 'home');
});

test('an "authors" taxonomy links the authors without a link of their own', () => {
  const directory = site('[taxonomies]\nauthor = "authors"\ntag = "tags"\ncategory = "categories"\n[params.page.seo.publisher]\nname = "Example Media"', {
    // A term with characters that its URL leaves out.
    'taxonomy.md': 'authors: [Guest Writer, alice, bob, "O\'Brien (Guest)"]\n',
    'single.md': 'author: Other\n',
    // Two spellings of one term: Hugo keys the term by one of them.
    'spaced.md': 'authors: [Mixed Writer]\n',
    'hyphenated.md': 'authors: [mixed-writer]\n',
    // Periods and a file extension stay in the term.
    'initials.md': 'authors: [J. K. Writer, gnu.org, gnu]\n',
    // Terms with the same URL slug but other characters are other terms.
    'ampersand.md': 'authors: [Duo & Team]\n',
    'duo-spaced.md': 'authors: [Duo Team]\n',
    'duo-hyphenated.md': 'authors: [duo-team]\n',
    'duo-single.md': 'author: Duo Team\n',
  });
  const { status, output } = build(directory, '--panicOnWarning');
  assert.equal(status, 0, output);
  const html = read(directory, 'posts/taxonomy/index.html');
  assert.deepEqual(bylineAuthors(html).map(author => author.link), ['/blog/authors/guest-writer/', 'https://alice.example/', '/blog/authors/bob/', '/blog/authors/obrien-guest/']);
  assert.deepEqual(schema(html).author, [
    { '@type': 'Person', name: 'Guest Writer', url: 'https://example.org/blog/authors/guest-writer/' },
    alicePerson,
    { ...bobPerson, url: 'https://example.org/blog/authors/bob/' },
    { '@type': 'Person', name: "O'Brien (Guest)", url: 'https://example.org/blog/authors/obrien-guest/' },
  ]);
  for (const name of ['spaced', 'hyphenated']) {
    assert.deepEqual(bylineAuthors(read(directory, `posts/${name}/index.html`)).map(author => author.link), ['/blog/authors/mixed-writer/'], name);
  }
  assert.deepEqual(bylineAuthors(read(directory, 'posts/initials/index.html')).map(author => author.link), ['/blog/authors/j.-k.-writer/', '/blog/authors/gnu.org/', '/blog/authors/gnu/']);
  const duoLink = name => bylineAuthors(read(directory, `posts/${name}/index.html`))[0].link;
  assert.equal(duoLink('duo-spaced'), '/blog/authors/duo-team/');
  assert.equal(duoLink('duo-hyphenated'), '/blog/authors/duo-team/');
  assert.notEqual(duoLink('ampersand'), '/blog/authors/duo-team/');
  // Not a term of its own: "author" links the term of the same spelling, not "Duo & Team".
  assert.equal(duoLink('duo-single'), '/blog/authors/duo-team/');
  // A configured publisher wins over the authors.
  assert.equal(schema(html).publisher.name, 'Example Media');
  // "author" is no term of the taxonomy.
  assert.deepEqual(bylineAuthors(read(directory, 'posts/single/index.html')).map(author => author.link), [undefined]);
});

test('"authors" of params.page does not replace "author" of the front matter', () => {
  const directory = site('[params.page]\nauthors = ["alice"]', {
    'default.md': '',
    'own.md': 'author: bob\n',
    'list.md': 'authors: [carol]\n',
  });
  const { status, output } = build(directory, '--panicOnWarning');
  assert.equal(status, 0, output);
  const page = name => read(directory, `posts/${name}/index.html`);
  assert.deepEqual(schema(page('default')).author, alicePerson);
  assert.deepEqual(schema(page('own')).author, bobPerson);
  assert.equal(schema(page('own')).publisher.name, 'Bob');
  assert.deepEqual(schema(page('list')).author, carolPerson);
});

test('deprecated author front matter warns once per build', () => {
  const directory = site('', {
    'link-1.md': 'author: Guest\nauthorLink: https://guest.example/\n',
    'link-2.md': 'author: Guest\nauthorLink: https://guest.example/\n',
    'avatar.md': 'author: Guest\nauthorAvatar: images/alice.svg\n',
    // Ignored with "authors", but still warned about.
    'ignored.md': 'authors: [bob]\nauthorLink: https://ignored.example/\n',
    'list.md': 'author: [Ann, Ben]\n',
  });
  const { status, output } = build(directory);
  assert.equal(status, 0, output);
  const warnings = text => output.split(text).length - 1;
  assert.equal(warnings('"authorLink" in the front matter is deprecated since v0.4.3 and will be removed in v0.5.0.'), 1, output);
  assert.equal(warnings('"authorAvatar" in the front matter is deprecated since v0.4.3 and will be removed in v0.5.0.'), 1, output);
  assert.equal(warnings('"author" in the front matter is one author.'), 1, output);
  for (const id of ['loveit-deprecated-front-matter-authorlink', 'loveit-deprecated-front-matter-authoravatar', 'loveit-author-list']) {
    assert.match(output, new RegExp(id), id);
  }
  // Until the removal, they are still the link and the avatar of the one author.
  const link = read(directory, 'posts/link-1/index.html');
  assert.deepEqual(bylineAuthors(link), [{ tag: 'a', link: 'https://guest.example/', avatar: undefined, icon: true, name: 'Guest' }]);
  assert.deepEqual(schema(link).author, { '@type': 'Person', name: 'Guest', url: 'https://guest.example/' });
  assert.equal(bylineAuthors(read(directory, 'posts/avatar/index.html'))[0].avatar, '/blog/images/alice.svg');
  assert.deepEqual(schema(read(directory, 'posts/ignored/index.html')).author, bobPerson);
  // A list in "author" is shown as before, as one author.
  assert.deepEqual(bylineAuthors(read(directory, 'posts/list/index.html')).map(author => author.name), ['[Ann Ben]']);

  // The site configuration warns about params.page.authorLink and params.page.authorAvatar.
  const config = site('[params.page]\nauthorLink = "staff/"\nauthorAvatar = "images/site.svg"', { 'post.md': '' });
  const result = build(config);
  assert.equal(result.status, 0, result.output);
  assert.match(result.output, /loveit-deprecated-params-page-authorlink/);
  assert.match(result.output, /loveit-deprecated-params-page-authoravatar/);
});
