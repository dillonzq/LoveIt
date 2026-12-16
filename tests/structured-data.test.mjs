import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { graph, main, node, page } from './json-ld.mjs';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const pages = {
  'posts/first.md': 'title: First\ndate: 2025-01-02\ntags: [one]\ncategories: [news]\n',
  'posts/second.md': 'title: Second\ndate: 2025-01-01\n',
  // A page of type "posts" outside the posts section is a post too, as on the home page.
  'notes/typed.md': 'title: Typed\ndate: 2025-01-03\ntype: posts\n',
  'about/index.md': 'title: About\ndate: 2025-01-04\ndescription: Who writes here\nimages: [https://cdn.example.com/about.jpg]\nschemaType: ProfilePage\n',
  'contact.md': 'title: Contact\ndate: 2025-01-05\nschemaType: ContactPage\n',
  // A list of nodes keeps the case of its keys.
  'app/index.md': [
    'title: App',
    'date: 2025-01-06',
    'schema:',
    '  - "@type": SoftwareApplication',
    '    name: App',
    '    applicationCategory: DeveloperApplication',
    '    sameAs: [https://code.example.com/app]',
    '    author: {"@id": "https://example.org/blog/#person"}',
    '  - "@type": Event',
    '    "@id": https://example.org/blog/app/#launch',
    '    name: Launch',
    '',
  ].join('\n'),
};

const build = (site, files, config = []) => {
  for (const [file, frontMatter] of Object.entries(files)) {
    const target = path.join(site, 'content', file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, `---\n${frontMatter}---\n\nText.\n`);
  }
  writeFileSync(path.join(site, 'hugo.toml'), [
    'baseURL = "https://example.org/blog/"',
    'title = "Site"',
    `theme = ${JSON.stringify(path.basename(root))}`,
    `themesDir = ${JSON.stringify(path.dirname(root))}`,
    '[params.author]',
    'name = "Site Author"',
    ...config,
  ].join('\n'));
};

const base = 'https://example.org/blog/';
const person = { '@id': `${base}#person` };
const website = { '@id': `${base}#website` };

test('one linked JSON-LD graph: Person, WebSite, BreadcrumbList, the page, a BlogPosting for a post', async () => {
  const { binary } = await getHugo();
  const site = mkdtempSync(path.join(os.tmpdir(), 'loveit-structured-data-'));
  try {
    build(site, pages, [
      'alternateName = "SA"',
      'knowsAbout = ["Go", "Hugo"]',
      '[params.home.profile]',
      'avatarURL = "https://cdn.example.com/me.jpg"',
      '[params.section]',
      'paginate = 1',
      '[outputs]',
      'page = ["html", "markdown"]',
    ]);
    const result = spawnSync(binary, ['--source', site, '--environment', 'production', '--noBuildLock', '--panicOnWarning'], { cwd: site, env: toolEnv, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    const read = file => readFileSync(path.join(site, 'public', file), 'utf8');

    // The site author and the site on every page; the avatar of the home profile is the image of the site author.
    const home = read('index.html');
    assert.deepEqual(graph(home).slice(0, 2), [
      { '@type': 'Person', ...person, name: 'Site Author', alternateName: 'SA', knowsAbout: ['Go', 'Hugo'], image: 'https://cdn.example.com/me.jpg' },
      { '@type': 'WebSite', ...website, url: base, name: 'Site', inLanguage: 'en', description: 'This is my cool site', author: person, publisher: person },
    ]);
    assert.deepEqual(graph(read('about/index.html')).slice(0, 2), graph(home).slice(0, 2));

    // The home page lists the posts.
    assert.deepEqual(page(home), {
      '@type': 'CollectionPage',
      '@id': base,
      url: base,
      name: 'Site',
      isPartOf: graph(home)[1],
      inLanguage: 'en',
      about: graph(home)[0],
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, url: `${base}notes/typed/`, name: 'Typed' },
          { '@type': 'ListItem', position: 2, url: `${base}posts/first/`, name: 'First' },
          { '@type': 'ListItem', position: 3, url: `${base}posts/second/`, name: 'Second' },
        ],
      },
    });
    assert.equal(node(home, 'BreadcrumbList'), undefined);

    // A post: its page, breadcrumbs and the BlogPosting, which links the Markdown of the post.
    const first = read('posts/first/index.html');
    assert.deepEqual(graph(first).slice(2), [
      {
        '@type': 'BreadcrumbList',
        '@id': `${base}posts/first/#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: base },
          { '@type': 'ListItem', position: 2, name: 'Posts', item: `${base}posts/` },
          { '@type': 'ListItem', position: 3, name: 'First', item: `${base}posts/first/` },
        ],
      },
      { '@type': 'WebPage', '@id': `${base}posts/first/`, url: `${base}posts/first/`, name: 'First', isPartOf: website, inLanguage: 'en', breadcrumb: { '@id': `${base}posts/first/#breadcrumb` } },
      {
        '@type': 'BlogPosting',
        '@id': `${base}posts/first/#article`,
        url: `${base}posts/first/`,
        headline: 'First',
        mainEntityOfPage: { '@id': `${base}posts/first/` },
        isPartOf: website,
        genre: 'posts',
        wordCount: 1,
        datePublished: '2025-01-02T00:00:00+00:00',
        dateModified: '2025-01-02T00:00:00+00:00',
        inLanguage: 'en',
        keywords: 'one',
        articleSection: ['news'],
        encoding: { '@type': 'MediaObject', encodingFormat: 'text/markdown', contentUrl: `${base}posts/first/index.md` },
        author: person,
        // Without seo.publisher, the publisher is the author, not an Organization.
        publisher: person,
      },
    ]);
    assert.equal(main(read('notes/typed/index.html'))['@type'], 'BlogPosting');

    // schemaType: a ProfilePage is about the site author.
    assert.deepEqual(page(read('about/index.html')), {
      '@type': 'ProfilePage',
      '@id': `${base}about/`,
      url: `${base}about/`,
      name: 'About',
      isPartOf: graph(home)[1],
      inLanguage: 'en',
      description: 'Who writes here',
      mainEntity: graph(home)[0],
      breadcrumb: node(read('about/index.html'), 'BreadcrumbList'),
      datePublished: '2025-01-04T00:00:00+00:00',
      dateModified: '2025-01-04T00:00:00+00:00',
      // A remote image is an ImageObject too.
      primaryImageOfPage: { '@type': 'ImageObject', url: 'https://cdn.example.com/about.jpg' },
    });
    assert.equal(page(read('contact/index.html'))['@type'], 'ContactPage');

    // The nodes of the front matter: the first is the main entity of the page.
    const app = read('app/index.html');
    assert.deepEqual(graph(app).slice(4), [
      { '@type': 'SoftwareApplication', '@id': `${base}app/#schema-1`, name: 'App', applicationCategory: 'DeveloperApplication', sameAs: ['https://code.example.com/app'], author: person },
      { '@type': 'Event', '@id': `${base}app/#launch`, name: 'Launch' },
    ]);
    assert.deepEqual(graph(app)[3].mainEntity, { '@id': `${base}app/#schema-1` });

    // Lists: each page of a paginated list is its own URL and lists its own posts.
    for (const [file, name, items] of [
      ['posts/index.html', 'Posts', [[1, 'posts/first/']]],
      ['posts/page/2/index.html', 'Posts', [[2, 'posts/second/']]],
      ['tags/index.html', 'Tags'],
      ['tags/one/index.html', 'One', [[1, 'posts/first/']]],
      ['categories/news/index.html', 'News', [[1, 'posts/first/']]],
    ]) {
      const list = page(read(file));
      assert.equal(list['@type'], 'CollectionPage', file);
      assert.equal(list.name, name, file);
      assert.equal(list.url, `${base}${file.replace('index.html', '')}`, file);
      assert.deepEqual(list.mainEntity?.itemListElement.map(item => [item.position, item.url.replace(base, '')]), items, file);
    }
  } finally {
    rmSync(site, { recursive: true, force: true });
  }
});

test('a "schema" map in the front matter warns, because Hugo writes its keys in lower case', async () => {
  const { binary } = await getHugo();
  const site = mkdtempSync(path.join(os.tmpdir(), 'loveit-structured-data-'));
  try {
    build(site, { 'app.md': 'title: App\nschema:\n  "@type": SoftwareApplication\n  applicationCategory: DeveloperApplication\n' });
    const result = spawnSync(binary, ['--source', site, '--environment', 'production', '--noBuildLock'], { cwd: site, env: toolEnv, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout + result.stderr, /"schema" in the front matter must be a list of nodes/);
    assert.equal(graph(readFileSync(path.join(site, 'public/app/index.html'), 'utf8')).length, 4);
  } finally {
    rmSync(site, { recursive: true, force: true });
  }
});

test('the image of the site author: the avatar of the author, else the home profile as it shows it', async () => {
  const { binary } = await getHugo();
  const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-structured-data-'));
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"><rect width="1" height="1"/></svg>';
  const personImage = (site, file = 'index.html') => graph(readFileSync(path.join(site, 'public', file), 'utf8'))[0].image;
  const run = (site, args = ['--panicOnWarning']) => {
    const result = spawnSync(binary, ['--source', site, '--environment', 'production', '--noBuildLock', ...args], { cwd: site, env: toolEnv, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
  };
  try {
    // Gravatar comes before avatarURL, as in the profile.
    const gravatar = path.join(temporary, 'gravatar');
    build(gravatar, { 'posts/first.md': 'title: First\n' }, ['[params.home.profile]', 'avatarURL = "https://cdn.example.com/me.jpg"', 'gravatarEmail = "me@example.org"']);
    run(gravatar);
    assert.equal(personImage(gravatar), `https://www.gravatar.com/avatar/${createHash('md5').update('me@example.org').digest('hex')}?s=240&d=mp`);

    // avatarURL may name a resource of the home page bundle.
    const bundle = path.join(temporary, 'bundle');
    build(bundle, { '_index.md': 'resources:\n  - src: face.svg\n    name: profile-avatar\n' }, ['[params.home.profile]', 'avatarURL = "profile-avatar"']);
    writeFileSync(path.join(bundle, 'content/face.svg'), svg);
    run(bundle);
    assert.deepEqual(personImage(bundle), { '@type': 'ImageObject', url: `${base}face.svg` });

    // The avatar of a post replaces the image of the site author, size included.
    const own = path.join(temporary, 'own');
    build(own, { 'posts/own/index.md': 'title: Own\nauthorAvatar: face.svg\n' }, ['avatar = "images/avatar.png"']);
    mkdirSync(path.join(own, 'assets/images'), { recursive: true });
    copyFileSync(path.join(root, 'exampleSite/assets/images/avatar.png'), path.join(own, 'assets/images/avatar.png'));
    writeFileSync(path.join(own, 'content/posts/own/face.svg'), svg);
    // authorAvatar is deprecated and warns.
    run(own, []);
    assert.deepEqual(personImage(own), { '@type': 'ImageObject', url: `${base}images/avatar.png`, width: 528, height: 560 });
    assert.deepEqual(personImage(own, 'posts/own/index.html'), { '@type': 'ImageObject', url: `${base}posts/own/face.svg` });
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
});
