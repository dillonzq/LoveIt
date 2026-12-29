import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, mkdtempSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { getHugo, root } from '../scripts/tools.mjs';

const modulePath = 'github.com/dillonzq/LoveIt';
const repository = `https://${modulePath}`;
const directory = 'themes/LoveIt';
const { binary } = await getHugo();

// Use the same latest release link as the installation guide. The checkout
// running this test can be ahead of the version available to site owners.
const latest = await fetch(`${repository}/releases/latest`, {
  method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(30_000),
});
const location = latest.headers.get('location');
const tag = location?.match(/\/releases\/tag\/(v\d+\.\d+\.\d+)$/)?.[1];
assert.ok(tag, `Expected a stable release, got HTTP ${latest.status} redirect to ${location}`);
const version = tag.slice(1);

// The tag push advances release independently of publication. Even a rerun
// of an older release event must wait for the same tag we install below.
async function waitForReleaseBranch() {
  const branch = 'refs/heads/release';
  const ref = `refs/tags/${tag}`;
  const deadline = Date.now() + 300_000;
  const remaining = () => Math.max(0, deadline - Date.now());
  while (remaining() > 0) {
    const result = spawnSync('git', ['ls-remote', `${repository}.git`, branch, ref, `${ref}^{}`], {
      encoding: 'utf8', timeout: Math.min(30_000, remaining() || 1),
    });
    if (result.status === 0) {
      const refs = new Map();
      for (const line of result.stdout.trim().split(/\r?\n/)) {
        const [sha, name] = line.split('\t');
        refs.set(name, sha);
      }
      // Git lists a peeled commit only for annotated tags.
      const commit = refs.get(`${ref}^{}`) ?? refs.get(ref);
      if (commit && refs.get(branch) === commit) return;
    }
    console.log(`Waiting for release to reach ${tag}`, result.error || result.stderr || result.stdout);
    await delay(Math.min(10_000, remaining()));
  }
  assert.fail(`The release branch did not reach ${tag} within five minutes`);
}

if (process.env.GITHUB_EVENT_NAME === 'release') await waitForReleaseBranch();

const guide = ['installation.en.md', 'first-site/index.en.md']
  .map(file => readFileSync(path.join(root, 'exampleSite/content/docs/getting-started', file), 'utf8')).join('\n');
const commands = guide.split(/\r?\n/);
const config = guide.split('{#basic-configuration}')[1]?.match(/```toml\r?\n([\s\S]*?)```/)?.[1];
assert.ok(config?.includes(`theme = "${modulePath}"`), 'Expected the basic configuration from the installation guide');

function checkReleaseBranch(run) {
  const git = (...args) => run('git', '-C', directory, ...args);
  assert.equal(git('rev-parse', 'HEAD'), git('rev-parse', `refs/tags/${tag}^{commit}`),
    'release branch must point to the published tag');
}

function testInstallation(method, install) {
  test(`${method} installs LoveIt ${tag} in a new Hugo site`, t => {
    const temporary = mkdtempSync(path.join(os.tmpdir(), 'loveit-install-'));
    t.after(() => rmSync(temporary, { recursive: true, force: true }));
    const site = path.join(temporary, 'my_website');
    const env = {
      ...process.env,
      GIT_TERMINAL_PROMPT: '0',
      HUGO_CACHEDIR: path.join(temporary, 'hugo-cache'),
      GOMODCACHE: path.join(temporary, 'go-cache'),
      GOFLAGS: '-modcacherw', // Allow cleanup of downloaded modules.
      GOWORK: 'off',
    };
    const run = (command, ...args) => execFileSync(command, args, { cwd: site, env, encoding: 'utf8', timeout: 180_000 }).trim();
    // Keep the commands in sync without executing arbitrary Markdown.
    const documented = (command, ...args) => {
      const line = [command, ...args].join(' ');
      assert.ok(commands.includes(line), `Missing command in the installation guide: ${line}`);
      return run(command === 'hugo' ? binary : command, ...args);
    };
    const read = file => readFileSync(path.join(site, file), 'utf8');

    execFileSync(binary, ['new', 'site', 'my_website'], { cwd: temporary, env });
    const theme = install({ documented, run, site });
    writeFileSync(path.join(site, 'hugo.toml'), config.replace(`theme = "${modulePath}"`, `theme = "${theme}"`));
    documented('hugo', 'new', 'posts/first_post.md');
    appendFileSync(path.join(site, 'content/posts/first_post.md'), '\nHello from LoveIt!\n');
    run(binary, '--buildDrafts', '--environment', 'production', '--panicOnWarning');

    const home = read('public/index.html');
    assert.equal(home.match(/title="LoveIt ([^"]+)"/)?.[1], version);
    assert.ok(home.includes('/css/style.min.css'), 'Expected a link to the theme stylesheet');
    assert.ok(statSync(path.join(site, 'public/css/style.min.css')).size > 0);
    assert.ok(read('public/posts/first_post/index.html').includes('Hello from LoveIt!'), 'Expected the first post to render');
  });
}

testInstallation('Hugo Module', ({ documented, run }) => {
  documented('hugo', 'mod', 'init', 'github.com/username/my_website');
  documented('hugo', 'mod', 'get', modulePath);
  assert.equal(run('go', 'list', '-m', '-f', '{{.Version}}', modulePath), tag);
  return modulePath;
});

testInstallation('Git submodule', ({ documented, run }) => {
  documented('git', 'init');
  documented('git', 'submodule', 'add', '-b', 'release', `${repository}.git`, directory);
  checkReleaseBranch(run);
  return 'LoveIt';
});

testInstallation('Release ZIP', ({ run, site }) => {
  run('curl', '-fsSL', '--max-time', '120', '-o', 'theme.zip', `${repository}/archive/refs/tags/${tag}.zip`);
  run('unzip', '-q', 'theme.zip');
  renameSync(path.join(site, `LoveIt-${version}`), path.join(site, directory));
  return 'LoveIt';
});

testInstallation('Git clone', ({ documented, run }) => {
  documented('git', 'clone', '-b', 'release', `${repository}.git`, directory);
  checkReleaseBranch(run);
  return 'LoveIt';
});
