// Turns a Lighthouse result into an HTML report in another language without
// measuring again: a result records where each of its strings is used, so
// Lighthouse's swapLocale can replace them. Strings that Lighthouse has not
// translated stay in English. Loads the Lighthouse that Lighthouse CI runs, so
// the translations and the report match the version that measured.
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { root } from './tools.mjs';

let modules;
async function lighthouseModules() {
  if (!modules) {
    const lhci = createRequire(path.join(root, 'node_modules/@lhci/cli/src/cli.js'));
    const directory = path.dirname(lhci.resolve('lighthouse/package.json'));
    const load = file => import(pathToFileURL(path.join(directory, file)).href);
    modules = Promise.all([
      load('shared/localization/swap-locale.js'),
      load('report/generator/report-generator.js'),
    ]).then(([{ swapLocale }, { ReportGenerator }]) => ({ swapLocale, ReportGenerator }));
  }
  return modules;
}

// Returns the HTML report of `lhr` in Lighthouse's `locale`, such as "zh",
// marked as written in `lang`, such as "zh-CN". Leaves `lhr` unchanged.
export async function localizedReport(lhr, { locale, lang }) {
  const { swapLocale, ReportGenerator } = await lighthouseModules();
  const html = ReportGenerator.generateReportHtml(swapLocale(lhr, locale).lhr);
  // The report's template marks every report as English.
  return html.replace('<html lang="en">', `<html lang="${lang}">`);
}
