import assert from 'node:assert/strict';
import test from 'node:test';
import { localizedReport } from '../scripts/lighthouse-locale.mjs';

// The smallest result swapLocale accepts: one string, and where it is used.
const result = () => ({
  lighthouseVersion: '13.8.0',
  configSettings: { locale: 'en-US' },
  categories: { performance: { id: 'performance', title: 'Performance', score: 1, auditRefs: [] } },
  audits: {},
  i18n: { icuMessagePaths: { 'core/config/default-config.js | performanceCategoryTitle': ['categories.performance.title'] } },
});

test('translates a Lighthouse result into a report in another language', async () => {
  const lhr = result();
  const html = await localizedReport(lhr, { locale: 'zh', lang: 'zh-CN' });
  assert.match(html, /<html lang="zh-CN">/);
  assert.doesNotMatch(html, /<html lang="en">/);
  // The report renders the result it embeds, now with the Chinese strings.
  assert.match(html, /"title":"性能"/);
  assert.match(html, /"locale":"zh"/);
  assert.match(html, /"score":1/);
  assert.deepEqual(lhr, result());

  await assert.rejects(() => localizedReport(lhr, { locale: 'zh-CN', lang: 'zh-CN' }), /Unsupported locale 'zh-CN'/);
});
