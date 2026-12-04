import test from 'node:test';
import assert from 'node:assert/strict';
import { REQUIRED_IDS, STAGE_IDS, STAGE_COUNTS, WIDTHS, expectedImageKeys, validateBrowserContract, validateBrowserReport } from './qf01-revision5-browser.mjs';

// Synthetic value fixtures only: these tests never launch a browser or export storage.
const hash = 'a'.repeat(64);
function contract() {
  return { schemaVersion: 'qf01-revision5-binding/1', qf01: { unitId: 'math-quadratic-qf01', revision: 5, decisions: 48, stages: 9, requiredIds: [...REQUIRED_IDS] }, widths: [...WIDTHS], basePath: '/kyotsu-step-web/', storageKey: 'TEST_FIXTURE_ONLY', input: { sourceSnapshotSHA256: hash, appFiles: [{ path: 'src/test-fixture.ts', bytes: 10, sha256: hash }] } };
}
function report() {
  return {
    schemaVersion: 'qf01-revision5-browser/1', status: 'PASS', failures: [], unitId: 'math-quadratic-qf01', revision: 5, width: 390,
    requiredIds: [...REQUIRED_IDS], stageCounts: [...STAGE_COUNTS], contractSHA256: hash,
    identity: { candidateSHA: null, snapshotHash: hash, runId: null, attempt: null, buildManifestSHA256: hash },
    coverage: { correctIds: [...REQUIRED_IDS], wrongIds: [...REQUIRED_IDS], stageIds: [...STAGE_IDS], historyStageIds: [...STAGE_IDS] },
    checks: { version: true, formulas: true, resultPanelAbsent: true, history: true, keyboard: true, reload: true, archive: true },
    expectedImageKeys: expectedImageKeys(), images: expectedImageKeys().map(key => ({ key, path: 'images/' + key + '.png', bytes: 100, sha256: hash })),
  };
}

test('synthetic current contract and complete one-width report have consistent 78-image coverage', () => {
  assert.equal(REQUIRED_IDS.length, 48); assert.equal(STAGE_COUNTS.reduce((n, x) => n + x), 48);
  assert.equal(expectedImageKeys().length, 78); assert.equal(new Set(expectedImageKeys()).size, 78);
  validateBrowserContract(contract(), 390); validateBrowserReport(report());
});
test('old 35-decision contract cannot qualify as current revision 5', () => {
  const c = contract(); c.qf01.revision = 3; c.qf01.decisions = 35; c.qf01.requiredIds = c.qf01.requiredIds.slice(0, 35);
  assert.throws(() => validateBrowserContract(c, 390));
});
test('same decision count with changed ordering is rejected', () => {
  const c = contract(); [c.qf01.requiredIds[0], c.qf01.requiredIds[1]] = [c.qf01.requiredIds[1], c.qf01.requiredIds[0]];
  assert.throws(() => validateBrowserContract(c, 390), /CONTRACT_48_ID_ORDER/);
});
test('pending source identity and unapproved fifth width are rejected', () => {
  const c = contract(); c.input.sourceSnapshotSHA256 = null;
  assert.throws(() => validateBrowserContract(c, 390)); assert.throws(() => validateBrowserContract(contract(), 768));
});
test('source descriptor traversal and duplicate aliases are rejected', () => {
  const c = contract(); c.input.appFiles[0].path = '../outside.ts'; assert.throws(() => validateBrowserContract(c, 390));
  const d = contract(); d.input.appFiles.push({ ...d.input.appFiles[0] }); assert.throws(() => validateBrowserContract(d, 390));
});
test('a missing screenshot or a duplicate screenshot replacing another cannot pass', () => {
  const missing = report(); missing.images.pop(); assert.throws(() => validateBrowserReport(missing));
  const duplicate = report(); duplicate.images[77] = { ...duplicate.images[76] }; assert.throws(() => validateBrowserReport(duplicate));
});
test('image paths cannot traverse or alias another declared image', () => {
  const outside = report(); outside.images[0].path = '../image.png'; assert.throws(() => validateBrowserReport(outside));
  const alias = report(); alias.images[1].path = alias.images[0].path; assert.throws(() => validateBrowserReport(alias));
});
test('representative-only wrong coverage is not all-48 wrong coverage', () => {
  const r = report(); r.coverage.wrongIds = r.coverage.wrongIds.slice(0, 9); assert.throws(() => validateBrowserReport(r));
});
test('missing history, reload or archive cannot be covered by other successful checks', () => {
  for (const field of ['history', 'reload', 'archive']) { const r = report(); r.checks[field] = false; assert.throws(() => validateBrowserReport(r)); }
});
test('a failed additional check and a preserved runtime failure reject PASS', () => {
  const r = report(); r.checks.sourcePins = false; assert.throws(() => validateBrowserReport(r));
  const f = report(); f.failures.push({ step: 'TEST_FIXTURE', message: 'retained failure' }); assert.throws(() => validateBrowserReport(f));
});
test('CI identity requires actual candidate, run and attempt together; local identity stays null', () => {
  const r = report(); r.identity.runId = '123'; r.identity.attempt = 1; assert.throws(() => validateBrowserReport(r));
  r.identity.candidateSHA = 'b'.repeat(40); validateBrowserReport(r);
  const partial = report(); partial.identity.attempt = 1; assert.throws(() => validateBrowserReport(partial));
});
