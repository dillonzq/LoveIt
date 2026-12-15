import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const schemas = html => [...html.matchAll(/<script type="?application\/ld\+json"?>(.*?)<\/script>/gs)].map(match => JSON.parse(match[1]));

const pages = {
  'posts/first.md': 'title: First\ndate: 2025-01-02\ntags: [one]\ncategories: [news]\n',
  'posts/second.md': 'title: Second\ndate: 2025-01-01\n',
  // A page of type "posts" outside the posts section is a post too, as on the home page.
  'notes/typed.md': 'title: Typed\ndate: 2025-01-03\ntype: posts\n',
  'about/index.md': 'title: About\ndate: 2025-01-04\ndescription: Who writes here\nimages: [https://cdn.example.com/about.jpg]\n',
};

test('only posts are a BlogPosting, other pages a WebPage and lists a CollectionPage', async () => {
  const { binary } = await getHugo();
  const site = mkdtempSync(path.join(os.tmpdir(), 'loveit-structured-data-'));
  try {
    for (const [file, frontMatter] of Object.entries(pages)) {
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
      '[params.section]',
      'paginate = 1',
    ].join('\n'));
    const result = spawnSync(binary, ['--source', site, '--environment', 'production', '--noBuildLock', '--panicOnWarning'], { cwd: site, env: toolEnv, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    const read = file => {
      const found = schemas(readFileSync(path.join(site, 'public', file), 'utf8'));
      assert.equal(found.length, 1, `${file}: one JSON-LD script`);
      return found[0];
    };

    assert.equal(read('index.html')['@type'], 'WebSite');
    for (const file of ['posts/first/index.html', 'notes/typed/index.html']) {
      assert.equal(read(file)['@type'], 'BlogPosting', file);
    }

    const about = read('about/index.html');
    assert.deepEqual(about, {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'About',
      url: 'https://example.org/blog/about/',
      inLanguage: 'en',
      description: 'Who writes here',
      datePublished: '2025-01-04T00:00:00+00:00',
      dateModified: '2025-01-04T00:00:00+00:00',
      // A remote image is an ImageObject too.
      primaryImageOfPage: { '@type': 'ImageObject', url: 'https://cdn.example.com/about.jpg' },
    });

    for (const [file, name] of [['posts/index.html', 'Posts'], ['posts/page/2/index.html', 'Posts'], ['tags/index.html', 'Tags'], ['tags/one/index.html', 'One'], ['categories/news/index.html', 'News']]) {
      assert.deepEqual(read(file), {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name,
        // Each page of a paginated list is its own URL, as in the canonical link.
        url: `https://example.org/blog/${file.replace('index.html', '')}`,
        inLanguage: 'en',
      }, file);
    }
  } finally {
    rmSync(site, { recursive: true, force: true });
  }
});
