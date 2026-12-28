import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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
  'about/index.md': 'title: About\ndate: 2025-01-04\ndescription: Who writes here\nimages: [https://cdn.example.com/about.jpg]\nseo:\n  schemaType: ProfilePage\n',
  'contact.md': 'title: Contact\ndate: 2025-01-05\nseo:\n  schemaType: ContactPage\n',
  // A list of nodes keeps the case of its keys.
  'app/index.md': [
    'title: App',
    'date: 2025-01-06',
    'seo:',
    '  schema:',
    '    - "@type": SoftwareApplication',
    '      name: App',
    '      applicationCategory: DeveloperApplication',
    '      sameAs: [https://code.example.com/app]',
    '      author: {"@id": "https://example.org/blog/#person"}',
    '    - "@type": Event',
    '      "@id": https://example.org/blog/app/#launch',
    '      name: Launch',
    '',
  ].join('\n'),
};

// config follows [params.author]; top comes before it.
const build = (site, files, config = [], top = []) => {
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
    ...top,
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
      { '@type': 'Person', ...person, name: 'Site Author', alternateName: 'SA', image: 'https://cdn.example.com/me.jpg' },
      { '@type': 'WebSite', ...website, url: base, name: 'Site', inLanguage: 'en', author: person, publisher: person },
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

    // Open Graph agrees with the JSON-LD: only a post is an article.
    const ogType = file => read(file).match(/<meta property="?og:type"? content="?([^"\s>]*)/)?.[1];
    for (const file of ['posts/first/index.html', 'notes/typed/index.html']) {
      assert.equal(ogType(file), 'article', file);
    }
    for (const file of ['about/index.html', 'app/index.html', 'contact/index.html', 'index.html', 'posts/index.html']) {
      assert.equal(ogType(file), 'website', file);
      assert.doesNotMatch(read(file), /property="?article:/, file);
    }

    // seo.schemaType: a ProfilePage is about the site author.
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
    // Paginated list breadcrumbs point to the current page of the list, not page 1.
    const page2Crumbs = node(read('posts/page/2/index.html'), 'BreadcrumbList');
    assert.equal(page2Crumbs['@id'], `${base}posts/page/2/#breadcrumb`);
    assert.equal(page2Crumbs.itemListElement.at(-1).item, `${base}posts/page/2/`);
  } finally {
    rmSync(site, { recursive: true, force: true });
  }
});

test('seo.schema and seo.schemaType warn where they do not work', async () => {
  const { binary } = await getHugo();
  const site = mkdtempSync(path.join(os.tmpdir(), 'loveit-structured-data-'));
  try {
    build(site, {
      'map.md': 'title: Map\nseo:\n  schema:\n    "@type": SoftwareApplication\n',
      'empty-map.md': 'title: Empty Map\nseo:\n  schema: {}\n',
      'scalar.md': 'title: Scalar\nseo:\n  schema: Foo\n',
      'bool.md': 'title: Bool\nseo:\n  schema: false\n',
      'zero.md': 'title: Zero\nseo:\n  schema: 0\n',
      'empty-list.md': 'title: Empty List\nseo:\n  schema: []\n',
      'posts/typed.md': 'title: Typed\ntags: [one]\nseo:\n  schemaType: AboutPage\n',
      // A map that cascade gives to pages without a file, such as the taxonomy pages.
      '_index.md': 'title: Site\ncascade:\n  seo:\n    schema:\n      "@type": Thing\n',
    });
    const result = spawnSync(binary, ['--source', site, '--environment', 'production', '--noBuildLock'], { cwd: site, env: toolEnv, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    const output = result.stdout + result.stderr;
    for (const page of ['/map', '/empty-map', '/scalar', '/bool', '/zero', '/tags']) {
      assert.match(output, new RegExp(`"${page}": "seo.schema" in the front matter must be a list of nodes`), page);
    }
    assert.doesNotMatch(output, /"\/empty-list": "seo.schema"/);
    assert.match(output, /"\/posts\/typed": "seo.schemaType" has no effect on a post or a list page/);
    const read = file => graph(readFileSync(path.join(site, 'public', file), 'utf8'));
    assert.equal(read('scalar/index.html').length, 4);
    assert.equal(read('tags/index.html').length, 4);
    assert.equal(read('posts/typed/index.html').find(node => node['@type'] === 'BlogPosting')['@id'], `${base}posts/typed/#article`);
  } finally {
    rmSync(site, { recursive: true, force: true });
  }
});

test('breadcrumbs: translated section names, linkTitle, no page that is not rendered', async () => {
  const { binary } = await getHugo();
  const site = mkdtempSync(path.join(os.tmpdir(), 'loveit-structured-data-'));
  try {
    build(site, {
      'about.md': 'title: About\n',
      'untitled.md': 'description: No title\n',
      'posts/first.md': 'title: First\n',
      'posts/_index.md': 'description: No title\n',
      'docs/_index.md': 'title: Documentation\nlinkTitle: Docs\n',
      'docs/guide.md': 'title: Guide\n',
      'hidden/_index.md': 'title: Hidden\nbuild:\n  render: never\n  list: always\n',
      'hidden/inner.md': 'title: Inner\n',
    }, [], ['defaultContentLanguage = "zh-cn"']);
    const result = spawnSync(binary, ['--source', site, '--environment', 'production', '--noBuildLock', '--panicOnWarning'], { cwd: site, env: toolEnv, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    const crumbs = file => node(readFileSync(path.join(site, 'public', file), 'utf8'), 'BreadcrumbList').itemListElement.map(item => [item.position, item.name, item.item.replace(base, '/')]);
    assert.deepEqual(crumbs('untitled/index.html'), [[1, '首页', '/'], [2, '/untitled', '/untitled/']]);
    assert.deepEqual(crumbs('posts/first/index.html'), [[1, '首页', '/'], [2, '文章', '/posts/'], [3, 'First', '/posts/first/']]);
    assert.deepEqual(crumbs('docs/guide/index.html'), [[1, '首页', '/'], [2, 'Docs', '/docs/'], [3, 'Guide', '/docs/guide/']]);
    assert.deepEqual(crumbs('hidden/inner/index.html'), [[1, '首页', '/'], [2, 'Inner', '/hidden/inner/']]);
    // A home page that is not rendered: no breadcrumb to it, a top-level page omits BreadcrumbList, and the WebSite keeps the root URL.
    writeFileSync(path.join(site, 'content/_index.md'), '---\nbuild:\n  render: never\n---\n');
    const again = spawnSync(binary, ['--source', site, '--environment', 'production', '--noBuildLock', '--panicOnWarning', '--cleanDestinationDir'], { cwd: site, env: toolEnv, encoding: 'utf8' });
    assert.equal(again.status, 0, again.stderr);
    assert.deepEqual(crumbs('posts/first/index.html'), [[1, '文章', '/posts/'], [2, 'First', '/posts/first/']]);
    const hiddenHomeAbout = readFileSync(path.join(site, 'public/about/index.html'), 'utf8');
    assert.equal(node(hiddenHomeAbout, 'BreadcrumbList'), undefined);
    assert.equal(page(hiddenHomeAbout).breadcrumb, undefined);
    assert.equal(node(readFileSync(path.join(site, 'public/posts/first/index.html'), 'utf8'), 'WebSite')['@id'], `${base}#website`);
  } finally {
    rmSync(site, { recursive: true, force: true });
  }
});

test('the WebSite has the publisher of the site, a post may have its own', async () => {
  const { binary } = await getHugo();
  const site = mkdtempSync(path.join(os.tmpdir(), 'loveit-structured-data-'));
  try {
    build(site, {
      'posts/own/index.md': 'title: Own\nseo:\n  publisher:\n    name: Post Media\n    logoUrl: logo.svg\n',
      'posts/plain.md': 'title: Plain\n',
      // The logo of the site publisher is a resource of the home page bundle.
      '_index.md': 'resources:\n  - src: brand.svg\n    name: site-logo\n',
    }, [
      '[params.home.profile]',
      'enable = false',
      'avatarURL = "https://cdn.example.com/me.jpg"',
      '[params.page.seo.publisher]',
      'name = "Site Media"',
      'logoUrl = "site-logo"',
    ]);
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"><rect width="1" height="1"/></svg>';
    writeFileSync(path.join(site, 'content/posts/own/logo.svg'), svg);
    writeFileSync(path.join(site, 'content/brand.svg'), svg);
    // A file of assets/ with the same name does not win over the home page bundle.
    mkdirSync(path.join(site, 'assets'), { recursive: true });
    writeFileSync(path.join(site, 'assets/site-logo'), svg);
    const result = spawnSync(binary, ['--source', site, '--environment', 'production', '--noBuildLock', '--panicOnWarning'], { cwd: site, env: toolEnv, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    const read = file => readFileSync(path.join(site, 'public', file), 'utf8');
    // A hidden home profile does not supply the image of the site author.
    assert.equal(graph(read('index.html'))[0].image, undefined);
    assert.equal(graph(read('posts/plain/index.html'))[0].image, undefined);
    const sitePublisher = { '@type': 'Organization', name: 'Site Media', logo: { '@type': 'ImageObject', url: `${base}brand.svg` } };
    for (const file of ['index.html', 'posts/own/index.html', 'posts/plain/index.html']) {
      assert.deepEqual(node(read(file), 'WebSite').publisher, sitePublisher, file);
    }
    assert.deepEqual(node(read('posts/plain/index.html'), 'BlogPosting').publisher, sitePublisher);
    assert.deepEqual(node(read('posts/own/index.html'), 'BlogPosting').publisher, { '@type': 'Organization', name: 'Post Media', logo: { '@type': 'ImageObject', url: `${base}posts/own/logo.svg` } });
  } finally {
    rmSync(site, { recursive: true, force: true });
  }
});
