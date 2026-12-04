// P-007 isolated browser producer. No ledger, Git, publishing or real learner context.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const UNIT_ID = 'math-quadratic-qf01';
export const WIDTHS = Object.freeze([320, 390, 430, 1440]);
export const STAGE_COUNTS = Object.freeze([3, 4, 6, 4, 3, 9, 8, 6, 5]);
export const REQUIRED_IDS = Object.freeze(`
qf01-n01-answer
qf01-r5-n01-product-value-answer
qf01-n02-answer
qf01-r4-n03-negative-input-answer
qf01-r5-n03-negative-product-sign-answer
qf01-n04-answer
qf01-r3-n04-value-meaning-answer
qf01-r4-n05-expression-input-answer
qf01-r3-n05-parenthesis-reason-answer
qf01-r4-n06-distribution-first-factor-answer
qf01-r4-n06-distribution-product-sign-answer
qf01-r5-n06-negative-product-magnitude-answer
qf01-r4-n07-combine-constants-answer
qf01-r4-n08-square-negative-input-answer
qf01-r5-n08-square-second-factor-answer
qf01-r4-n08-negative-square-product-answer
qf01-n09-answer
qf01-r5-n10-square-exponent-answer
qf01-r3-n10-square-value-answer
qf01-n10-answer
qf01-r4-n11-square-expression-input-answer
qf01-r4-n12a-second-distribution-factor-answer
qf01-r5-n12b-square-exponent-answer
qf01-r4-n12b-linear-product-sign-answer
qf01-r5-n12c-negative-linear-operand-answer
qf01-r4-n12c-constant-product-sign-answer
qf01-r3-n12c-constant-product-answer
qf01-n12-answer
qf01-r4-n13-final-constant-answer
qf01-r3-n14-boundary-answer
qf01-r5-n14-perimeter-x-coefficient-answer
qf01-r4-n14-perimeter-given-answer
qf01-r5-n15-common-divisor-answer
qf01-r4-n15-divided-perimeter-answer
qf01-r3-n16-target-answer
qf01-r5-n16-subtract-x-sign-answer
qf01-r5-n16-remaining-x-answer
qf01-n17-answer
qf01-r5-n18-add-x-answer
qf01-r4-n18-reverse-reading-relation-answer
qf01-n19-answer
qf01-r5-n19-zero-height-answer
qf01-r5-n19-zero-width-answer
qf01-r5-n21-upper-bound-relation-answer
qf01-n22-answer
qf01-r5-n22-remove-negative-x-sign-answer
qf01-r5-n22-subtract-y-answer
qf01-r5-n22-inverse-return-sign-answer
`.trim().split(/\s+/));
export const STAGE_IDS = Object.freeze(STAGE_COUNTS.map((_, i) => `qf01-stage-${i + 1}`));
const HEX = /^[0-9a-f]{64}$/;
const sha = value => crypto.createHash('sha256').update(value).digest('hex');
const jsonBytes = value => Buffer.from(JSON.stringify(value, null, 2) + '\n');
const scriptFile = fileURLToPath(import.meta.url);
const contains = (parent, child) => { const r = path.relative(parent, child); return r === '' || (!path.isAbsolute(r) && r !== '..' && !r.startsWith('..' + path.sep)); };
const relativeFile = value => typeof value === 'string' && value.length && !value.includes('\\') && !value.includes(':') && !value.startsWith('/') && value.split('/').every(p => p && p !== '.' && p !== '..');

export function expectedImageKeys() {
  return [
    ...STAGE_COUNTS.flatMap((_, i) => [`stage-${i + 1}-initial`, `stage-${i + 1}-wrong`]),
    ...REQUIRED_IDS.map(id => `judgment-${id}-correct`),
    ...STAGE_COUNTS.map((_, i) => `history-stage-${i + 1}`),
    'history-full', 'reload', 'revision4-archive',
  ];
}

export function validateBrowserContract(contract, width) {
  assert.equal(contract?.schemaVersion, 'qf01-revision5-binding/1', 'CONTRACT_SCHEMA');
  assert.equal(contract.qf01?.unitId, UNIT_ID, 'CONTRACT_UNIT');
  assert.equal(contract.qf01?.revision, 5, 'CONTRACT_REVISION');
  assert.equal(contract.qf01?.decisions, 48, 'CONTRACT_DECISIONS');
  assert.equal(contract.qf01?.stages, 9, 'CONTRACT_STAGES');
  assert.deepEqual(contract.qf01.requiredIds, REQUIRED_IDS, 'CONTRACT_48_ID_ORDER');
  assert.deepEqual(contract.widths, WIDTHS, 'CONTRACT_FOUR_WIDTHS');
  assert(WIDTHS.includes(width), 'WIDTH_REQUIRED');
  assert(typeof contract.basePath === 'string' && contract.basePath.startsWith('/') && contract.basePath.endsWith('/'), 'CONTRACT_BASE_PATH');
  assert(typeof contract.storageKey === 'string' && contract.storageKey.length, 'CONTRACT_STORAGE');
  assert(HEX.test(contract.input?.sourceSnapshotSHA256 ?? ''), 'CONTRACT_SNAPSHOT_REQUIRED');
  assert(Array.isArray(contract.input.appFiles) && contract.input.appFiles.length, 'CONTRACT_FILES_REQUIRED');
  const seen = new Set();
  for (const row of contract.input.appFiles) {
    assert(relativeFile(row.path) && !seen.has(row.path), 'CONTRACT_FILE_PATH'); seen.add(row.path);
    assert(Number.isSafeInteger(row.bytes) && row.bytes >= 0 && HEX.test(row.sha256), 'CONTRACT_FILE_DESCRIPTOR');
  }
  return contract;
}

export function validateBrowserReport(report) {
  assert.equal(report.schemaVersion, 'qf01-revision5-browser/1');
  assert.equal(report.status, 'PASS'); assert.deepEqual(report.failures, []);
  assert.equal(report.unitId, UNIT_ID); assert.equal(report.revision, 5); assert(WIDTHS.includes(report.width));
  assert.deepEqual(report.requiredIds, REQUIRED_IDS); assert.deepEqual(report.stageCounts, STAGE_COUNTS);
  assert.deepEqual(report.coverage.correctIds, REQUIRED_IDS); assert.deepEqual(report.coverage.wrongIds, REQUIRED_IDS);
  assert.deepEqual(report.coverage.stageIds, STAGE_IDS); assert.deepEqual(report.coverage.historyStageIds, STAGE_IDS);
  for (const name of ['version', 'formulas', 'resultPanelAbsent', 'history', 'keyboard', 'reload', 'archive']) assert.equal(report.checks[name], true, 'CHECK_' + name);
  assert(Object.values(report.checks).every(v => v === true), 'FAILED_ADDITIONAL_CHECK');
  assert(HEX.test(report.contractSHA256));
  assert.deepEqual(Object.keys(report.identity).sort(), ['attempt', 'buildManifestSHA256', 'candidateSHA', 'runId', 'snapshotHash'].sort());
  assert(HEX.test(report.identity.snapshotHash) && HEX.test(report.identity.buildManifestSHA256));
  assert(report.identity.candidateSHA === null || /^[0-9a-f]{40}$/.test(report.identity.candidateSHA));
  assert(report.identity.runId === null || /^\d+$/.test(report.identity.runId));
  assert(report.identity.attempt === null || Number.isSafeInteger(report.identity.attempt) && report.identity.attempt > 0);
  assert(report.identity.runId === null && report.identity.attempt === null || report.identity.runId !== null && report.identity.attempt !== null && report.identity.candidateSHA !== null, 'CI_IDENTITY_COMPLETE');
  assert.deepEqual(report.expectedImageKeys, expectedImageKeys());
  assert.deepEqual(report.images.map(i => i.key).sort(), expectedImageKeys().sort(), 'IMAGE_EXACT_COVERAGE');
  assert.equal(new Set(report.images.map(i => i.path)).size, report.images.length, 'IMAGE_PATH_ALIAS');
  for (const row of report.images) assert(relativeFile(row.path) && Number.isSafeInteger(row.bytes) && row.bytes > 8 && HEX.test(row.sha256), 'IMAGE_DESCRIPTOR');
  return report;
}

function checkSourceFiles(sourceRoot, files) {
  for (const row of files) {
    const target = path.resolve(sourceRoot, row.path);
    assert(contains(sourceRoot, target), 'SOURCE_PATH_ESCAPE');
    let current = sourceRoot;
    for (const part of row.path.split('/')) { current = path.join(current, part); assert(!fs.lstatSync(current).isSymbolicLink(), 'SOURCE_ALIAS'); }
    assert(fs.lstatSync(target).isFile(), 'SOURCE_NOT_REGULAR');
    const raw = fs.readFileSync(target); assert.equal(raw.length, row.bytes, 'SOURCE_BYTES_' + row.path); assert.equal(sha(raw), row.sha256, 'SOURCE_SHA_' + row.path);
  }
}

async function loadActualUnits(sourceRoot, pinnedPaths) {
  const require = createRequire(path.join(sourceRoot, 'package.json'));
  const esbuild = createRequire(require.resolve('vite/package.json'))('esbuild');
  const entry = `export {mathQuadraticQF01Revision5Unit as current} from './src/data/textbook/math/quadratic/qf01Revision5.ts'; export {mathQuadraticQF01Revision4Unit as previous} from './src/data/textbook/math/quadratic/qf01Revision4.ts';`;
  const compiled = await esbuild.build({ stdin: { contents: entry, resolveDir: sourceRoot, sourcefile: 'p007-browser-memory-entry.ts' }, absWorkingDir: sourceRoot, platform: 'node', format: 'cjs', bundle: true, packages: 'external', write: false, metafile: true, logLevel: 'silent' });
  for (const input of Object.keys(compiled.metafile.inputs)) {
    if (input === 'p007-browser-memory-entry.ts') continue;
    const absolute = path.resolve(sourceRoot, input), relative = path.relative(sourceRoot, absolute).split(path.sep).join('/');
    assert(contains(sourceRoot, absolute) && pinnedPaths.has(relative), 'UNPINNED_UNIT_INPUT_' + relative);
  }
  const module = { exports: {} };
  // This bundle is reconstructed solely from the supplied, hash-checked material checkout.
  new Function('require', 'module', 'exports', compiled.outputFiles[0].text)(require, module, module.exports);
  const { current, previous } = module.exports;
  assert.equal(current.unitId, UNIT_ID); assert.equal(current.revision, 5); assert.deepEqual(current.requiredInteractionRefs, REQUIRED_IDS);
  assert.equal(previous.unitId, UNIT_ID); assert.equal(previous.revision, 4);
  return { current, previous, require };
}

function snapshot(root) {
  const stage = root.querySelector('.math-textbook-stage--current') ?? root;
  const visible = el => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.display !== 'none' && !['hidden', 'collapse'].includes(s.visibility) && !el.closest('details:not([open])'); };
  const text = el => { const c = el.cloneNode(true); c.querySelectorAll('.katex-html,[aria-hidden=true],.typeset-probe').forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); };
  const body = [...stage.querySelectorAll('[data-source-block]')].filter(el => visible(el) && !el.parentElement?.closest('[data-source-block]')).map(el => ({ id: el.dataset.sourceBlock, text: text(el) }));
  const overflow = [];
  for (const el of stage.querySelectorAll('.katex-html,button[data-testid^="textbook-item-"]')) {
    if (!visible(el) || el.closest('.typeset-probe,.typeset-inline-probe')) continue;
    const r = el.getBoundingClientRect(), owner = el.closest('.reading-inline-choice-panel') ?? stage, a = owner.getBoundingClientRect();
    if (r.left < a.left - 2 || r.right > a.right + 2) overflow.push({ left: Math.round(r.left - a.left), right: Math.round(r.right - a.right) });
  }
  return {
    stageId: stage.dataset.testid?.replace('math-textbook-stage-', '') ?? null,
    headings: [...stage.querySelectorAll('.math-textbook-stage-active-title h2')].filter(visible).map(text),
    formulas: [...stage.querySelectorAll('annotation[encoding="application/x-tex"]')].map(el => el.textContent),
    numbers: [...stage.querySelectorAll('[data-equation-number] .numbered-equation-label,.reading-equation-number')].filter(visible).map(text),
    resultPanels: stage.querySelectorAll('.first-theme-recorded-results--current,.qf01-recorded-conclusion').length,
    nextEnabled: [...stage.querySelectorAll('button.math-textbook-next-stage')].filter(el => visible(el) && !el.disabled).length,
    mathErrors: stage.querySelectorAll('.katex-error').length, overflow, body,
  };
}

const HISTORY_SOURCES = [
  ['qf01-r3-c1-s01-p06'], ['qf01-r3-c1-s02-p01', 'qf01-r3-c1-s02-f01', 'qf01-r3-c1-s02-f03'],
  ['qf01-r3-c1-s03-f03'], ['qf01-r3-c2-s04-p01', 'qf01-r3-c2-s04-f04'], ['qf01-r3-c2-s05-f04'],
  ['qf01-r3-c2-s06-f09'], ['qf01-r3-c3-s07-f07'], ['qf01-r3-c3-s08-f04', 'qf01-r3-c3-s08-p07'],
  ['qf01-r3-c3-s09-f03', 'qf01-r3-c3-s09-p08', 'qf01-r3-c3-s09-f05', 'qf01-r3-c3-s09-p09'],
];
const EXPONENT_SLOTS = new Set(['qf01-r5-n10-square-exponent-answer', 'qf01-r5-n12b-square-exponent-answer']);
const CHECKED_SLOTS = new Set([...EXPONENT_SLOTS, 'qf01-r4-n03-negative-input-answer', 'qf01-r4-n05-expression-input-answer',
  'qf01-r4-n08-square-negative-input-answer', 'qf01-r4-n11-square-expression-input-answer',
  'qf01-r4-n15-divided-perimeter-answer', 'qf01-r5-n21-upper-bound-relation-answer']);

async function measureSlot(slot, exponent) {
  return slot.evaluate((button, exponent) => {
    const bounds = button.getBoundingClientRect();
    const row = button.closest('.typeset-line');
    const previous = row?.closest('.transformation-equation')?.previousElementSibling?.querySelector('.typeset-line:last-child');
    const ink = [...(previous?.querySelectorAll('.katex-html') ?? [])].map(el => el.getBoundingClientRect());
    const anchor = button.closest('.qf01-exponent-slot')?.parentElement?.previousElementSibling?.querySelector('.katex-html');
    const style = getComputedStyle(button);
    const outline = button.matches(':focus-visible, :hover') && style.outlineStyle !== 'none'
      ? Math.max(0, parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset)) : 0;
    const near = [...(row?.querySelectorAll('.katex-html') ?? [])].map(el => el.getBoundingClientRect());
    const overlaps = near.some(box => box.width && box.height && bounds.left - outline < box.right - .5
      && bounds.right + outline > box.left + .5 && bounds.top - outline < box.bottom && bounds.bottom + outline > box.top);
    return { width: bounds.width, height: bounds.height, overlaps,
      rise: exponent && anchor ? anchor.getBoundingClientRect().bottom - bounds.bottom : null,
      previousGap: ink.length ? bounds.top - outline - Math.max(...ink.map(box => box.bottom)) : null };
  }, exponent);
}
const canon = value => value.replace(/^\{\}(?=[+\-=])/, '').replaceAll('−', '-').replaceAll('×', '\\times').replace(/\s+/g, '');
function checkView(view) {
  assert.equal(view.headings.length, 1, 'ONE_STAGE_HEADING'); assert.equal(view.resultPanels, 0, 'RESULT_PANEL_REMOVED');
  assert.equal(view.mathErrors, 0, 'KATEX_ERROR'); assert.deepEqual(view.overflow, [], 'VISIBLE_MATH_OVERFLOW');
}
function checkCompletedStage(index, view) {
  checkView(view); assert.equal(view.nextEnabled, index < 8 ? 1 : 0, 'NEXT_COMPLETION_GATE');
  const formulas = view.formulas.map(canon);
  const includes = target => assert(formulas.includes(canon(target)), 'COMPLETED_FORMULA_' + target);
  if (index === 0) includes('8-6');
  if (index === 1) { includes('-10'); assert(view.body.some(b => b.id === 'qf01-r3-c1-s02-p02' && b.text.includes('元の規則にある6'))); }
  if (index === 2) includes('4a-10');
  if (index === 3) { includes('0'); assert.equal(formulas.filter(f => f === canon('(-1)\\times(-1)')).length, 1, 'NO_DUPLICATE_SQUARE_PRODUCT'); }
  if (index === 4) assert.equal(formulas.filter(f => f === '4-1').length, 1, 'NO_DUPLICATE_FOUR_MINUS_ONE');
  if (index === 5) { assert.deepEqual(view.numbers, ['(6)', '(7)']); assert(!view.body.some(b => b.text.includes('親の式'))); }
  if (index === 6) { includes('20-x'); assert(view.body.some(b => b.id === 'qf01-r3-c3-s07-p07' && b.text.includes('それぞれ'))); }
  if (index === 7) { includes('0<x<20'); assert(view.body.some(b => b.id === 'qf01-r3-c3-s08-p07' && b.text.includes('定義域に含めません'))); }
  if (index === 8) { includes('0<y<20'); assert.equal(formulas.filter(f => f === '20-20+y').length, 1); assert(!view.body.some(b => b.id === 'qf01-r3-c3-s09-f02')); }
}

/** One width only. `contract` is the actual contract file path, not a fabricated object. */
export async function runQF01Revision5Browser(options) {
  assert(options && typeof options.sourceRoot === 'string' && typeof options.contract === 'string', 'EXPLICIT_INPUT_PATHS');
  const sourceRoot = fs.realpathSync(options.sourceRoot), contractPath = fs.realpathSync(options.contract);
  const contractRaw = fs.readFileSync(contractPath), contract = validateBrowserContract(JSON.parse(contractRaw), options.width);
  const url = new URL(options.appURL);
  assert(['http:', 'https:'].includes(url.protocol) && ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname), 'LOCAL_BROWSER_URL_ONLY');
  assert.equal(url.pathname, contract.basePath, 'APP_BASE_PATH'); assert(!url.search && !url.hash, 'APP_BASE_URL_ONLY');
  assert(options.storageKey === undefined || options.storageKey === contract.storageKey, 'STORAGE_KEY_MISMATCH');
  const storageKey = contract.storageKey, width = options.width, candidateSHA = options.sourceSHA ?? null;
  const identity = { candidateSHA, snapshotHash: contract.input.sourceSnapshotSHA256, runId: options.runId ?? null, attempt: options.attempt ?? null, buildManifestSHA256: options.buildManifestSHA256 };
  assert(candidateSHA === null || /^[0-9a-f]{40}$/.test(candidateSHA), 'CANDIDATE_SHA'); assert(HEX.test(identity.buildManifestSHA256 ?? ''), 'BUILD_MANIFEST_REQUIRED');
  assert(identity.runId === null && identity.attempt === null || /^\d+$/.test(identity.runId) && Number.isSafeInteger(identity.attempt) && identity.attempt > 0, 'RUN_ID_ATTEMPT_PAIR');
  if (identity.runId !== null) assert(candidateSHA !== null, 'CI_CANDIDATE_REQUIRED');
  const out = path.resolve(options.evidenceDir ?? ''); assert(options.evidenceDir && !fs.existsSync(out), 'FRESH_EVIDENCE_DIR_REQUIRED');
  let ancestor = path.dirname(out); while (!fs.existsSync(ancestor)) ancestor = path.dirname(ancestor);
  const realOut = path.resolve(fs.realpathSync(ancestor), path.relative(ancestor, out));
  assert(!contains(sourceRoot, realOut) && !contains(realOut, sourceRoot), 'EVIDENCE_SOURCE_DISJOINT');
  checkSourceFiles(sourceRoot, contract.input.appFiles);
  const { current, previous, require } = await loadActualUnits(sourceRoot, new Set(contract.input.appFiles.map(row => row.path)));
  const items = new Map(current.sections.flatMap(s => s.items.map(i => [i.id, i])));
  const htmlResponse = await fetch(url); assert.equal(htmlResponse.status, 200, 'APP_HTTP_STATUS'); const htmlSHA256 = sha(Buffer.from(await htmlResponse.arrayBuffer()));
  fs.mkdirSync(out, { recursive: true }); fs.mkdirSync(path.join(out, 'images'));
  const report = {
    schemaVersion: 'qf01-revision5-browser/1', status: 'RUNNING', identity, contractSHA256: sha(contractRaw),
    unitId: UNIT_ID, revision: 5, width, viewport: { width, height: 900 }, requiredIds: [...REQUIRED_IDS], stageCounts: [...STAGE_COUNTS],
    scope: 'one-width-current-candidate-browser-only', appURL: url.href, entryHTMLSHA256: htmlSHA256, scriptSHA256: sha(fs.readFileSync(scriptFile)), startedAt: new Date().toISOString(),
    disclosures: { reviewer: '/root/axis_review', priorCreationContributions: true, rationalePreviouslyRead: true, independent: false, sourceFirst: false, firstPass: false },
    coverage: { correctIds: [], wrongIds: [], stageIds: [], historyStageIds: [] },
    checks: { version: false, formulas: false, resultPanelAbsent: false, history: false, keyboard: false, reload: false, archive: false, sourcePins: false, imageManifest: false },
    stages: [], judgments: [], history: [], slotLayout: [], images: [], expectedImageKeys: expectedImageKeys(), failures: [], pageErrors: [],
    limits: ['Fresh isolated Chromium contexts; never real learner storage.', 'Fixture/raw storage values are not exported. Hashes describe test-only preservation.', 'Viewport screenshots and DOM/math checks are finite technical evidence, not independent teaching review or user acceptance.', 'A four-width aggregate requires four genuine width reports; this report covers one width only.'],
  };
  let browser, context, archiveContext, activePage, position = 'launch';
  const settle = async page => { await page.evaluate(async () => { await document.fonts.ready; await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))); }); };
  const attach = page => { activePage = page; page.setDefaultTimeout(15000); page.on('pageerror', error => report.pageErrors.push(error.message)); };
  const stored = page => page.evaluate(({ storageKey, id }) => JSON.parse(localStorage.getItem(storageKey) ?? 'null')?.state?.textbookProgress?.[id] ?? null, { storageKey, id: UNIT_ID });
  const resolvedCount = value => REQUIRED_IDS.filter(id => value?.answers?.[id]?.resolved).length;
  const shot = async (key, metadata = {}) => {
    assert(expectedImageKeys().includes(key) && !report.images.some(row => row.key === key), 'UNEXPECTED_OR_DUPLICATE_IMAGE');
    await settle(activePage); const raw = await activePage.screenshot({ fullPage: false, animations: 'disabled' });
    assert(raw.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), 'SCREENSHOT_PNG');
    const relative = 'images/' + key + '.png'; fs.writeFileSync(path.join(out, relative), raw);
    report.images.push({ key, path: relative, bytes: raw.length, sha256: sha(raw), ...metadata });
  };
  const press = async locator => { await locator.focus(); await locator.press('Enter'); await settle(activePage); };
  const checkSlot = async (slot, id, state) => {
    if (!CHECKED_SLOTS.has(id)) return;
    const exponent = EXPONENT_SLOTS.has(id), result = await measureSlot(slot, exponent);
    report.slotLayout.push({ id, state, ...result });
    assert(result.width >= 44 && result.height >= 44, 'CHOICE_TOUCH_TARGET_' + id);
    assert(!result.overlaps, 'CHOICE_OVERLAPS_FORMULA_' + id);
    assert(result.previousGap === null || result.previousGap >= 1, 'CHOICE_OVERLAPS_PREVIOUS_FORMULA_' + id);
    if (exponent) assert(result.rise >= 3, 'EXPONENT_POSITION_' + id);
  };
  const focusIs = async (page, expected) => page.waitForFunction(expected => {
    const el = document.activeElement;
    return expected === 'NEXT' ? el?.getAttribute('data-testid') === 'math-textbook-next-stage' : expected === 'FINAL' ? el?.getAttribute('data-source-block') === 'qf01-r3-c3-s09-p09' : el?.getAttribute('data-testid') === 'textbook-item-' + expected;
  }, expected);
  const route = new URL(url); route.hash = '/learning/textbook/' + UNIT_ID;
  try {
    const chromium = options.chromium ?? require('@playwright/test').chromium;
    browser = await chromium.launch(options.executablePath ? { executablePath: options.executablePath } : {});
    context = await browser.newContext({ viewport: report.viewport }); const page = await context.newPage(); attach(page);
    await page.goto(route.href); const flow = page.getByTestId('textbook-reading-flow').last(); await flow.waitFor(); await settle(page);
    assert.equal(await flow.getAttribute('data-qf01-revision'), '5', 'ACTUAL_REVISION5'); assert.equal(resolvedCount(await stored(page)), 0, 'FRESH_CONTEXT'); report.checks.version = true;
    let offset = 0;
    for (let index = 0; index < 9; index++) {
      const stageId = STAGE_IDS[index], stageNumber = index + 1; position = stageId + ':initial';
      const initial = await flow.evaluate(snapshot); checkView(initial); assert.equal(initial.stageId, stageId); assert.equal(initial.nextEnabled, 0, 'NO_NEXT_BEFORE_COMPLETE');
      report.coverage.stageIds.push(stageId); const stage = { stageId, initial, judgmentIds: [] }; report.stages.push(stage);
      await shot(`stage-${stageNumber}-initial`, { role: 'stage', state: 'initial', stageId });
      for (let local = 0; local < STAGE_COUNTS[index]; local++, offset++) {
        const id = REQUIRED_IDS[offset], item = items.get(id); assert(item, 'SOURCE_ITEM'); position = id;
        const slot = flow.getByTestId('textbook-item-' + id); await slot.waitFor({ state: 'visible' }); assert.equal(await slot.count(), 1, 'ONE_ACTIVE_SLOT');
        const pre = await flow.evaluate(snapshot); checkView(pre); assert.equal(pre.stageId, stageId); assert.equal(pre.nextEnabled, 0);
        const before = await stored(page); assert.equal(resolvedCount(before), offset, 'BEFORE_RESOLVED_COUNT');
        if (CHECKED_SLOTS.has(id)) { await slot.focus(); await settle(page); await checkSlot(slot, id, 'unanswered'); }
        await press(slot); const panel = flow.getByTestId('inline-choice-panel-' + id); await panel.waitFor({ state: 'visible' });
        const choiceValues = await panel.locator('button[data-testid^="textbook-choice-"]').evaluateAll(els => els.map(el => ({ id: el.dataset.testid, value: el.getAttribute('aria-label')?.replace(/^候補\d+、/, '') })));
        assert.deepEqual(choiceValues.map(c => c.value).sort(), [...item.choices].sort(), 'ACTUAL_CHOICE_SET');
        const correct = choiceValues.filter(c => [item.answer, ...item.acceptedAnswers].includes(c.value)); assert.equal(correct.length, 1, 'UNAMBIGUOUS_CORRECT_CHOICE');
        const wrong = choiceValues.find(c => c.id !== correct[0].id); assert(wrong, 'WRONG_ALTERNATIVE_REQUIRED');
        await press(panel.getByTestId(wrong.id)); await focusIs(page, id); assert.equal(resolvedCount(await stored(page)), offset, 'WRONG_MUST_NOT_ADVANCE');
        await press(slot); const hint = flow.getByTestId('textbook-hint-' + id); await hint.waitFor({ state: 'visible' });
        const feedback = (await hint.innerText()).trim(); assert(feedback.length > 2, 'WRONG_REASON_REQUIRED'); const afterWrong = await flow.evaluate(snapshot); checkView(afterWrong);
        await checkSlot(slot, id, 'wrong');
        report.coverage.wrongIds.push(id);
        if (local === 0) await shot(`stage-${stageNumber}-wrong`, { role: 'stage-representative-wrong', state: 'wrong', stageId, judgmentId: id });
        await press(panel.getByTestId(correct[0].id));
        await page.waitForFunction(({ storageKey, id, unitId }) => JSON.parse(localStorage.getItem(storageKey) ?? 'null')?.state?.textbookProgress?.[unitId]?.answers?.[id]?.resolved === true, { storageKey, id, unitId: UNIT_ID });
        const atEnd = local === STAGE_COUNTS[index] - 1, focus = atEnd ? index < 8 ? 'NEXT' : 'FINAL' : REQUIRED_IDS[offset + 1]; await focusIs(page, focus);
        const after = await stored(page); assert.equal(resolvedCount(after), offset + 1, 'CORRECT_ONE_ADVANCE');
        const post = await flow.evaluate(snapshot); checkView(post); report.coverage.correctIds.push(id); stage.judgmentIds.push(id);
        if (id === 'qf01-n17-answer' || id === 'qf01-r5-n18-add-x-answer') {
          const reference = flow.locator('.math-textbook-stage-reference-content [data-source-block="qf01-r3-c3-s07-f07"]');
          assert.equal(await reference.locator('.typeset-line').count(), 1, 'SHORT_REFERENCE_ONE_LINE');
          assert.equal((await reference.locator('annotation').allTextContents()).join(''), 'y=20-x', 'SHORT_REFERENCE_SOURCE');
        }
        report.judgments.push({ id, stageId, wrongChoice: wrong.value, feedback, beforeResolved: offset, afterWrongResolved: offset, afterCorrectResolved: offset + 1, focusAfterCorrect: focus, keyboard: true, post });
        await shot('judgment-' + id + '-correct', { role: 'judgment', state: 'correct', stageId, judgmentId: id });
        if (offset === 1) {
          position = 'partial-reload'; const savedHash = sha(jsonBytes(after)); await page.reload(); await flow.waitFor(); await settle(page);
          assert.deepEqual(await stored(page), after, 'PARTIAL_RELOAD_EXACT_PROGRESS');
          await flow.getByTestId('textbook-item-' + REQUIRED_IDS[offset + 1]).waitFor({ state: 'visible' });
          report.reload = { afterJudgmentId: id, testStorageSHA256: savedHash, exactProgressPreserved: true }; report.checks.reload = true;
          await shot('reload', { role: 'partial-reload', state: 'restored', stageId, judgmentId: id });
        }
      }
      stage.completed = await flow.evaluate(snapshot); checkCompletedStage(index, stage.completed);
      if (index < 8) { position = stageId + ':next'; await press(flow.getByTestId('math-textbook-next-stage')); await page.getByTestId('math-textbook-stage-' + STAGE_IDS[index + 1]).waitFor({ state: 'visible' }); }
    }
    assert.equal(report.judgments.length, 48); report.checks.keyboard = true; report.checks.formulas = true; report.checks.resultPanelAbsent = true;
    position = 'history'; const beforeHistory = await stored(page); const historyButton = flow.getByRole('button', { name: /^これまでの学習/ }); await press(historyButton);
    const sections = flow.locator('.guided-history > section'); assert.equal(await sections.count(), 9, 'NINE_HISTORY_STAGES');
    for (let i = 0; i < 9; i++) {
      const section = sections.nth(i); assert.equal(await section.getAttribute('data-testid'), 'recorded-results-' + STAGE_IDS[i]);
      const sourceIds = await section.locator('[data-result-source]').evaluateAll(els => els.map(el => el.dataset.resultSource)); assert.deepEqual(sourceIds, HISTORY_SOURCES[i], 'HISTORY_ACTUAL_SOURCE_IDS');
      assert.equal(await section.locator('button[data-testid^="textbook-item-"]:enabled').count(), 0, 'HISTORY_READONLY');
      report.history.push({ stageId: STAGE_IDS[i], sourceIds, text: (await section.innerText()).trim(), formulas: await section.locator('annotation').allTextContents() }); report.coverage.historyStageIds.push(STAGE_IDS[i]);
      await section.scrollIntoViewIfNeeded(); await shot('history-stage-' + (i + 1), { role: 'history', state: 'collapsed', stageId: STAGE_IDS[i] });
    }
    assert(report.history[1].formulas.join('').includes('f(x)=4x-6')); assert(report.history[3].formulas.join('').includes('f(x)=x^2-1'));
    assert.match(report.history[7].text, /縦.*横.*定義域に含めません/s);
    assert(report.history[8].text.includes('どの値も実現'));
    assert(report.history[8].formulas.join('').includes('x=20-y'), 'HISTORY_CONSTRUCTED_INPUT');
    assert(report.history[8].formulas.join('').includes('20-(20-y)'), 'HISTORY_SUBSTITUTION');
    await press(sections.nth(1).getByRole('button', { name: '全文を見る', exact: true }));
    assert.equal(await sections.nth(1).locator('button[data-testid^="textbook-item-"]:enabled').count(), 0);
    await shot('history-full', { role: 'history', state: 'expanded', stageId: STAGE_IDS[1] });
    await press(sections.nth(1).getByRole('button', { name: '閉じる', exact: true })); assert.equal(await sections.nth(1).getByRole('button', { name: '全文を見る', exact: true }).evaluate(el => el === document.activeElement), true, 'HISTORY_CLOSE_FOCUS');
    await press(historyButton); assert.deepEqual(await stored(page), beforeHistory, 'HISTORY_MUST_NOT_CHANGE_PROGRESS'); report.checks.history = true;

    position = 'revision4-archive'; archiveContext = await browser.newContext({ viewport: report.viewport });
    const timestamp = Date.now() - 60000, answers = {}, previousItems = new Map(previous.sections.flatMap(s => s.items.map(item => [item.id, item])));
    previous.requiredInteractionRefs.forEach((id, i) => { answers[id] = { itemId: id, value: previousItems.get(id).answer, firstValue: previousItems.get(id).answer, isFirstCorrect: true, attemptCount: 1, resolved: true, firstAnsweredAt: timestamp + i, lastAnsweredAt: timestamp + i }; });
    const fixture = { unitId: UNIT_ID, unitRevision: 4, startedAt: timestamp, updatedAt: timestamp + 100, completedAt: timestamp + 100, answers };
    await archiveContext.addInitScript(({ storageKey, fixture, id }) => {
      if (!sessionStorage.getItem('p007-test-only-seeded')) { localStorage.setItem(storageKey, JSON.stringify({ state: { textbookProgress: { [id]: fixture } }, version: 1 })); sessionStorage.setItem('p007-test-only-seeded', 'true'); }
    }, { storageKey, fixture, id: UNIT_ID });
    const archivePage = await archiveContext.newPage(); attach(archivePage); await archivePage.goto(route.href); const archiveFlow = archivePage.getByTestId('textbook-reading-flow').last(); await archiveFlow.waitFor(); await settle(archivePage);
    assert.equal(await archiveFlow.getAttribute('data-qf01-revision'), '5'); const initialRecord = await stored(archivePage);
    assert.deepEqual(initialRecord?.unitRevision === 4 ? initialRecord : JSON.parse(initialRecord.qf01Revision4Snapshot), fixture, 'ORIGINAL_REVISION4_RETAINED');
    const newId = REQUIRED_IDS[1]; await press(archiveFlow.getByTestId('textbook-item-' + newId));
    const archivePanel = archiveFlow.getByTestId('inline-choice-panel-' + newId); const exact = await archivePanel.locator('button[data-testid^="textbook-choice-"]').evaluateAll((els, value) => els.filter(el => el.getAttribute('aria-label')?.replace(/^候補\d+、/, '') === value).map(el => el.dataset.testid), items.get(newId).answer); assert.equal(exact.length, 1);
    await press(archivePanel.getByTestId(exact[0])); const migrated = await stored(archivePage); assert.equal(migrated.unitRevision, 5); assert(migrated.answers[newId]?.resolved); assert.deepEqual(JSON.parse(migrated.qf01Revision4Snapshot), fixture);
    await archivePage.reload(); await archiveFlow.waitFor(); await settle(archivePage); assert.deepEqual(await stored(archivePage), migrated, 'MIGRATED_RELOAD_EXACT_PROGRESS');
    await archivePage.getByRole('link', { name: '以前の教材と記録を見る' }).click(); await archivePage.getByTestId('qf01-revision4-archive').waitFor();
    assert.equal(await archivePage.getByTestId('textbook-reading-flow').last().getAttribute('data-qf01-revision'), '4');
    assert.equal(await archivePage.locator('button[data-testid^="textbook-item-"]:enabled').count(), 0, 'REVISION4_ARCHIVE_READONLY');
    assert.deepEqual(await stored(archivePage), migrated, 'ARCHIVE_MUST_NOT_CHANGE_CURRENT_PROGRESS');
    report.archive = { synthetic: true, seedRevision: 4, resultingRevision: 5, originalTestRecordSHA256: sha(jsonBytes(fixture)), migratedTestRecordSHA256: sha(jsonBytes(migrated)), originalPreserved: true, newDecisionNotInferred: true, reload: true, readonly: true }; report.checks.archive = true;
    await shot('revision4-archive', { role: 'revision4-archive', state: 'readonly' });
    checkSourceFiles(sourceRoot, contract.input.appFiles); assert.equal(sha(fs.readFileSync(contractPath)), report.contractSHA256, 'CONTRACT_UNCHANGED');
    report.checks.sourcePins = true;
    const afterHTML = await fetch(url); assert.equal(afterHTML.status, 200); assert.equal(sha(Buffer.from(await afterHTML.arrayBuffer())), htmlSHA256, 'APP_ENTRY_UNCHANGED');
    assert.deepEqual(report.pageErrors, [], 'BROWSER_PAGE_ERRORS'); report.checks.imageManifest = true; report.status = 'PASS'; validateBrowserReport(report);
  } catch (error) {
    report.status = 'FAIL'; report.failedStep = position; report.failures.push({ step: position, message: String(error.message).replaceAll(sourceRoot, '<sourceRoot>').replaceAll(out, '<evidenceDir>').slice(0, 1800) });
  } finally {
    await archiveContext?.close().catch(() => {}); await context?.close().catch(() => {}); await browser?.close().catch(() => {});
    const manifest = { schemaVersion: 'qf01-revision5-browser-images/1', identity, width, expectedImageKeys: report.expectedImageKeys, images: report.images };
    const manifestRaw = jsonBytes(manifest); fs.writeFileSync(path.join(out, 'IMAGE_MANIFEST.json'), manifestRaw);
    report.imageManifest = { path: 'IMAGE_MANIFEST.json', bytes: manifestRaw.length, sha256: sha(manifestRaw) };
    report.finishedAt = new Date().toISOString(); const raw = jsonBytes(report); fs.writeFileSync(path.join(out, 'REPORT.json'), raw);
  }
  return report;
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  runQF01Revision5Browser({
    sourceRoot: process.env.QF01_SOURCE_ROOT, appURL: process.env.APP_URL, contract: process.env.QF01_CONTRACT,
    width: Number(process.env.QF01_WIDTH), evidenceDir: process.env.EVIDENCE_DIR, sourceSHA: process.env.SOURCE_SHA || null,
    storageKey: process.env.STORAGE_KEY, runId: process.env.GITHUB_RUN_ID || null, attempt: process.env.GITHUB_RUN_ATTEMPT ? Number(process.env.GITHUB_RUN_ATTEMPT) : null,
    buildManifestSHA256: process.env.BUILD_MANIFEST_SHA256, executablePath: process.env.QF01_CHROMIUM_PATH,
  }).then(report => { console.log(JSON.stringify({ status: report.status, width: report.width, correct: report.coverage.correctIds.length, wrong: report.coverage.wrongIds.length, images: report.images.length, failedStep: report.failedStep ?? null })); if (report.status !== 'PASS') process.exitCode = 1; }).catch(error => { console.error(error.message); process.exitCode = 1; });
}
