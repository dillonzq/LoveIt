import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const schema = html => JSON.parse(html.match(/<script type="?application\/ld\+json"?>(.*?)<\/script>/s)[1]);
const authorLinks = html => [...html.matchAll(/<link rel="?author"? href=(?:"([^"]*)"|([^\s>]*))/g)].map(match => match[1] ?? match[2]);
const bylineLink = html => html.match(/<a href=(?:"([^"]*)"|([^\s>]*))[^>]*class="?author"?/).slice(1).find(Boolean);
const footerLink = html => html.match(/<span class="?author"? itemprop="?copyrightHolder"?>&nbsp;<a href=(?:"([^"]*)"|([^\s>]*))/).slice(1).find(Boolean);

const posts = {
  'site.md': '',
  // The site author named again is the same Person.
  'named.md': 'author: Site Author\n',
  // Another author is a Person of its own, without the profiles of the site author.
  'guest.md': 'author: Guest\n',
  'linked-guest.md': 'author: Guest\nauthorLink: https://guest.example.com/\n',
  // A relative authorLink resolves against the page, as in the byline.
  'relative-guest.md': 'author: Guest\nauthorLink: profile/\n',
  // The name of the site author with a link of another person is not the Person of the site.
  'namesake.md': 'author: Site Author\nauthorLink: https://namesake.example/\n',
  // An authorLink to the link of the site author keeps the Person of the site.
  'same-link.md': 'author: Site Author\nauthorLink: /blog/about/\n',
};

function build(site, author) {
  const write = (file, content) => {
    const target = path.join(site, 'content', file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, content);
  };
  for (const [file, frontMatter] of Object.entries(posts)) {
    write(`posts/${file}`, `---\ntitle: ${file}\ndate: 2025-01-01\n${frontMatter}---\n\nText.\n`);
    write(`posts/${file.replace('.md', '.de.md')}`, `---\ntitle: ${file}\ndate: 2025-01-01\n${frontMatter}---\n\nText.\n`);
  }
  writeFileSync(path.join(site, 'hugo.toml'), [
    'baseURL = "https://example.org/blog/"',
    // authorLink is deprecated, but still works until it is removed.
    'ignoreLogs = ["loveit-deprecated-front-matter-authorlink", "loveit-deprecated-params-page-authorlink"]',
    `theme = ${JSON.stringify(path.basename(root))}`,
    `themesDir = ${JSON.stringify(path.dirname(root))}`,
    'defaultContentLanguage = "en"',
    '[languages.en]',
    'weight = 1',
    '[languages.de]',
    'weight = 2',
    '[params.author]',
    author,
  ].join('\n'));
}

const variants = {
  full: {
    config: [
      'name = "Site Author"',
      'link = "about/"',
      'jobTitle = "Platform Engineer"',
      'sameAs = ["https://github.com/someone", "", "https://social.example/@someone"]',
    ].join('\n'),
    person: {
      '@type': 'Person',
      '@id': 'https://example.org/blog/#person',
      name: 'Site Author',
      url: 'https://example.org/blog/about/',
      jobTitle: 'Platform Engineer',
      sameAs: ['https://github.com/someone', 'https://social.example/@someone'],
    },
    // A relative link of the site resolves against baseURL, on every page.
    link: 'https://example.org/blog/about/',
    href: () => '/blog/about/',
  },
  // One profile can be written as a string; a link elsewhere is kept as it is.
  single: {
    config: 'name = "Site Author"\nlink = "https://someone.example/"\nsameAs = "https://github.com/someone"\n',
    person: {
      '@type': 'Person',
      '@id': 'https://example.org/blog/#person',
      name: 'Site Author',
      url: 'https://someone.example/',
      sameAs: ['https://github.com/someone'],
    },
    link: 'https://someone.example/',
    href: () => 'https://someone.example/',
  },
  // A protocol-relative link takes the scheme of baseURL.
  protocol: {
    config: 'name = "Site Author"\nlink = "//someone.example/about/"\n',
    person: { '@type': 'Person', '@id': 'https://example.org/blog/#person', name: 'Site Author', url: 'https://someone.example/about/' },
    link: 'https://someone.example/about/',
    href: () => '//someone.example/about/',
  },
  // The query and the fragment are kept as written.
  query: {
    config: 'name = "Site Author"\nlink = "/blog/about/?next=https://profile.example/#me"\n',
    person: { '@type': 'Person', '@id': 'https://example.org/blog/#person', name: 'Site Author', url: 'https://example.org/blog/about/?next=https://profile.example/#me' },
    link: 'https://example.org/blog/about/?next=https://profile.example/#me',
    href: () => '/blog/about/?next=https://profile.example/#me',
  },
  // A relative link keeps its empty path segments and its query.
  segments: {
    config: 'name = "Site Author"\nlink = "profiles//alice/?next=https://profile.example/"\n',
    person: { '@type': 'Person', '@id': 'https://example.org/blog/#person', name: 'Site Author', url: 'https://example.org/blog/profiles//alice/?next=https://profile.example/' },
    link: 'https://example.org/blog/profiles//alice/?next=https://profile.example/',
    href: () => '/blog/profiles//alice/?next=https://profile.example/',
  },
  // An absolute link on the host of the site is kept as written.
  'same-host': {
    config: 'name = "Site Author"\nlink = "https://example.org/blog/profiles//alice/"\n',
    person: { '@type': 'Person', '@id': 'https://example.org/blog/#person', name: 'Site Author', url: 'https://example.org/blog/profiles//alice/' },
    link: 'https://example.org/blog/profiles//alice/',
    href: () => 'https://example.org/blog/profiles//alice/',
  },
  // The author of params.page is the author of the posts, not of the site: the home page keeps the site author.
  staff: {
    config: 'name = "Site Author"\nlink = "about/"\n[params.page]\nauthor = "Staff"\nauthorLink = "staff/"\n',
    person: { '@type': 'Person', '@id': 'https://example.org/blog/#person', name: 'Site Author', url: 'https://example.org/blog/about/' },
    link: 'https://example.org/blog/about/',
    href: () => '/blog/about/',
    posts: [],
  },
  plain: {
    config: 'name = "Site Author"\n',
    person: { '@type': 'Person', '@id': 'https://example.org/blog/#person', name: 'Site Author' },
    link: undefined,
    // Without a link, the byline and the footer link the home page of the language.
    href: prefix => `/blog/${prefix}`,
  },
};

test('the site author is one Person in the structured data and the author link', async () => {
  const { binary } = await getHugo();
  const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-person-'));
  try {
    for (const [variant, { config, person, link, href, posts: own = ['site', 'named'] }] of Object.entries(variants)) {
      const site = path.join(temporary, variant);
      build(site, config);
      const result = spawnSync(binary, ['--source', site, '--environment', 'production', '--noBuildLock', '--panicOnWarning'], { cwd: site, env: toolEnv, encoding: 'utf8' });
      assert.equal(result.status, 0, result.stderr);
      const read = file => readFileSync(path.join(site, 'public', file), 'utf8');
      const label = name => `${name} (${variant})`;

      // The same Person, with the same @id, in every language.
      for (const prefix of ['', 'de/']) {
        const home = read(`${prefix}index.html`);
        assert.equal(schema(home)['@type'], 'WebSite', label(`${prefix}home`));
        assert.deepEqual(schema(home).author, person, label(`${prefix}home`));
        assert.deepEqual(authorLinks(home), link ? [link] : [], label(`${prefix}home`));
        assert.equal(footerLink(home), href(prefix), label(`${prefix}home footer`));
        for (const name of own) {
          const html = read(`${prefix}posts/${name}/index.html`);
          assert.deepEqual(schema(html).author, person, label(`${prefix}${name}`));
          assert.deepEqual(authorLinks(html), link ? [link] : [], label(`${prefix}${name}`));
          assert.equal(bylineLink(html), href(prefix), label(`${prefix}${name} byline`));
          assert.equal(footerLink(html), href(prefix), label(`${prefix}${name} footer`));
        }
      }

      // The posts below take the author and the authorLink of params.page in this variant.
      if (variant === 'staff') continue;

      // Another author gets neither the Person nor the link of the site author, but a link of its own.
      const guest = read('posts/guest/index.html');
      assert.deepEqual(schema(guest).author, { '@type': 'Person', name: 'Guest' }, label('guest'));
      assert.deepEqual(authorLinks(guest), [], label('guest'));
      const linkedGuest = read('posts/linked-guest/index.html');
      const guestPerson = { '@type': 'Person', name: 'Guest', url: 'https://guest.example.com/' };
      assert.deepEqual(schema(linkedGuest).author, guestPerson, label('linked-guest'));
      assert.deepEqual(authorLinks(linkedGuest), [guestPerson.url], label('linked-guest'));
      // The byline keeps a relative authorLink as written, so the browser resolves it against the page.
      for (const prefix of ['', 'de/']) {
        const relativeGuest = read(`${prefix}posts/relative-guest/index.html`);
        const url = `https://example.org/blog/${prefix}posts/relative-guest/profile/`;
        assert.deepEqual(schema(relativeGuest).author, { '@type': 'Person', name: 'Guest', url }, label(`${prefix}relative-guest`));
        assert.deepEqual(authorLinks(relativeGuest), [url], label(`${prefix}relative-guest`));
        assert.equal(bylineLink(relativeGuest), 'profile/', label(`${prefix}relative-guest byline`));
      }
      if (variant === 'full') {
        const sameLink = read('posts/same-link/index.html');
        assert.deepEqual(schema(sameLink).author, person, label('same-link'));
        assert.deepEqual(authorLinks(sameLink), [link], label('same-link'));
      }
      const namesake = read('posts/namesake/index.html');
      assert.deepEqual(schema(namesake).author, { '@type': 'Person', name: 'Site Author', url: 'https://namesake.example/' }, label('namesake'));
      assert.deepEqual(authorLinks(namesake), ['https://namesake.example/'], label('namesake'));
    }
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
});
