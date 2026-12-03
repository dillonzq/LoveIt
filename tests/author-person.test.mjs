import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const schema = html => JSON.parse(html.match(/<script type="?application\/ld\+json"?>(.*?)<\/script>/s)[1]);
const authorLinks = html => [...html.matchAll(/<link rel="?author"? href=(?:"([^"]*)"|([^\s>]*))/g)].map(match => match[1] ?? match[2]);

const posts = {
  'site.md': '',
  // The site author named again is the same Person.
  'named.md': 'author: Site Author\n',
  // Another author is a Person of its own, without the profiles of the site author.
  'guest.md': 'author: Guest\n',
  'linked-guest.md': 'author: Guest\nauthorLink: https://guest.example.com/\n',
  // A relative link is written as in the byline, so that it resolves against the page the same way.
  'relative-guest.md': 'author: Guest\nauthorLink: profile/\n',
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
    // The JSON-LD resolves the link against baseURL; the link tag is written as in the byline.
    link: 'about/',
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
  },
  plain: {
    config: 'name = "Site Author"\n',
    person: { '@type': 'Person', '@id': 'https://example.org/blog/#person', name: 'Site Author' },
    link: undefined,
  },
};

test('the site author is one Person in the structured data and the author link', async () => {
  const { binary } = await getHugo();
  const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-person-'));
  try {
    for (const [variant, { config, person, link }] of Object.entries(variants)) {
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
        for (const name of ['site', 'named']) {
          const html = read(`${prefix}posts/${name}/index.html`);
          assert.deepEqual(schema(html).author, person, label(`${prefix}${name}`));
          assert.deepEqual(authorLinks(html), link ? [link] : [], label(`${prefix}${name}`));
        }
      }

      // Another author gets neither the Person nor the link of the site author.
      const guest = read('posts/guest/index.html');
      assert.deepEqual(schema(guest).author, { '@type': 'Person', name: 'Guest' }, label('guest'));
      assert.deepEqual(authorLinks(guest), [], label('guest'));
      const linkedGuest = read('posts/linked-guest/index.html');
      assert.deepEqual(schema(linkedGuest).author, { '@type': 'Person', name: 'Guest' }, label('linked-guest'));
      assert.deepEqual(authorLinks(linkedGuest), ['https://guest.example.com/'], label('linked-guest'));
      const relativeGuest = read('posts/relative-guest/index.html');
      assert.deepEqual(authorLinks(relativeGuest), ['profile/'], label('relative-guest'));
      assert.match(relativeGuest, /<a href="?profile\/"?[^>]*rel="?author"?/, label('relative-guest'));
    }
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
});
