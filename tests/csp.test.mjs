import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const policy = html => html.match(/<meta http-equiv="?Content-Security-Policy"? content="([^"]*)"/)?.[1]
  .replaceAll('&#39;', "'").replaceAll('&#43;', '+').replaceAll('&amp;', '&');

const site = `
contentSecurityPolicy = "default-src 'self'"
[params.security.csp]
default-src = ["'self'"]
script-src = ["'self'", "'unsafe-inline'"]
connect-src = "'self'  https://stats.example.org"
upgrade-insecure-requests = true
`;
const sitePolicy = "connect-src 'self' https://stats.example.org; default-src 'self'; script-src 'self' 'unsafe-inline'; upgrade-insecure-requests";

const cases = [
  { name: 'no policy', security: '', home: undefined, post: undefined },
  { name: 'static policy', security: "contentSecurityPolicy = \" default-src 'self' \"\n", home: "default-src 'self'", post: "default-src 'self'" },
  {
    name: 'static policy replaced by the page', security: "contentSecurityPolicy = \"default-src 'self'\"\n",
    frontMatter: "security:\n  contentSecurityPolicy: \"default-src 'self'; script-src 'self' 'wasm-unsafe-eval'\"\n",
    home: "default-src 'self'", post: "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'",
  },
  {
    name: 'page directives without site directives', security: "contentSecurityPolicy = \"default-src 'self'\"\n",
    frontMatter: 'security:\n  csp:\n    connect-src: ["https://api.example.com"]\n',
    home: "default-src 'self'", post: "default-src 'self'", warnings: [/security\.csp front matter of "\/posts\/post" is ignored/],
  },
  { name: 'directives over the static policy', security: site, home: sitePolicy, post: sitePolicy },
  {
    name: 'page extends directives', security: site,
    frontMatter: "security:\n  csp:\n    script-src: [\"'wasm-unsafe-eval'\", \"'self'\"]\n    connect-src: https://api.example.com\n    worker-src: [\"'self'\", \"blob:\"]\n",
    home: sitePolicy,
    post: "connect-src 'self' https://stats.example.org https://api.example.com; default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; upgrade-insecure-requests; worker-src 'self' blob:",
  },
  {
    name: 'page removes a directive', security: site,
    frontMatter: 'security:\n  csp:\n    upgrade-insecure-requests: false\n',
    home: sitePolicy, post: "connect-src 'self' https://stats.example.org; default-src 'self'; script-src 'self' 'unsafe-inline'",
  },
  {
    name: 'page policy over directives', security: site,
    frontMatter: "security:\n  contentSecurityPolicy: \"default-src 'none'\"\n  csp:\n    connect-src: [\"https://api.example.com\"]\n",
    home: sitePolicy, post: "default-src 'none'",
  },
  {
    name: 'invalid sources', security: `${site}frame-src = ["'self'", 1]\n`,
    frontMatter: "security:\n  csp:\n    connect-src: [\"https://api.example.com; script-src *\"]\n    img-src: \"self'\"\n",
    home: sitePolicy, post: sitePolicy,
    warnings: [/params\.security\.csp\.frame-src/, /security\.csp\.connect-src/, /security\.csp\.img-src/],
  },
  {
    name: 'quotes in the path of a source', security: site,
    frontMatter: "security:\n  csp:\n    connect-src: [\"https://api.example.com/O'Reilly/\"]\n    img-src: [\"'self\", \"https://img.example.com'/\"]\n",
    home: sitePolicy, post: sitePolicy.replace('stats.example.org;', "stats.example.org https://api.example.com/O'Reilly/;"),
    warnings: [/security\.csp\.img-src/],
  },
  {
    name: 'invalid maps', security: "csp = \"default-src 'self'\"\n", frontMatter: 'security:\n  csp: connect-src\n',
    home: undefined, post: undefined, warnings: [/params\.security\.csp must be a map/, /security\.csp front matter of "\/posts\/post" is ignored/],
  },
  {
    name: 'invalid directives keep the static policy', security: "contentSecurityPolicy = \"default-src 'none'\"\n[params.security.csp]\nscript-src = [1]\nimg-src = \"self'\"\nframe-src = false\n",
    frontMatter: 'security:\n  csp:\n    connect-src: ["https://api.example.com"]\n',
    home: "default-src 'none'", post: "default-src 'none'",
    warnings: [/params\.security\.csp\.script-src/, /params\.security\.csp\.img-src/, /has no valid directive/],
  },
  {
    name: 'unknown directives keep the static policy', security: "contentSecurityPolicy = \"default-src 'none'\"\n[params.security.csp]\ndefault_src = [\"'self'\"]\n",
    frontMatter: 'security:\n  csp:\n    connect_src: ["https://api.example.com"]\n',
    home: "default-src 'none'", post: "default-src 'none'",
    warnings: [/params\.security\.csp\.default_src is not a Content-Security-Policy directive/, /has no valid directive/],
  },
  {
    name: 'unknown page directive', security: site,
    frontMatter: 'security:\n  csp:\n    conect-src: ["https://api.example.com"]\n',
    home: sitePolicy, post: sitePolicy, warnings: [/security\.csp\.conect-src is not a Content-Security-Policy directive/],
  },
  {
    name: 'invalid map keeps the static policy', security: "contentSecurityPolicy = \"default-src 'none'\"\ncsp = \"invalid\"\n",
    home: "default-src 'none'", post: "default-src 'none'", warnings: [/params\.security\.csp must be a map/],
  },
];

test('Content-Security-Policy of the site and of a page', async () => {
  const { binary } = await getHugo();
  const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-csp-'));
  try {
    for (const { name, security, frontMatter = '', home: expectedHome, post: expectedPost, warnings = [] } of cases) {
      const directory = path.join(temporary, name.replaceAll(' ', '-'));
      mkdirSync(path.join(directory, 'content/posts'), { recursive: true });
      writeFileSync(path.join(directory, 'hugo.toml'), [
        'baseURL = "https://example.org/"',
        `theme = ${JSON.stringify(path.basename(root))}`,
        `themesDir = ${JSON.stringify(path.dirname(root))}`,
        '[params.security]',
        security,
      ].join('\n'));
      writeFileSync(path.join(directory, 'content/posts/post.md'), `---\ntitle: Test post\n${frontMatter}---\n\nA post.\n`);
      const result = spawnSync(binary, ['--source', directory, '--environment', 'production', '--noBuildLock'], { cwd: directory, env: toolEnv, encoding: 'utf8' });
      assert.equal(result.status, 0, result.stderr);
      for (const warning of warnings) assert.match(result.stderr, warning, name);
      if (!warnings.length) assert.doesNotMatch(result.stderr, /csp/i, name);
      assert.equal(policy(readFileSync(path.join(directory, 'public/index.html'), 'utf8')), expectedHome, name);
      assert.equal(policy(readFileSync(path.join(directory, 'public/posts/post/index.html'), 'utf8')), expectedPost, name);
    }
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
});
