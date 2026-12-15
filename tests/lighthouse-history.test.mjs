import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { historyEntry, mergeHistory, missingEntries, parseHistory, publishedHistory, stringifyHistory, updatedHistory } from '../scripts/lighthouse-history.mjs';

const REPO = 'dillonzq/LoveIt';
const summaries = JSON.parse(readFileSync(new URL('./metrics-fixtures/master-runs.json', import.meta.url), 'utf8'));
const sha = id => String(id).padStart(40, '0');
const date = id => `2026-12-${String(id % 28 + 1).padStart(2, '0')}T10:00:00Z`;
const ciRun = (id, extra = {}) => ({
  id, head_sha: sha(id), created_at: date(id), event: 'push', head_branch: 'master', path: '.github/workflows/ci.yml',
  status: 'completed', conclusion: 'success', repository: { full_name: REPO }, head_repository: { full_name: REPO }, ...extra,
});
const entry = (id, summary = summaries[0]) => historyEntry(summary, { runId: id, commit: sha(id), date: date(id) });
const ids = entries => entries.map(item => item.runId);

// A GitHub API with `runs` on master, each with the artifacts `artifacts[id]`
// lists; an artifact's archive is its id, which readZip maps to a summary.
function makeApi({ runs = [], artifacts = {}, pages = { html_url: 'https://metrics.example/' } }) {
  const calls = [];
  return {
    calls,
    async request(pathname, { signal } = {}) {
      calls.push(pathname);
      signal?.throwIfAborted();
      if (pathname === `/repos/${REPO}/pages`) {
        if (!pages) throw Object.assign(new Error('GitHub API returned 404'), { status: 404 });
        return pages;
      }
      if (pathname.startsWith(`/repos/${REPO}/actions/workflows/ci.yml/runs?branch=master&event=push&status=success`)) return { workflow_runs: runs };
      const [, id, list] = /\/actions\/runs\/(\d+)(\/artifacts\?name=metrics&per_page=100)?$/.exec(pathname) ?? [];
      if (list) return { artifacts: (artifacts[id] ?? []).map(item => ({ name: 'metrics', expired: false, size_in_bytes: 1024, ...item })) };
      if (id) return runs.find(run => run.id === Number(id));
      const zip = /\/actions\/artifacts\/(\d+)\/zip$/.exec(pathname);
      if (zip) return Number(zip[1]);
      throw new Error(`Unexpected API call: ${pathname}`);
    },
  };
}
const readZip = contents => (zip, name) => {
  assert.equal(name, 'summary.json');
  if (!(zip in contents)) throw new Error(`cannot find ${name}`);
  return Buffer.from(JSON.stringify(contents[zip]));
};

test('an entry keeps the results worth following, rounded, and survives a round trip', () => {
  const summary = structuredClone(summaries[0]);
  summary.lighthouseVersion = '13.8.0';
  summary.lighthouse[0].agentic = { passed: 3, total: 3 };
  summary.lighthouse[0].metrics.si = 1234.56;
  const result = entry(7, summary);
  assert.deepEqual(result.lighthouse[0], {
    name: 'home',
    scores: { performance: 73, accessibility: 92, 'best-practices': 100, seo: 92 },
    agentic: { passed: 3, total: 3 },
    metrics: { fcp: 757, lcp: 5588, tbt: 5, cls: 0.1534, si: 1235 },
    transfer: { total: 852183 },
    requests: 22,
  });
  assert.equal(result.lighthouseVersion, '13.8.0');
  // Summaries from before these were recorded.
  assert.equal(result.lighthouse[1].agentic, null);
  assert.equal(result.lighthouse[1].metrics.si, null);
  assert.deepEqual(result.lighthouseDesktop, []);
  assert.equal(entry(7).lighthouseVersion, null);
  assert.deepEqual(parseHistory(stringifyHistory([result, entry(8)])), [result, entry(8)]);
  assert.deepEqual(parseHistory(stringifyHistory([])), []);
});

test('results the next publish could not read back make no entry', () => {
  for (const change of [{ runId: 0 }, { commit: 'main' }, { date: undefined }]) {
    assert.throws(() => historyEntry(summaries[0], { runId: 7, commit: sha(7), date: date(7), ...change }), /make no valid history entry/);
  }
});

test('a history in an unknown format is an error, not an empty history', () => {
  for (const text of ['', '<html></html>', '[]', '{"schema":2,"entries":[]}', '{"schema":1}']) assert.throws(() => parseHistory(text));
  for (const change of [{ commit: 'main' }, { date: 'today' }, { runId: '7' }, { lighthouseVersion: '<b>' }, { lighthouse: [{ name: 'home' }] }, { lighthouseDesktop: undefined }]) {
    assert.throws(() => parseHistory(stringifyHistory([entry(1), { ...entry(2), ...change }])), /entry 1 is not valid/);
  }
});

test('merging keeps one entry per run, the later one, oldest first', () => {
  const again = entry(2, summaries[1]);
  const merged = mergeHistory([entry(1), entry(2)], [entry(4), entry(3)], [again]);
  assert.deepEqual(ids(merged), [1, 2, 3, 4]);
  assert.equal(merged[1], again);
});

test('the published history is read from the Pages site; only a missing one is empty', async () => {
  const sleep = async () => {};
  const urls = [];
  const respond = (...responses) => async url => { urls.push(String(url)); return responses.shift(); };
  const text = stringifyHistory([entry(1)]);

  // Project sites are served below the repository name.
  const project = makeApi({ pages: { html_url: 'https://owner.github.io/LoveIt' } });
  assert.deepEqual(ids(await publishedHistory({ api: project, repository: REPO, sleep, fetchImpl: respond(new Response(text)) })), [1]);
  assert.deepEqual(urls, ['https://owner.github.io/LoveIt/lighthouse/history.json']);

  const api = makeApi({});
  assert.deepEqual(await publishedHistory({ api, repository: REPO, sleep, fetchImpl: respond(new Response('', { status: 404 })) }), []);
  assert.deepEqual(await publishedHistory({ api: makeApi({ pages: null }), repository: REPO, sleep, fetchImpl: respond() }), []);
  assert.deepEqual(ids(await publishedHistory({ api, repository: REPO, sleep, fetchImpl: respond(new Response('', { status: 503 }), new Response(text)) })), [1]);

  // Anything else must stop the publish, which would replace the only copy.
  await assert.rejects(
    publishedHistory({ api, repository: REPO, sleep, fetchImpl: async () => new Response('', { status: 503 }) }),
    /Cannot read the published history at https:\/\/metrics\.example\/lighthouse\/history\.json: HTTP 503/,
  );
  await assert.rejects(publishedHistory({ api, repository: REPO, sleep, fetchImpl: async () => new Response('<html>') }), /Cannot read the published history/);
  const forbidden = { request: async () => { throw Object.assign(new Error('returned 403'), { status: 403 }); } };
  await assert.rejects(publishedHistory({ api: forbidden, repository: REPO, sleep }), /403/);
});

test('missing commits are filled in from the artifacts of trusted master runs', async () => {
  const runs = [
    ciRun(9), ciRun(8), ciRun(7), ciRun(6), ciRun(5),
    // None of these may add to the history.
    ciRun(4, { event: 'pull_request' }),
    ciRun(3, { head_repository: { full_name: 'fork/LoveIt' } }),
    ciRun(2, { path: '.github/workflows/other.yml' }),
    ciRun(1, { conclusion: 'failure' }),
  ];
  const artifacts = {
    // Re-run: the newest artifact counts.
    8: [{ id: 80 }, { id: 81 }],
    7: [{ id: 70, expired: true }],
    6: [{ id: 60 }],
    5: [{ id: 50 }],
    4: [{ id: 40 }], 3: [{ id: 30 }], 2: [{ id: 20 }], 1: [{ id: 10 }],
  };
  const log = [];
  const api = makeApi({ runs, artifacts });
  const found = await missingEntries({
    api, repository: REPO, defaultBranch: 'master', known: new Set([9]), log: line => log.push(line),
    readZip: readZip({ 81: summaries[1], 60: { schema: 1 }, 50: summaries[0] }),
  });
  assert.deepEqual(ids(found), [8, 5]);
  assert.deepEqual(found[0], entry(8, summaries[1]));
  // One unreadable run neither stops the others nor goes unnoticed.
  assert.equal(log.length, 1);
  assert.match(log[0], /^::warning::Run 6 \(0000000\) is missing from the Lighthouse history: unexpected summary\.json/);
  assert.ok(!api.calls.some(call => call.includes('/runs/9/')));
});

test('a run without a usable date is skipped while filling in and stops its own publish', async () => {
  const runs = [ciRun(3), ciRun(2, { created_at: undefined }), ciRun(1)];
  const api = makeApi({ runs, artifacts: { 3: [{ id: 30 }], 2: [{ id: 20 }], 1: [{ id: 10 }] } });
  const log = [];
  const options = { api, repository: REPO, defaultBranch: 'master', readZip: readZip({ 30: summaries[0], 20: summaries[0], 10: summaries[0] }), log: line => log.push(line) };
  assert.deepEqual(ids(await missingEntries({ ...options, known: new Set() })), [3, 1]);
  assert.equal(log.length, 1);
  assert.match(log[0], /^::warning::Run 2 .* make no valid history entry$/);
  const fetchImpl = async () => new Response(stringifyHistory([entry(1)]));
  await assert.rejects(updatedHistory({ ...options, summary: summaries[0], runId: 2, fetchImpl }), /make no valid history entry/);
});

test('filling in stops when the time is up, keeping what it has', async () => {
  const runs = [4, 3, 2, 1].map(id => ciRun(id));
  const artifacts = { 4: [{ id: 40 }], 3: [{ id: 30 }], 2: [{ id: 20 }], 1: [{ id: 10 }] };
  const contents = readZip({ 40: summaries[0], 30: summaries[0], 20: summaries[0], 10: summaries[0] });
  const fill = async stopAt => {
    const log = [];
    const controller = new AbortController();
    const api = makeApi({ runs, artifacts });
    const { request } = api;
    // The time runs out while `stopAt` is being requested.
    api.request = (pathname, options) => {
      if (pathname.endsWith(stopAt)) controller.abort(new Error('time is up'));
      return request(pathname, options);
    };
    const found = await missingEntries({
      api, repository: REPO, defaultBranch: 'master', known: new Set(), signal: controller.signal, readZip: contents, log: line => log.push(line),
    });
    return { found: ids(found), log };
  };
  for (const stopAt of ['/runs/3/artifacts?name=metrics&per_page=100', '/artifacts/30/zip']) {
    assert.deepEqual(await fill(stopAt), {
      found: [4],
      log: ['::warning::Run 3 (0000000) is missing from the Lighthouse history: time is up', 'Left 2 older runs for the next publish.'],
    });
  }
  // Also while the runs themselves are being listed.
  assert.deepEqual(await fill('&status=success&per_page=100'), {
    found: [], log: ['::warning::Listing the CI runs took too long; the next publish fills in the Lighthouse history.'],
  });
  // Any other failure to list them stops the publish.
  const broken = { request: async () => { throw new Error('returned 500'); } };
  await assert.rejects(missingEntries({ api: broken, repository: REPO, defaultBranch: 'master', known: new Set() }), /returned 500/);
});

test('a publish adds its own results and the commits the site lacks to what is published', async () => {
  // 1 is older than CI's artifacts, 3 was skipped, and 4 is measured again.
  const published = stringifyHistory([entry(1), entry(2), entry(4)]);
  const history = await updatedHistory({
    api: makeApi({ runs: [4, 3, 2].map(id => ciRun(id)), artifacts: { 3: [{ id: 30 }] } }),
    repository: REPO, defaultBranch: 'master', summary: summaries[1], runId: 4,
    fetchImpl: async () => new Response(published), readZip: readZip({ 30: summaries[2] }), log: () => {},
  });
  assert.deepEqual(history, [entry(1), entry(2), entry(3, summaries[2]), entry(4, summaries[1])]);
});
