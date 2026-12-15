import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getHugo, root, toolEnv } from '../scripts/tools.mjs';

const policy = html => html.match(/<meta http-equiv="?Content-Security-Policy"? content="([^"]*)"/)?.[1]
  .replaceAll('&#39;', "'");

const site = `
[params.security.contentSecurityPolicy]
default-src = ["'self'"]
script-src = ["'self'", "'unsafe-inline'"]
object-src = ["'none'"]
connect-src = ["'self'", "https://stats.example.org"]
upgrade-insecure-requests = true
`;
const sitePolicy = "connect-src 'self' https://stats.example.org; default-src 'self'; object-src 'none'; script-src 'self' 'unsafe-inline'; upgrade-insecure-requests";
const page = directives => `security:\n  contentSecurityPolicy:\n${directives}`;

const cases = [
  { name: 'no policy', security: '', home: undefined, post: undefined },
  { name: 'policy string', security: "contentSecurityPolicy = \" default-src 'self' \"\n", home: "default-src 'self'", post: "default-src 'self'" },
  {
    name: 'page directives with a policy string', security: "contentSecurityPolicy = \"default-src 'self'\"\n",
    frontMatter: page('    connect-src: ["https://api.example.com"]\n'),
    home: "default-src 'self'", post: "default-src 'self'", warnings: [/security\.contentSecurityPolicy of "\/posts\/post" is ignored: it adds sources/],
  },
  { name: 'directives', security: site, home: sitePolicy, post: sitePolicy },
  {
    name: 'page adds sources and directives', security: site,
    frontMatter: page("    script-src: [\"'wasm-unsafe-eval'\", \"'self'\"]\n    connect-src: [\"https://api.example.com\"]\n    worker-src: [\"blob:\"]\n    base-uri: [\"'self'\"]\n"),
    home: sitePolicy,
    post: "base-uri 'self'; connect-src 'self' https://stats.example.org https://api.example.com; default-src 'self'; object-src 'none'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; upgrade-insecure-requests; worker-src blob:",
  },
  {
    name: 'a new directive replaces its fallback', security: "[params.security.contentSecurityPolicy]\ndefault-src = [\"'self'\"]\nwebrtc = [\"'block'\"]\n",
    frontMatter: page('    connect-src: ["https://api.example.com"]\n'),
    home: "default-src 'self'; webrtc 'block'", post: "connect-src https://api.example.com; default-src 'self'; webrtc 'block'",
  },
  {
    name: 'a source replaces none', security: site,
    frontMatter: page('    object-src: ["https://media.example.com"]\n    upgrade-insecure-requests: true\n'),
    home: sitePolicy, post: sitePolicy.replace("object-src 'none'", 'object-src https://media.example.com'),
  },
  {
    name: 'none of a page does not stay next to another source', security: site,
    frontMatter: page("    script-src: [\"'none'\", \"https://cdn.example.com\"]\n    connect-src: [\"'none'\"]\n    object-src: [\"'none'\"]\n    img-src: [\"'none'\", \"data:\"]\n    font-src: [\"'none'\"]\n"),
    home: sitePolicy,
    post: "connect-src 'self' https://stats.example.org; default-src 'self'; font-src 'none'; img-src data:; object-src 'none'; script-src 'self' 'unsafe-inline' https://cdn.example.com; upgrade-insecure-requests",
  },
  {
    name: 'a page sets or repeats a single value', security: `${site}webrtc = ["'block'"]\n`,
    frontMatter: page("    webrtc: [\"'block'\"]\n    report-to: [\"page\"]\n"),
    home: `${sitePolicy}; webrtc 'block'`, post: `${sitePolicy.replace('script-src', 'report-to page; script-src')}; webrtc 'block'`,
  },
  {
    name: 'a page cannot replace a single value of the site', security: "[params.security.contentSecurityPolicy]\nreport-to = [\"site\"]\nwebrtc = [\"'block'\"]\n",
    frontMatter: page("    report-to: [\"page\"]\n    webrtc: [\"'allow'\"]\n"),
    home: "report-to site; webrtc 'block'", post: "report-to site; webrtc 'block'",
    warnings: [/report-to of "\/posts\/post" differs from the site/, /webrtc of "\/posts\/post" differs from the site/],
  },
  {
    name: 'invalid single values of a page', security: site,
    frontMatter: page("    webrtc: [\"'allow'\", \"'block'\"]\n    report-to: true\n"),
    home: sitePolicy, post: sitePolicy,
    warnings: [/webrtc of "\/posts\/post" .* must be a list with a single value/, /report-to of "\/posts\/post" .* must be a list with a single value/],
  },
  ...[['a blank string', '" "'], ['true', 'true'], ['false', 'false'], ['a policy string', "\"default-src 'none'\""]].map(([name, value]) => ({
    name: `page policy is ${name}`, security: site, frontMatter: `security:\n  contentSecurityPolicy: ${value}\n`,
    home: sitePolicy, post: sitePolicy, warnings: [/security\.contentSecurityPolicy of "\/posts\/post" must be a map of directives/],
  })),
  {
    name: 'page cannot remove a directive', security: site, frontMatter: page('    upgrade-insecure-requests: false\n'),
    home: sitePolicy, post: sitePolicy, warnings: [/upgrade-insecure-requests of "\/posts\/post" is false: a page can only add sources/],
  },
  {
    name: 'invalid page sources', security: site,
    frontMatter: page("    connect-src: [\"https://api.example.com; script-src *\"]\n    img-src: \"'self'\"\n    font-src: [\"'self' https://fonts.example.com\"]\n    media-src: [1]\n    frame-src: []\n"),
    home: sitePolicy, post: sitePolicy,
    warnings: [/connect-src of "\/posts\/post" .* is not a list of Content-Security-Policy sources/, /img-src of "\/posts\/post" .* must be a list of sources/, /font-src of "\/posts\/post"/, /media-src of "\/posts\/post"/, /frame-src of "\/posts\/post"/],
  },
  {
    name: 'quotes in the path of a source', security: site,
    frontMatter: page("    connect-src: [\"https://api.example.com/O'Reilly/\"]\n    img-src: [\"'self\", \"https://img.example.com'/\"]\n"),
    home: sitePolicy, post: sitePolicy.replace('stats.example.org;', "stats.example.org https://api.example.com/O'Reilly/;"),
    warnings: [/img-src of "\/posts\/post"/],
  },
  {
    name: 'unknown page directive', security: site, frontMatter: page('    conect-src: ["https://api.example.com"]\n'),
    home: sitePolicy, post: sitePolicy, warnings: [/conect-src of "\/posts\/post" is not a Content-Security-Policy directive/],
  },
  {
    name: 'header-only directives are left out', security: `${site}frame-ancestors = ["'none'"]\nreport-uri = ["/csp"]\n`,
    frontMatter: page("    sandbox: true\n"),
    home: sitePolicy, post: sitePolicy,
    warnings: [/contentSecurityPolicy\.frame-ancestors cannot be set in a meta tag/, /contentSecurityPolicy\.report-uri cannot be set in a meta tag/, /sandbox of "\/posts\/post" cannot be set in a meta tag/],
  },
  { name: 'a directive of the site set to false', security: `${site}script-src = false\n`.replace(/^script-src = \[.*\n/m, ''), home: sitePolicy.replace("; script-src 'self' 'unsafe-inline'", ''), post: sitePolicy.replace("; script-src 'self' 'unsafe-inline'", '') },
  { name: 'only header-only directives fail the build', security: "[params.security.contentSecurityPolicy]\nframe-ancestors = [\"'none'\"]\n", error: /has no directive that a meta tag can set/ },
  { name: 'an unknown directive fails the build', security: `${site}default_src = ["'self'"]\n`, error: /contentSecurityPolicy\.default_src is not a Content-Security-Policy directive/ },
  { name: 'a sources string fails the build', security: `${site}img-src = "'self'"\n`, error: /contentSecurityPolicy\.img-src .* must be a list of sources/ },
  { name: 'invalid sources fail the build', security: `${site}img-src = ["'self'; script-src *"]\n`, error: /contentSecurityPolicy\.img-src .* is not a list of Content-Security-Policy sources/ },
  { name: 'another type fails the build', security: 'contentSecurityPolicy = 1\n', error: /must be a policy string/ },
];

function writeSite(directory, security, frontMatter = '') {
  mkdirSync(path.join(directory, 'content/posts'), { recursive: true });
  writeFileSync(path.join(directory, 'hugo.toml'), [
    'baseURL = "https://example.org/"',
    `theme = ${JSON.stringify(path.basename(root))}`,
    `themesDir = ${JSON.stringify(path.dirname(root))}`,
    '[params.security]',
    security,
  ].join('\n'));
  writeFileSync(path.join(directory, 'content/posts/post.md'), `---\ntitle: Test post\n${frontMatter}---\n\nA post.\n`);
}

test('Content-Security-Policy of the site and of a page', async () => {
  const { binary } = await getHugo();
  const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-csp-'));
  try {
    for (const { name, security, frontMatter, home: expectedHome, post: expectedPost, warnings = [], error } of cases) {
      const directory = path.join(temporary, name.replaceAll(' ', '-'));
      writeSite(directory, security, frontMatter);
      const result = spawnSync(binary, ['--source', directory, '--environment', 'production', '--noBuildLock'], { cwd: directory, env: toolEnv, encoding: 'utf8' });
      if (error) {
        assert.notEqual(result.status, 0, name);
        assert.match(result.stderr, error, name);
        continue;
      }
      assert.equal(result.status, 0, `${name}: ${result.stderr}`);
      for (const warning of warnings) assert.match(result.stderr, warning, name);
      if (!warnings.length) assert.doesNotMatch(result.stderr, /contentSecurityPolicy/i, name);
      assert.equal(policy(readFileSync(path.join(directory, 'public/index.html'), 'utf8')), expectedHome, name);
      assert.equal(policy(readFileSync(path.join(directory, 'public/posts/post/index.html'), 'utf8')), expectedPost, name);
    }
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
});

const freePort = () => new Promise((resolve, reject) => {
  const server = createServer().listen(0, '127.0.0.1', () => {
    const { port } = server.address();
    server.close(() => resolve(port));
  }).on('error', reject);
});

async function serve(binary, directory, port) {
  const server = spawn(binary, ['server', '--source', directory, '--port', String(port), '--bind', '127.0.0.1', '--renderToMemory', '--noBuildLock'], { cwd: directory, env: toolEnv });
  let output = '';
  server.stdout.on('data', chunk => { output += chunk; });
  server.stderr.on('data', chunk => { output += chunk; });
  const pages = {};
  try {
    for (const page of ['/', '/posts/post/']) {
      for (let attempt = 0; !pages[page]; attempt++) {
        if (server.exitCode !== null || attempt > 600) throw new Error(`hugo server did not serve ${page}:\n${output}`);
        try {
          const response = await fetch(`http://127.0.0.1:${port}${page}`);
          if (response.ok) pages[page] = await response.text();
        } catch { await new Promise(resolve => setTimeout(resolve, 100)); }
      }
    }
  } finally {
    server.kill();
  }
  return pages;
}

test('hugo server allows the WebSocket of its live reload', async () => {
  const { binary } = await getHugo();
  const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-csp-server-'));
  try {
    const servers = [
      { name: 'connect-src', security: site, frontMatter: page('    connect-src: ["https://api.example.com"]\n'),
        home: sitePolicy.replace('stats.example.org;', 'stats.example.org ws://localhost:*;'),
        post: sitePolicy.replace('stats.example.org;', 'stats.example.org https://api.example.com ws://localhost:*;') },
      { name: 'default-src', security: "[params.security.contentSecurityPolicy]\ndefault-src = [\"'self'\"]\n",
        home: "connect-src 'self' ws://localhost:*; default-src 'self'", post: "connect-src 'self' ws://localhost:*; default-src 'self'" },
      { name: 'connect-src without sources and default-src', security: "[params.security.contentSecurityPolicy]\nconnect-src = true\ndefault-src = [\"'self'\"]\n",
        home: "connect-src ws://localhost:*; default-src 'self'", post: "connect-src ws://localhost:*; default-src 'self'" },
      { name: 'policy string', security: "contentSecurityPolicy = \"default-src 'self'\"\n", home: "default-src 'self'", post: "default-src 'self'" },
    ];
    for (const { name, security, frontMatter, home, post } of servers) {
      const directory = path.join(temporary, name);
      writeSite(directory, security, frontMatter);
      const pages = await serve(binary, directory, await freePort());
      assert.equal(policy(pages['/']), home, name);
      assert.equal(policy(pages['/posts/post/']), post, name);
    }
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
});
