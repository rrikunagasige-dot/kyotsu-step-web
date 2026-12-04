import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { deflateSync } from 'node:zlib'
import {
  REVISION5_REQUIRED_IDS, REVISION5_STAGE_COUNTS, REVISION5_STAGE_IDS, REVISION5_WIDTHS,
  validateRevision5Contract, verifyRevision5Files, listRevision5EvidenceFiles,
  verifyRevision5Evidence, revision5ExpectedImageKeys,
} from './qf01-revision5-binding.mjs'

// Every source, build and report below is TEST_FIXTURE data, never an actual review/CI result.
const hash = bytes => createHash('sha256').update(bytes).digest('hex')
const encode = value => Buffer.from(JSON.stringify(value))
const desc = (path, raw) => ({ path, bytes: raw.length, sha256: hash(raw) })
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl2n1sAAAAASUVORK5CYII=', 'base64')
function pngAtWidth(width) {
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]), result = Buffer.alloc(body.length + 8)
    result.writeUInt32BE(data.length); body.copy(result, 4)
    let crc = 0xffffffff
    for (const value of body) {
      crc ^= value
      for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
    }
    result.writeUInt32BE((crc ^ 0xffffffff) >>> 0, body.length + 4)
    return result
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width); ihdr.writeUInt32BE(1, 4); ihdr[8] = 8; ihdr[9] = 6
  const scanline = Buffer.alloc(1 + width * 4, 255); scanline[0] = 0
  return Buffer.concat([png.subarray(0, 8), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(scanline)), chunk('IEND', Buffer.alloc(0))])
}
const materialPaths = [
  'src/components/textbook/GuidedMathReadingFlow.tsx', 'src/components/textbook/QF01Revision4Controls.tsx',
  'src/data/textbook/math/quadratic/qf01Revision5.ts', 'src/data/textbook/math/quadratic/qf01Revision5Design.ts',
  'src/data/textbook/math/quadratic/qf01Revision5Prompts.ts', 'src/domain/textbook.ts',
]
const stageFor = new Map()
let offset = 0
REVISION5_STAGE_COUNTS.forEach((count, i) => {
  REVISION5_REQUIRED_IDS.slice(offset, offset + count).forEach(id => stageFor.set(id, REVISION5_STAGE_IDS[i]))
  offset += count
})

function fixture(mode = 'local') {
  const sourceFiles = new Map(materialPaths.map(path => [path, Buffer.from(`TEST_FIXTURE source ${path}`)]))
  const appFiles = materialPaths.map(path => desc(path, sourceFiles.get(path)))
  const contract = {
    schemaVersion: 'qf01-revision5-binding/1', sourceBaseSHA: '3b4434ae6c51f0f9da21b8847a255938b764333f',
    reviewHTMLSHA256: 'fc9aeaa6c7839f79d68048e168c50bdb95e15321ad050c523bdb1c6740e2c5fe',
    basePath: '/kyotsu-step-web/', storageKey: 'kyotsu-step-gate3-math-20261023',
    publicBase: 'https://rrikunagasige-dot.github.io/kyotsu-step-web/',
    qf01: { unitId: 'math-quadratic-qf01', revision: 5, decisions: 48, stages: 9, requiredIds: [...REVISION5_REQUIRED_IDS] },
    widths: [...REVISION5_WIDTHS], input: { sourceSnapshotSHA256: hash(encode(appFiles)), appFiles, materialPaths: [...materialPaths] },
  }
  const identity = {
    candidateSHA: mode === 'local' ? null : 'a'.repeat(40), snapshotHash: contract.input.sourceSnapshotSHA256,
    runId: mode === 'local' ? null : '123456789', attempt: mode === 'local' ? null : 1,
  }
  const contractSHA256 = hash(encode(contract))
  const dist = new Map([['index.html', Buffer.from('TEST_FIXTURE build HTML')]])
  const build = {
    schemaVersion: 'qf01-revision5-build-manifest/1', ...identity, contractSHA256,
    basePath: contract.basePath, storageKey: contract.storageKey, publicBase: contract.publicBase,
    files: [desc('index.html', dist.get('index.html'))],
  }
  const expected = { ...identity, buildManifestSHA256: hash(encode(build)) }
  const source = { schemaVersion: 'qf01-revision5-source-manifest/1', ...expected, contractSHA256, appFiles: structuredClone(appFiles) }
  const matrix = {
    schemaVersion: 'qf01-revision5-width-matrix/1', ...expected, contractSHA256,
    sourceManifestSHA256: hash(encode(source)), rows: [],
  }
  const files = new Map()
  const reports = new Map()
  function seal(width) {
    const raw = encode(reports.get(width)), path = `${width}/REPORT.json`
    files.set(path, raw)
    const row = matrix.rows.find(row => row.width === width)
    if (row) row.report = desc(path, raw)
    else matrix.rows.push({ width, report: desc(path, raw) })
  }
  for (const width of REVISION5_WIDTHS) {
    const imageBytes = pngAtWidth(width)
    const images = revision5ExpectedImageKeys().map(key => {
      const correct = /^judgment-(.+)-correct$/.exec(key)
      const stage = /^stage-([1-9])-(?:initial|wrong)$|^history-stage-([1-9])$/.exec(key)
      const stageId = correct ? stageFor.get(correct[1]) : stage ? REVISION5_STAGE_IDS[Number(stage[1] ?? stage[2]) - 1] : null
      const path = `images/${key}.png`
      files.set(`${width}/${path}`, Buffer.from(imageBytes))
      return { key, ...desc(path, imageBytes), stageId, judgmentId: correct?.[1] ?? null, state: 'TEST_FIXTURE' }
    })
    reports.set(width, {
      schemaVersion: 'qf01-revision5-browser/1', identity: structuredClone(expected), contractSHA256,
      entryHTMLSHA256: build.files[0].sha256,
      unitId: 'math-quadratic-qf01', revision: 5, width, requiredIds: [...REVISION5_REQUIRED_IDS],
      stageCounts: [...REVISION5_STAGE_COUNTS], status: 'PASS', failures: [],
      coverage: {
        correctIds: [...REVISION5_REQUIRED_IDS], wrongIds: [...REVISION5_REQUIRED_IDS],
        stageIds: [...REVISION5_STAGE_IDS], historyStageIds: [...REVISION5_STAGE_IDS],
      },
      checks: { version: true, formulas: true, resultPanelAbsent: true, history: true, keyboard: true, reload: true, archive: true },
      expectedImageKeys: revision5ExpectedImageKeys(), images,
    })
    seal(width)
  }
  function params() {
    matrix.sourceManifestSHA256 = hash(encode(source))
    return {
      contractBytes: encode(contract), mode, expected,
      sourceManifestBytes: encode(source), buildManifestBytes: encode(build), widthMatrixBytes: encode(matrix),
      readBytes: async path => { assert.ok(files.has(path), `TEST_FIXTURE missing ${path}`); return files.get(path) },
    }
  }
  function resealBuild() {
    expected.buildManifestSHA256 = hash(encode(build))
    source.buildManifestSHA256 = matrix.buildManifestSHA256 = expected.buildManifestSHA256
    for (const width of REVISION5_WIDTHS) { reports.get(width).identity.buildManifestSHA256 = expected.buildManifestSHA256; seal(width) }
  }
  return { contract, expected, build, source, matrix, files, reports, sourceFiles, dist, seal, params, resealBuild }
}

test('TEST_FIXTURE local evidence links 48 judgments, 9 stages, 4 raw reports and 312 actual PNG buffers', async () => {
  const f = fixture(), raw = encode(f.contract)
  assert.deepEqual(validateRevision5Contract(f.contract), f.contract)
  const verified = await verifyRevision5Evidence(f.params())
  assert.equal(verified.imageFilesVerified, 312)
  assert.equal(verified.reportFilesVerified, 4)
  assert.equal(verified.status, 'LOCAL_EVIDENCE_VALIDATED_NOT_OFFICIAL')
  assert.equal(verified.candidateSHA, null)
  assert.equal(verified.officialStatusCreated, false)
  assert.equal(verified.publicationPermitted, false)
  assert.deepEqual(encode(f.contract), raw)
})

test('TEST_FIXTURE CI identity checks evidence without granting official acceptance or permission', async () => {
  const verified = await verifyRevision5Evidence(fixture('ci-evidence').params())
  assert.equal(verified.status, 'CI_EVIDENCE_VALIDATED_NOT_ACCEPTANCE')
  assert.equal(verified.officialStatusCreated, false)
  assert.equal(verified.publicationPermitted, false)
})

test('evidence listing resolves report-relative image paths and the generic reader verifies real buffers', async () => {
  const f = fixture(), p = f.params()
  const files = await listRevision5EvidenceFiles(p)
  assert.equal(files.length, 316)
  assert.equal(new Set(files.map(file => file.path)).size, 316)
  const verified = await verifyRevision5Files({ files, readBytes: p.readBytes })
  assert.equal(verified.filesVerified, 316)
  assert.equal((await verifyRevision5Files({ files: f.build.files, readBytes: async path => f.dist.get(path) })).filesVerified, 1)
  assert.equal((await verifyRevision5Files({ files: f.source.appFiles, readBytes: async path => f.sourceFiles.get(path) })).filesVerified, materialPaths.length)
})

for (const [name, mutate, expected] of [
  ['revision 4', c => { c.qf01.revision = 4 }, /CONTRACT_REVISION/],
  ['duplicate judgment', c => { c.qf01.requiredIds[1] = c.qf01.requiredIds[0] }, /CONTRACT_IDS/],
  ['reordered judgments', c => { [c.qf01.requiredIds[0], c.qf01.requiredIds[1]] = [c.qf01.requiredIds[1], c.qf01.requiredIds[0]] }, /CONTRACT_IDS/],
  ['missing width', c => { c.widths.pop() }, /CONTRACT_WIDTHS/],
  ['wrong storage', c => { c.storageKey = 'other-storage' }, /CONTRACT_storageKey/],
  ['wrong base path', c => { c.basePath = '/other/' }, /CONTRACT_basePath/],
  ['wrong public host', c => { c.publicBase = 'https://example.com/kyotsu-step-web/' }, /CONTRACT_publicBase/],
  ['different review build', c => { c.reviewHTMLSHA256 = 'b'.repeat(64) }, /CONTRACT_reviewHTMLSHA256/],
  ['changed source bytes', c => { c.input.appFiles[0].sha256 = 'b'.repeat(64) }, /CONTRACT_SOURCE_HASH/],
  ['missing material', c => { c.input.materialPaths.shift() }, /CONTRACT_REQUIRED_MATERIAL/],
]) test(`contract rejects ${name}`, () => {
  const f = fixture(); mutate(f.contract)
  assert.throws(() => validateRevision5Contract(f.contract), expected)
})

for (const path of ['../escape.png', '/absolute.png', 'a/../escape.png', 'a\\escape.png', 'a//escape.png', 'a/./escape.png', 'C:/escape.png', 'a/NUL.png', 'a/trailing./x.png']) {
  test(`generic file reader rejects noncanonical path ${path}`, async () => {
    await assert.rejects(verifyRevision5Files({ files: [desc(path, png)], readBytes: async () => assert.fail('must reject before reading') }), /:PATH/)
  })
}
test('generic file reader rejects case aliases and wrong hash/size', async () => {
  await assert.rejects(verifyRevision5Files({ files: [desc('a.png', png), desc('A.png', png)], readBytes: async () => png }), /DUPLICATE_PATH/)
  await assert.rejects(verifyRevision5Files({ files: [desc('a.png', png)], readBytes: async () => Buffer.concat([png, png]) }), /FILE_HASH/)
})

for (const [name, mutate, code] of [
  ['local fake commit', f => { f.expected.candidateSHA = 'a'.repeat(40) }, /LOCAL_IDENTITY/],
  ['local fake run', f => { f.expected.runId = '123' }, /LOCAL_IDENTITY/],
  ['mixed source run', f => { f.source.runId = '123' }, /SOURCE_runId/],
  ['mixed matrix attempt', f => { f.matrix.attempt = 1 }, /MATRIX_attempt/],
  ['old source artifact', f => { f.source.appFiles[0].sha256 = 'c'.repeat(64) }, /SOURCE_FILES_MISMATCH/],
  ['missing width report', f => { f.matrix.rows.pop() }, /MATRIX_WIDTHS/],
  ['reordered widths', f => { f.matrix.rows.reverse() }, /MATRIX_WIDTHS/],
  ['different build manifest', f => { f.build.files[0].sha256 = 'c'.repeat(64) }, /BUILD_MANIFEST_HASH/],
  ['other build destination after rehash', f => { f.build.publicBase = 'https://example.com/'; f.resealBuild() }, /BUILD_publicBase/],
  ['source snapshot mismatch', f => { f.source.snapshotHash = 'b'.repeat(64) }, /SOURCE_snapshotHash/],
]) test(`evidence rejects ${name}`, async () => {
  const f = fixture(); mutate(f)
  await assert.rejects(verifyRevision5Evidence(f.params()), code)
})

for (const [name, mutate, code] of [
  ['revision 3 report', r => { r.revision = 3 }, /REPORT_REVISION/],
  ['old report run', r => { r.identity.runId = '123' }, /REPORT_IDENTITY_runId/],
  ['different report snapshot', r => { r.identity.snapshotHash = 'b'.repeat(64) }, /REPORT_IDENTITY_snapshotHash/],
  ['different report build', r => { r.identity.buildManifestSHA256 = 'b'.repeat(64) }, /REPORT_IDENTITY_buildManifestSHA256/],
  ['old served entry HTML', r => { r.entryHTMLSHA256 = 'b'.repeat(64) }, /REPORT_ENTRY_HTML/],
  ['missing correct decision', r => { r.coverage.correctIds.pop() }, /REPORT_correctIds/],
  ['missing wrong attempt', r => { r.coverage.wrongIds.pop() }, /REPORT_wrongIds/],
  ['missing final history', r => { r.coverage.historyStageIds.pop() }, /REPORT_historyStageIds/],
  ['missing reload', r => { delete r.checks.reload }, /REPORT_CHECK_reload/],
  ['extra failed check', r => { r.checks.someNewGuard = false }, /REPORT_CHECK_FAILED/],
  ['nonempty failures', r => { r.failures.push('TEST_FIXTURE failure') }, /REPORT_FAILED/],
  ['missing image', r => { r.images.pop() }, /REPORT_IMAGE_COVERAGE/],
  ['self-declared reduced images', r => { r.expectedImageKeys.pop(); r.images.pop() }, /REPORT_EXPECTED_IMAGES/],
  ['wrong image stage', r => { r.images[0].stageId = 'qf01-stage-9' }, /IMAGE_STAGE/],
  ['relative image escape', r => { r.images[0].path = '../escape.png' }, /:PATH/],
]) test(`raw-bound reports reject ${name}`, async () => {
  const f = fixture(); mutate(f.reports.get(320)); f.seal(320)
  await assert.rejects(verifyRevision5Evidence(f.params()), code)
})

test('raw report digest is checked before trusting its JSON assertions', async () => {
  const f = fixture(); f.files.set('320/REPORT.json', Buffer.concat([f.files.get('320/REPORT.json'), Buffer.from('\n')]))
  await assert.rejects(verifyRevision5Evidence(f.params()), /REPORT_HASH/)
})
test('actual PNG bytes cannot be replaced even when report and matrix remain unchanged', async () => {
  const f = fixture(); f.files.set('320/images/stage-1-initial.png', Buffer.from('not the captured PNG'))
  await assert.rejects(verifyRevision5Evidence(f.params()), /IMAGE_HASH/)
})
test('a rehashed non-PNG is rejected as an image', async () => {
  const f = fixture(), raw = Buffer.from('TEST_FIXTURE text disguised as an image')
  f.files.set('320/images/stage-1-initial.png', raw)
  Object.assign(f.reports.get(320).images[0], desc('images/stage-1-initial.png', raw)); f.seal(320)
  await assert.rejects(verifyRevision5Evidence(f.params()), /IMAGE_PNG/)
})
test('a rehashed PNG from another viewport width is rejected', async () => {
  const f = fixture(), raw = pngAtWidth(390)
  f.files.set('320/images/stage-1-initial.png', raw)
  Object.assign(f.reports.get(320).images[0], desc('images/stage-1-initial.png', raw)); f.seal(320)
  await assert.rejects(verifyRevision5Evidence(f.params()), /IMAGE_DIMENSIONS/)
})
test('a rehashed PNG with zero height is rejected', async () => {
  const f = fixture(), raw = pngAtWidth(320); raw.writeUInt32BE(0, 20)
  f.files.set('320/images/stage-1-initial.png', raw)
  Object.assign(f.reports.get(320).images[0], desc('images/stage-1-initial.png', raw)); f.seal(320)
  await assert.rejects(verifyRevision5Evidence(f.params()), /IMAGE_DIMENSIONS/)
})
test('a missing raw artifact and a non-decimal CI run are rejected', async () => {
  const f = fixture()
  await assert.rejects(verifyRevision5Evidence({ ...f.params(), sourceManifestBytes: null }), /SOURCE_BYTES/)
  const ci = fixture('ci-evidence'); ci.expected.runId = '1e8'
  await assert.rejects(verifyRevision5Evidence(ci.params()), /CI_IDENTITY/)
})
for (const [key, oldValue] of [['candidateSHA', 'b'.repeat(40)], ['runId', '123456788'], ['attempt', 2]]) {
  test(`a rehashed CI report from another ${key} is rejected`, async () => {
    const f = fixture('ci-evidence')
    f.reports.get(320).identity[key] = oldValue; f.seal(320)
    await assert.rejects(verifyRevision5Evidence(f.params()), new RegExp(`REPORT_IDENTITY_${key}`))
  })
}
