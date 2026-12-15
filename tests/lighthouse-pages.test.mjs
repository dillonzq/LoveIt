import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import {
  EXPECTED_FILES,
  extractBundle,
  findLatestSuccessfulAttempt,
  main,
  resolvePublish,
  verifyPublish,
} from '../scripts/lighthouse-pages.mjs';
import { parseHistory } from '../scripts/lighthouse-history.mjs';

const REPO = 'dillonzq/LoveIt';
const SHA_NEW = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
const SHA_OLD = 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb';

const metricsSummary = JSON.parse(readFileSync(new URL('./metrics-fixtures/master-runs.json', import.meta.url), 'utf8'))[0];

const listPage = (field, items, total = items.length) => ({ total_count: total, [field]: items });

function makeApi(handlers) {
  const calls = [];
  return {
    calls,
    async request(pathname, options) {
      calls.push({ pathname, options });
      const handler = handlers[pathname];
      if (!handler) throw new Error(`Unexpected API call: ${pathname}`);
      return typeof handler === 'function' ? handler(pathname, options) : handler;
    },
  };
}

function masterRun(overrides = {}) {
  return {
    id: 5001,
    path: '.github/workflows/ci.yml',
    event: 'push',
    head_branch: 'master',
    head_repository: { full_name: REPO },
    status: 'completed',
    conclusion: 'success',
    head_sha: SHA_NEW,
    run_attempt: 1,
    ...overrides,
  };
}

test('findLatestSuccessfulAttempt handles partial reruns, falls back past failed attempts, and never rolls back when the newest successful attempt lost its artifact', async () => {
  // Partial rerun: attempt 2 reused attempt 1's Metrics job (same started_at).
  const partialApi = makeApi({
    [`/repos/${REPO}/actions/runs/100/attempts/2`]: masterRun({ id: 100, run_attempt: 2 }),
    [`/repos/${REPO}/actions/runs/100/artifacts?per_page=100&page=1`]: listPage('artifacts', [
      { id: 101, name: 'lighthouse-pages-attempt-1', expired: false, size_in_bytes: 1024 },
    ]),
    [`/repos/${REPO}/actions/runs/100/jobs?filter=all&per_page=100&page=1`]: listPage('jobs', [
      { name: 'metrics / metrics', run_attempt: 1, status: 'completed', conclusion: 'success', started_at: '2026-12-13T10:00:00Z' },
      { name: 'metrics / metrics', run_attempt: 2, status: 'completed', conclusion: 'success', started_at: '2026-12-13T10:00:00Z' },
    ]),
  });
  const partial = await findLatestSuccessfulAttempt({ api: partialApi, repository: REPO, defaultBranch: 'master', runId: 100, knownAttempt: 2 });
  assert.equal(partial?.attempt, 2);
  assert.equal(partial?.artifact?.id, 101);

  // Attempt 2 ran Metrics (artifact 402) but failed the overall CI run: falls back to attempt 1.
  const failedAttempt2Api = makeApi({
    [`/repos/${REPO}/actions/runs/400/attempts/2`]: masterRun({ id: 400, run_attempt: 2, conclusion: 'failure' }),
    [`/repos/${REPO}/actions/runs/400/attempts/1`]: masterRun({ id: 400, run_attempt: 1, conclusion: 'success' }),
    [`/repos/${REPO}/actions/runs/400/artifacts?per_page=100&page=1`]: listPage('artifacts', [
      { id: 401, name: 'lighthouse-pages-attempt-1', expired: false, size_in_bytes: 1024 },
      { id: 402, name: 'lighthouse-pages-attempt-2', expired: false, size_in_bytes: 1024 },
    ]),
    [`/repos/${REPO}/actions/runs/400/jobs?filter=all&per_page=100&page=1`]: listPage('jobs', [
      { name: 'metrics / metrics', run_attempt: 1, status: 'completed', conclusion: 'success', started_at: '2026-12-13T10:00:00Z' },
      { name: 'metrics / metrics', run_attempt: 2, status: 'completed', conclusion: 'success', started_at: '2026-12-13T11:00:00Z' },
    ]),
  });
  const fallback = await findLatestSuccessfulAttempt({ api: failedAttempt2Api, repository: REPO, defaultBranch: 'master', runId: 400, knownAttempt: 2 });
  assert.equal(fallback?.attempt, 1);
  assert.equal(fallback?.artifact?.id, 401);

  // Attempt 2 succeeded, then its artifact was deleted while attempt 1's survived:
  // must report attempt 2 with artifact=null instead of rolling back to attempt 1.
  const deletedAttempt2Api = makeApi({
    [`/repos/${REPO}/actions/runs/450/attempts/2`]: masterRun({ id: 450, run_attempt: 2 }),
    [`/repos/${REPO}/actions/runs/450/artifacts?per_page=100&page=1`]: listPage('artifacts', [
      { id: 451, name: 'lighthouse-pages-attempt-1', expired: false, size_in_bytes: 1024 },
    ]),
    [`/repos/${REPO}/actions/runs/450/jobs?filter=all&per_page=100&page=1`]: listPage('jobs', [
      { name: 'metrics / metrics', run_attempt: 1, status: 'completed', conclusion: 'success', started_at: '2026-12-13T10:00:00Z' },
      { name: 'metrics / metrics', run_attempt: 2, status: 'completed', conclusion: 'success', started_at: '2026-12-13T11:00:00Z' },
    ]),
  });
  const missing = await findLatestSuccessfulAttempt({ api: deletedAttempt2Api, repository: REPO, defaultBranch: 'master', runId: 450, knownAttempt: 2 });
  assert.equal(missing?.attempt, 2);
  assert.equal(missing?.artifact, null);
});

test('resolvePublish checks freshness, attempt conclusion, missing artifacts on newer attempts/runs, and pagination integrity', async () => {
  // Skips other workflows named CI and older commit SHAs.
  const staleApi = makeApi({
    [`/repos/${REPO}/git/ref/heads/master`]: { object: { sha: SHA_NEW } },
  });
  assert.equal((await resolvePublish({
    api: staleApi, repository: REPO, defaultBranch: 'master', eventName: 'workflow_run',
    workflowRun: masterRun({ path: '.github/workflows/other.yml' }),
  })).skip, true);
  assert.equal((await resolvePublish({
    api: staleApi, repository: REPO, defaultBranch: 'master', eventName: 'workflow_run',
    workflowRun: masterRun({ head_sha: SHA_OLD }),
  })).skip, true);

  // Attempt 2 finished Metrics (artifact 9002) but failed build-and-validate:
  // attempt 1's publisher must NOT be suppressed.
  const failedAttempt2Api = makeApi({
    [`/repos/${REPO}/git/ref/heads/master`]: { object: { sha: SHA_NEW } },
    [`/repos/${REPO}/actions/workflows/ci.yml/runs?branch=master&event=push&head_sha=${SHA_NEW}&per_page=100&page=1`]: listPage('workflow_runs', [
      masterRun({ id: 5001, run_attempt: 2, conclusion: 'failure' }),
    ]),
    [`/repos/${REPO}/actions/runs/5001/attempts/2`]: masterRun({ id: 5001, run_attempt: 2, conclusion: 'failure' }),
    [`/repos/${REPO}/actions/runs/5001/attempts/1`]: masterRun({ id: 5001, run_attempt: 1, conclusion: 'success' }),
    [`/repos/${REPO}/actions/runs/5001/artifacts?per_page=100&page=1`]: listPage('artifacts', [
      { id: 9001, name: 'lighthouse-pages-attempt-1', expired: false, size_in_bytes: 2048 },
      { id: 9002, name: 'lighthouse-pages-attempt-2', expired: false, size_in_bytes: 2048 },
    ]),
    [`/repos/${REPO}/actions/runs/5001/jobs?filter=all&per_page=100&page=1`]: listPage('jobs', [
      { name: 'metrics / metrics', run_attempt: 1, status: 'completed', conclusion: 'success', started_at: '2026-12-13T10:00:00Z' },
      { name: 'metrics / metrics', run_attempt: 2, status: 'completed', conclusion: 'success', started_at: '2026-12-13T11:00:00Z' },
      { name: 'build-and-validate', run_attempt: 2, status: 'completed', conclusion: 'failure', started_at: '2026-12-13T11:00:00Z' },
    ]),
  });
  assert.deepEqual(await resolvePublish({
    api: failedAttempt2Api, repository: REPO, defaultBranch: 'master', eventName: 'workflow_run',
    workflowRun: masterRun({ id: 5001, run_attempt: 1 }),
  }), { skip: false, runId: 5001, runSha: SHA_NEW, artifactId: 9001 });

  // Attempt 2 succeeded, then its artifact was deleted while attempt 1's survived:
  // - attempt 1's publisher MUST skip (superseded by attempt 2)
  // - attempt 2's publisher MUST fail (missing artifact)
  // - manual dispatch MUST fail (must not roll back to attempt 1)
  const deletedAttempt2Api = makeApi({
    [`/repos/${REPO}/git/ref/heads/master`]: { object: { sha: SHA_NEW } },
    [`/repos/${REPO}/actions/workflows/ci.yml/runs?branch=master&event=push&head_sha=${SHA_NEW}&per_page=100&page=1`]: listPage('workflow_runs', [
      masterRun({ id: 5001, run_attempt: 2 }),
    ]),
    [`/repos/${REPO}/actions/runs/5001/attempts/2`]: masterRun({ id: 5001, run_attempt: 2 }),
    [`/repos/${REPO}/actions/runs/5001/artifacts?per_page=100&page=1`]: listPage('artifacts', [
      { id: 9001, name: 'lighthouse-pages-attempt-1', expired: false, size_in_bytes: 2048 },
    ]),
    [`/repos/${REPO}/actions/runs/5001/jobs?filter=all&per_page=100&page=1`]: listPage('jobs', [
      { name: 'metrics / metrics', run_attempt: 1, status: 'completed', conclusion: 'success', started_at: '2026-12-13T10:00:00Z' },
      { name: 'metrics / metrics', run_attempt: 2, status: 'completed', conclusion: 'success', started_at: '2026-12-13T11:00:00Z' },
    ]),
  });
  const attempt1Retry = await resolvePublish({
    api: deletedAttempt2Api, repository: REPO, defaultBranch: 'master', eventName: 'workflow_run',
    workflowRun: masterRun({ id: 5001, run_attempt: 1 }),
  });
  assert.equal(attempt1Retry.skip, true);
  assert.match(attempt1Retry.reason, /attempt 2/);
  await assert.rejects(
    () => resolvePublish({
      api: deletedAttempt2Api, repository: REPO, defaultBranch: 'master', eventName: 'workflow_run',
      workflowRun: masterRun({ id: 5001, run_attempt: 2 }),
    }),
    /attempt 2 has no unexpired/,
  );
  await assert.rejects(
    () => resolvePublish({
      api: deletedAttempt2Api, repository: REPO, defaultBranch: 'master', eventName: 'workflow_dispatch',
    }),
    /run 5001 attempt 2 has no unexpired/,
  );

  // Newer same-SHA run 5002 already succeeded on attempt 1 and is currently rerunning attempt 2:
  // older run 5001 MUST skip, and manual dispatch resolves run 5002 attempt 1.
  const rerunNewerRunApi = makeApi({
    [`/repos/${REPO}/git/ref/heads/master`]: { object: { sha: SHA_NEW } },
    [`/repos/${REPO}/actions/workflows/ci.yml/runs?branch=master&event=push&head_sha=${SHA_NEW}&per_page=100&page=1`]: listPage('workflow_runs', [
      masterRun({ id: 5002, run_attempt: 2, status: 'in_progress', conclusion: null }),
      masterRun({ id: 5001 }),
    ]),
    [`/repos/${REPO}/actions/runs/5002/attempts/2`]: masterRun({ id: 5002, run_attempt: 2, status: 'in_progress', conclusion: null }),
    [`/repos/${REPO}/actions/runs/5002/attempts/1`]: masterRun({ id: 5002, run_attempt: 1 }),
    [`/repos/${REPO}/actions/runs/5002/artifacts?per_page=100&page=1`]: listPage('artifacts', [
      { id: 9099, name: 'lighthouse-pages-attempt-1', expired: false, size_in_bytes: 2048 },
    ]),
    [`/repos/${REPO}/actions/runs/5002/jobs?filter=all&per_page=100&page=1`]: listPage('jobs', [
      { name: 'metrics / metrics', run_attempt: 1, status: 'completed', conclusion: 'success', started_at: '2026-12-13T11:00:00Z' },
      { name: 'metrics / metrics', run_attempt: 2, status: 'in_progress', conclusion: null, started_at: '2026-12-13T12:00:00Z' },
    ]),
  });
  const supersededByRerunning = await resolvePublish({
    api: rerunNewerRunApi, repository: REPO, defaultBranch: 'master', eventName: 'workflow_run',
    workflowRun: masterRun({ id: 5001 }),
  });
  assert.equal(supersededByRerunning.skip, true);
  assert.match(supersededByRerunning.reason, /5002/);
  assert.deepEqual(await resolvePublish({
    api: rerunNewerRunApi, repository: REPO, defaultBranch: 'master', eventName: 'workflow_dispatch',
  }), { skip: false, runId: 5002, runSha: SHA_NEW, artifactId: 9099 });

  // Incomplete paginated response (missing `artifacts` array) must fail closed, never fall back.
  const malformedPageApi = makeApi({
    [`/repos/${REPO}/git/ref/heads/master`]: { object: { sha: SHA_NEW } },
    [`/repos/${REPO}/actions/workflows/ci.yml/runs?branch=master&event=push&head_sha=${SHA_NEW}&per_page=100&page=1`]: listPage('workflow_runs', [
      masterRun({ id: 5002 }), masterRun({ id: 5001 }),
    ]),
    [`/repos/${REPO}/actions/runs/5002/attempts/1`]: masterRun({ id: 5002 }),
    [`/repos/${REPO}/actions/runs/5002/artifacts?per_page=100&page=1`]: { total_count: 1 },
  });
  await assert.rejects(
    () => resolvePublish({ api: malformedPageApi, repository: REPO, defaultBranch: 'master', eventName: 'workflow_dispatch' }),
    /missing "artifacts" array/,
  );

  // Short page whose accumulated items are fewer than `total_count` must fail
  // closed instead of letting attempt 2 fall back to attempt 1's Metrics job.
  const truncatedJobsApi = makeApi({
    [`/repos/${REPO}/git/ref/heads/master`]: { object: { sha: SHA_NEW } },
    [`/repos/${REPO}/actions/workflows/ci.yml/runs?branch=master&event=push&head_sha=${SHA_NEW}&per_page=100&page=1`]: listPage('workflow_runs', [
      masterRun({ id: 5001, run_attempt: 2 }),
    ]),
    [`/repos/${REPO}/actions/runs/5001/attempts/2`]: masterRun({ id: 5001, run_attempt: 2 }),
    [`/repos/${REPO}/actions/runs/5001/artifacts?per_page=100&page=1`]: listPage('artifacts', [
      { id: 9001, name: 'lighthouse-pages-attempt-1', expired: false, size_in_bytes: 2048 },
      { id: 9002, name: 'lighthouse-pages-attempt-2', expired: false, size_in_bytes: 2048 },
    ]),
    [`/repos/${REPO}/actions/runs/5001/jobs?filter=all&per_page=100&page=1`]: listPage('jobs', [
      { name: 'metrics / metrics', run_attempt: 1, status: 'completed', conclusion: 'success', started_at: '2026-12-13T10:00:00Z' },
    ], 2),
  });
  await assert.rejects(
    () => resolvePublish({ api: truncatedJobsApi, repository: REPO, defaultBranch: 'master', eventName: 'workflow_dispatch' }),
    /Incomplete GitHub API response for "jobs": got 1 of 2/,
  );

  // Missing `total_count` on a truncated jobs response must also fail closed.
  const missingTotalCountApi = makeApi({
    [`/repos/${REPO}/git/ref/heads/master`]: { object: { sha: SHA_NEW } },
    [`/repos/${REPO}/actions/workflows/ci.yml/runs?branch=master&event=push&head_sha=${SHA_NEW}&per_page=100&page=1`]: listPage('workflow_runs', [
      masterRun({ id: 5001, run_attempt: 2 }),
    ]),
    [`/repos/${REPO}/actions/runs/5001/attempts/2`]: masterRun({ id: 5001, run_attempt: 2 }),
    [`/repos/${REPO}/actions/runs/5001/artifacts?per_page=100&page=1`]: listPage('artifacts', [
      { id: 9001, name: 'lighthouse-pages-attempt-1', expired: false, size_in_bytes: 2048 },
      { id: 9002, name: 'lighthouse-pages-attempt-2', expired: false, size_in_bytes: 2048 },
    ]),
    [`/repos/${REPO}/actions/runs/5001/jobs?filter=all&per_page=100&page=1`]: {
      jobs: [{ name: 'metrics / metrics', run_attempt: 1, status: 'completed', conclusion: 'success', started_at: '2026-12-13T10:00:00Z' }],
    },
  });
  await assert.rejects(
    () => resolvePublish({ api: missingTotalCountApi, repository: REPO, defaultBranch: 'master', eventName: 'workflow_dispatch' }),
    /missing or invalid total_count for "jobs"/,
  );

  // Contradictory `total_count` (0 reported for 1 returned job, or changing between pages) fails closed.
  const zeroTotalApi = makeApi({
    [`/repos/${REPO}/git/ref/heads/master`]: { object: { sha: SHA_NEW } },
    [`/repos/${REPO}/actions/workflows/ci.yml/runs?branch=master&event=push&head_sha=${SHA_NEW}&per_page=100&page=1`]: listPage('workflow_runs', [
      masterRun({ id: 5001, run_attempt: 2 }),
    ]),
    [`/repos/${REPO}/actions/runs/5001/attempts/2`]: masterRun({ id: 5001, run_attempt: 2 }),
    [`/repos/${REPO}/actions/runs/5001/artifacts?per_page=100&page=1`]: listPage('artifacts', [
      { id: 9001, name: 'lighthouse-pages-attempt-1', expired: false, size_in_bytes: 2048 },
    ]),
    [`/repos/${REPO}/actions/runs/5001/jobs?filter=all&per_page=100&page=1`]: listPage('jobs', [
      { name: 'metrics / metrics', run_attempt: 1, status: 'completed', conclusion: 'success', started_at: '2026-12-13T10:00:00Z' },
    ], 0),
  });
  await assert.rejects(
    () => resolvePublish({ api: zeroTotalApi, repository: REPO, defaultBranch: 'master', eventName: 'workflow_dispatch' }),
    /received 1 items for total_count=0/,
  );

  const shiftingTotalApi = makeApi({
    [`/repos/${REPO}/git/ref/heads/master`]: { object: { sha: SHA_NEW } },
    [`/repos/${REPO}/actions/workflows/ci.yml/runs?branch=master&event=push&head_sha=${SHA_NEW}&per_page=100&page=1`]: listPage('workflow_runs', [
      masterRun({ id: 5001, run_attempt: 2 }),
    ]),
    [`/repos/${REPO}/actions/runs/5001/attempts/2`]: masterRun({ id: 5001, run_attempt: 2 }),
    [`/repos/${REPO}/actions/runs/5001/artifacts?per_page=100&page=1`]: listPage('artifacts', [
      { id: 9001, name: 'lighthouse-pages-attempt-1', expired: false, size_in_bytes: 2048 },
    ]),
    [`/repos/${REPO}/actions/runs/5001/jobs?filter=all&per_page=100&page=1`]: listPage('jobs', Array.from({ length: 100 }, () => (
      { name: 'metrics / metrics', run_attempt: 1, status: 'completed', conclusion: 'success', started_at: '2026-12-13T10:00:00Z' }
    )), 101),
    [`/repos/${REPO}/actions/runs/5001/jobs?filter=all&per_page=100&page=2`]: listPage('jobs', [], 100),
  });
  await assert.rejects(
    () => resolvePublish({ api: shiftingTotalApi, repository: REPO, defaultBranch: 'master', eventName: 'workflow_dispatch' }),
    /total_count changed from 101 to 100/,
  );

  // Exactly 1,000 complete results (10 full pages matching `total_count: 1000`) succeeds cleanly.
  const exact1000Handlers = {
    [`/repos/${REPO}/git/ref/heads/master`]: { object: { sha: SHA_NEW } },
    [`/repos/${REPO}/actions/runs/6000/attempts/1`]: masterRun({ id: 6000 }),
    [`/repos/${REPO}/actions/runs/6000/artifacts?per_page=100&page=1`]: listPage('artifacts', [
      { id: 9600, name: 'lighthouse-pages-attempt-1', expired: false, size_in_bytes: 2048 },
    ]),
    [`/repos/${REPO}/actions/runs/6000/jobs?filter=all&per_page=100&page=1`]: listPage('jobs', [
      { name: 'metrics / metrics', run_attempt: 1, status: 'completed', conclusion: 'success', started_at: '2026-12-13T10:00:00Z' },
    ]),
  };
  for (let page = 1; page <= 10; page += 1) {
    exact1000Handlers[`/repos/${REPO}/actions/workflows/ci.yml/runs?branch=master&event=push&head_sha=${SHA_NEW}&per_page=100&page=${page}`] = listPage(
      'workflow_runs',
      Array.from({ length: 100 }, (_, i) => masterRun({ id: 6000 - ((page - 1) * 100 + i) })),
      1000,
    );
  }
  assert.deepEqual(await resolvePublish({
    api: makeApi(exact1000Handlers), repository: REPO, defaultBranch: 'master', eventName: 'workflow_dispatch',
  }), { skip: false, runId: 6000, runSha: SHA_NEW, artifactId: 9600 });

  // Workflow-run listing exceeding GitHub's 1,000-result search ceiling fails closed.
  const searchCapApi = makeApi({
    [`/repos/${REPO}/git/ref/heads/master`]: { object: { sha: SHA_NEW } },
    [`/repos/${REPO}/actions/workflows/ci.yml/runs?branch=master&event=push&head_sha=${SHA_NEW}&per_page=100&page=1`]: listPage('workflow_runs', [
      masterRun({ id: 5001 }),
    ], 1001),
  });
  await assert.rejects(
    () => resolvePublish({ api: searchCapApi, repository: REPO, defaultBranch: 'master', eventName: 'workflow_dispatch' }),
    /Too many CI runs/,
  );
});

test('verifyPublish detects HEAD movement, superseding attempts/runs, and expired artifacts before deploy', async () => {
  const currentApi = makeApi({
    [`/repos/${REPO}/git/ref/heads/master`]: { object: { sha: SHA_NEW } },
    [`/repos/${REPO}/actions/workflows/ci.yml/runs?branch=master&event=push&head_sha=${SHA_NEW}&per_page=100&page=1`]: listPage('workflow_runs', [
      masterRun({ id: 5001 }),
    ]),
    [`/repos/${REPO}/actions/runs/5001/attempts/1`]: masterRun({ id: 5001 }),
    [`/repos/${REPO}/actions/runs/5001/artifacts?per_page=100&page=1`]: listPage('artifacts', [
      { id: 9001, name: 'lighthouse-pages-attempt-1', expired: false, size_in_bytes: 2048 },
    ]),
    [`/repos/${REPO}/actions/runs/5001/jobs?filter=all&per_page=100&page=1`]: listPage('jobs', [
      { name: 'metrics / metrics', run_attempt: 1, status: 'completed', conclusion: 'success', started_at: '2026-12-13T10:00:00Z' },
    ]),
  });
  assert.deepEqual(await verifyPublish({
    api: currentApi, repository: REPO, defaultBranch: 'master',
    expectedRunId: 5001, expectedRunSha: SHA_NEW, expectedArtifactId: 9001,
  }), { stale: false, runId: 5001, runSha: SHA_NEW, artifactId: 9001 });

  // HEAD advanced while waiting for environment approval -> stale.
  const movedHeadApi = makeApi({
    [`/repos/${REPO}/git/ref/heads/master`]: { object: { sha: SHA_NEW } },
  });
  const moved = await verifyPublish({
    api: movedHeadApi, repository: REPO, defaultBranch: 'master',
    expectedRunId: 5001, expectedRunSha: SHA_OLD, expectedArtifactId: 9001,
  });
  assert.equal(moved.stale, true);

  // Newer attempt succeeded with artifact 9002 while waiting -> stale.
  const supersededApi = makeApi({
    [`/repos/${REPO}/git/ref/heads/master`]: { object: { sha: SHA_NEW } },
    [`/repos/${REPO}/actions/workflows/ci.yml/runs?branch=master&event=push&head_sha=${SHA_NEW}&per_page=100&page=1`]: listPage('workflow_runs', [
      masterRun({ id: 5001, run_attempt: 2 }),
    ]),
    [`/repos/${REPO}/actions/runs/5001/attempts/2`]: masterRun({ id: 5001, run_attempt: 2 }),
    [`/repos/${REPO}/actions/runs/5001/artifacts?per_page=100&page=1`]: listPage('artifacts', [
      { id: 9001, name: 'lighthouse-pages-attempt-1', expired: false, size_in_bytes: 2048 },
      { id: 9002, name: 'lighthouse-pages-attempt-2', expired: false, size_in_bytes: 2048 },
    ]),
    [`/repos/${REPO}/actions/runs/5001/jobs?filter=all&per_page=100&page=1`]: listPage('jobs', [
      { name: 'metrics / metrics', run_attempt: 1, status: 'completed', conclusion: 'success', started_at: '2026-12-13T10:00:00Z' },
      { name: 'metrics / metrics', run_attempt: 2, status: 'completed', conclusion: 'success', started_at: '2026-12-13T11:00:00Z' },
    ]),
  });
  const superseded = await verifyPublish({
    api: supersededApi, repository: REPO, defaultBranch: 'master',
    expectedRunId: 5001, expectedRunSha: SHA_NEW, expectedArtifactId: 9001,
  });
  assert.equal(superseded.stale, true);
  assert.match(superseded.reason, /9002/);

  // Winning attempt's artifact is present with `expired: true` while attempt 1's
  // artifact is still unexpired: must fail closed instead of approving or rolling back.
  const expiredWinningApi = makeApi({
    [`/repos/${REPO}/git/ref/heads/master`]: { object: { sha: SHA_NEW } },
    [`/repos/${REPO}/actions/workflows/ci.yml/runs?branch=master&event=push&head_sha=${SHA_NEW}&per_page=100&page=1`]: listPage('workflow_runs', [
      masterRun({ id: 5001, run_attempt: 2 }),
    ]),
    [`/repos/${REPO}/actions/runs/5001/attempts/2`]: masterRun({ id: 5001, run_attempt: 2 }),
    [`/repos/${REPO}/actions/runs/5001/artifacts?per_page=100&page=1`]: listPage('artifacts', [
      { id: 9001, name: 'lighthouse-pages-attempt-1', expired: false, size_in_bytes: 2048 },
      { id: 9002, name: 'lighthouse-pages-attempt-2', expired: true, size_in_bytes: 2048 },
    ]),
    [`/repos/${REPO}/actions/runs/5001/jobs?filter=all&per_page=100&page=1`]: listPage('jobs', [
      { name: 'metrics / metrics', run_attempt: 1, status: 'completed', conclusion: 'success', started_at: '2026-12-13T10:00:00Z' },
      { name: 'metrics / metrics', run_attempt: 2, status: 'completed', conclusion: 'success', started_at: '2026-12-13T11:00:00Z' },
    ]),
  });
  await assert.rejects(
    () => verifyPublish({
      api: expiredWinningApi, repository: REPO, defaultBranch: 'master',
      expectedRunId: 5001, expectedRunSha: SHA_NEW, expectedArtifactId: 9002,
    }),
    /no longer has an unexpired/,
  );

  // HEAD moves while run/artifact lookups are in flight -> final HEAD recheck marks stale.
  let headChecks = 0;
  const movedDuringLookupApi = makeApi({
    [`/repos/${REPO}/git/ref/heads/master`]: () => {
      headChecks += 1;
      return { object: { sha: headChecks === 1 ? SHA_NEW : SHA_OLD } };
    },
    [`/repos/${REPO}/actions/workflows/ci.yml/runs?branch=master&event=push&head_sha=${SHA_NEW}&per_page=100&page=1`]: listPage('workflow_runs', [
      masterRun({ id: 5001 }),
    ]),
    [`/repos/${REPO}/actions/runs/5001/attempts/1`]: masterRun({ id: 5001 }),
    [`/repos/${REPO}/actions/runs/5001/artifacts?per_page=100&page=1`]: listPage('artifacts', [
      { id: 9001, name: 'lighthouse-pages-attempt-1', expired: false, size_in_bytes: 2048 },
    ]),
    [`/repos/${REPO}/actions/runs/5001/jobs?filter=all&per_page=100&page=1`]: listPage('jobs', [
      { name: 'metrics / metrics', run_attempt: 1, status: 'completed', conclusion: 'success', started_at: '2026-12-13T10:00:00Z' },
    ]),
  });
  const movedMidVerify = await verifyPublish({
    api: movedDuringLookupApi, repository: REPO, defaultBranch: 'master',
    expectedRunId: 5001, expectedRunSha: SHA_NEW, expectedArtifactId: 9001,
  });
  assert.equal(movedMidVerify.stale, true);
  assert.match(movedMidVerify.reason, /during deploy verification/);
});

test('extractBundle extracts only EXPECTED_FILES and rejects empty entries', async t => {
  const dir = mkdtempSync(path.join(tmpdir(), 'loveit-pages-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));

  const api = makeApi({
    [`/repos/${REPO}/actions/artifacts/8000/zip`]: Buffer.from('fake-zip'),
  });
  const files = await extractBundle({
    api, repository: REPO, artifactId: 8000, outDir: dir, readZip: (_zip, file) => Buffer.from(`content:${file}`),
  });
  assert.deepEqual(files, [...EXPECTED_FILES]);
  for (const file of EXPECTED_FILES) {
    assert.equal(readFileSync(path.join(dir, file), 'utf8'), `content:${file}`);
  }

  await assert.rejects(
    () => extractBundle({ api, repository: REPO, artifactId: 8000, outDir: dir, readZip: () => Buffer.alloc(0) }),
    /empty/,
  );
});

test('main prepares outputs, verifies with --verify, and skips cleanly when stale', async t => {
  const dir = mkdtempSync(path.join(tmpdir(), 'loveit-pages-main-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const eventPath = path.join(dir, 'event.json');
  const outPath = path.join(dir, 'github.out');
  const verifyOutPath = path.join(dir, 'verify.out');
  const skipOutPath = path.join(dir, 'skip.out');
  const pagesDir = path.join(dir, 'pages');
  writeFileSync(eventPath, JSON.stringify({ workflow_run: masterRun() }));

  const api = makeApi({
    [`/repos/${REPO}/git/ref/heads/master`]: { object: { sha: SHA_NEW } },
    [`/repos/${REPO}/actions/workflows/ci.yml/runs?branch=master&event=push&head_sha=${SHA_NEW}&per_page=100&page=1`]: listPage('workflow_runs', [
      masterRun(),
    ]),
    [`/repos/${REPO}/actions/runs/5001/attempts/1`]: masterRun(),
    [`/repos/${REPO}/actions/runs/5001/artifacts?per_page=100&page=1`]: listPage('artifacts', [
      { id: 9001, name: 'lighthouse-pages-attempt-1', expired: false, size_in_bytes: 2048 },
    ]),
    [`/repos/${REPO}/actions/runs/5001/jobs?filter=all&per_page=100&page=1`]: listPage('jobs', [
      { name: 'metrics / metrics', run_attempt: 1, status: 'completed', conclusion: 'success', started_at: '2026-12-13T10:00:00Z' },
    ]),
    [`/repos/${REPO}/actions/artifacts/9001/zip`]: Buffer.from('fake-zip'),
    // The history: a site that has none yet, and no other run to add.
    [`/repos/${REPO}/pages`]: { html_url: 'https://metrics.example/' },
    [`/repos/${REPO}/actions/runs/5001`]: masterRun({ created_at: '2026-12-13T10:00:00Z' }),
    [`/repos/${REPO}/actions/workflows/ci.yml/runs?branch=master&event=push&status=success&per_page=100`]: listPage('workflow_runs', [masterRun()]),
  });
  const bundleSummary = { ...metricsSummary, lighthouseVersion: '13.8.0', commit: SHA_NEW, runId: 5001, generatedAt: '2026-12-13 10:20 UTC' };

  await main({
    argv: [],
    api,
    log: () => {},
    readZip: (_zip, file) => Buffer.from(file.endsWith('summary.json') ? JSON.stringify(bundleSummary) : `ok:${file}`),
    fetchImpl: async () => new Response('', { status: 404 }),
    env: {
      GITHUB_REPOSITORY: REPO,
      DEFAULT_BRANCH: 'master',
      EVENT_NAME: 'workflow_run',
      GITHUB_EVENT_PATH: eventPath,
      GITHUB_RUN_ATTEMPT: '2',
      PAGES_OUT_DIR: pagesDir,
      GITHUB_OUTPUT: outPath,
    },
  });
  assert.equal(
    readFileSync(outPath, 'utf8'),
    `skip=false\nprepare_attempt=2\nrun_id=5001\nrun_sha=${SHA_NEW}\nartifact_id=9001\n`,
  );
  assert.equal(readFileSync(path.join(pagesDir, 'lighthouse/home-mobile.html'), 'utf8'), 'ok:lighthouse/home-mobile.html');
  // The index page is rendered again from the bundle's summary, with the history.
  const [first, ...others] = parseHistory(readFileSync(path.join(pagesDir, 'lighthouse/history.json'), 'utf8'));
  assert.deepEqual([first.runId, first.commit, first.date, first.lighthouseVersion, others.length], [5001, SHA_NEW, '2026-12-13T10:00:00Z', '13.8.0', 0]);
  const index = readFileSync(path.join(pagesDir, 'index.html'), 'utf8');
  assert.match(index, /CI run #5001/);
  assert.match(index, /Updated 2026-12-13 10:20 UTC/);
  assert.match(index, /rel="icon"/);
  assert.match(index, /href="lighthouse\/history\.json"/);
  // So is the Simplified Chinese one, next to its copy of the reports.
  assert.equal(readFileSync(path.join(pagesDir, 'zh-cn/lighthouse/home-mobile.html'), 'utf8'), 'ok:zh-cn/lighthouse/home-mobile.html');
  const chineseIndex = readFileSync(path.join(pagesDir, 'zh-cn/index.html'), 'utf8');
  assert.match(chineseIndex, /<html lang="zh-CN">/);
  assert.match(chineseIndex, />CI 运行 #5001</);
  assert.match(chineseIndex, /href="\.\.\/lighthouse\/history\.json"/);

  // --verify confirms the prepared bundle is still current.
  await main({
    argv: ['--verify'],
    api,
    log: () => {},
    env: {
      GITHUB_REPOSITORY: REPO,
      DEFAULT_BRANCH: 'master',
      EXPECTED_RUN_ID: '5001',
      EXPECTED_RUN_SHA: SHA_NEW,
      EXPECTED_ARTIFACT_ID: '9001',
      GITHUB_OUTPUT: verifyOutPath,
    },
  });
  assert.equal(readFileSync(verifyOutPath, 'utf8'), 'stale=false\n');

  // When stale, main writes skip=true without downloading the artifact.
  const staleApi = makeApi({
    [`/repos/${REPO}/git/ref/heads/master`]: { object: { sha: SHA_OLD } },
  });
  await main({
    argv: [],
    api: staleApi,
    log: () => {},
    env: {
      GITHUB_REPOSITORY: REPO,
      DEFAULT_BRANCH: 'master',
      EVENT_NAME: 'workflow_run',
      GITHUB_EVENT_PATH: eventPath,
      GITHUB_OUTPUT: skipOutPath,
    },
  });
  assert.match(readFileSync(skipOutPath, 'utf8'), /^skip=true$/m);
  assert.equal(staleApi.calls.length, 1);
});
