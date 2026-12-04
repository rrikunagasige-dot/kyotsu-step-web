import { createHash } from 'node:crypto'
import { posix } from 'node:path'

// P-007 local preparation. These validators create no native result or publication permission.
export const REVISION5_REQUIRED_IDS = Object.freeze([
  'qf01-n01-answer', 'qf01-r5-n01-product-value-answer', 'qf01-n02-answer',
  'qf01-r4-n03-negative-input-answer', 'qf01-r5-n03-negative-product-sign-answer', 'qf01-n04-answer', 'qf01-r3-n04-value-meaning-answer',
  'qf01-r4-n05-expression-input-answer', 'qf01-r3-n05-parenthesis-reason-answer', 'qf01-r4-n06-distribution-first-factor-answer',
  'qf01-r4-n06-distribution-product-sign-answer', 'qf01-r5-n06-negative-product-magnitude-answer', 'qf01-r4-n07-combine-constants-answer',
  'qf01-r4-n08-square-negative-input-answer', 'qf01-r5-n08-square-second-factor-answer', 'qf01-r4-n08-negative-square-product-answer', 'qf01-n09-answer',
  'qf01-r5-n10-square-exponent-answer', 'qf01-r3-n10-square-value-answer', 'qf01-n10-answer',
  'qf01-r4-n11-square-expression-input-answer', 'qf01-r4-n12a-second-distribution-factor-answer', 'qf01-r5-n12b-square-exponent-answer',
  'qf01-r4-n12b-linear-product-sign-answer', 'qf01-r5-n12c-negative-linear-operand-answer', 'qf01-r4-n12c-constant-product-sign-answer',
  'qf01-r3-n12c-constant-product-answer', 'qf01-n12-answer', 'qf01-r4-n13-final-constant-answer',
  'qf01-r3-n14-boundary-answer', 'qf01-r5-n14-perimeter-x-coefficient-answer', 'qf01-r4-n14-perimeter-given-answer',
  'qf01-r5-n15-common-divisor-answer', 'qf01-r4-n15-divided-perimeter-answer', 'qf01-r3-n16-target-answer',
  'qf01-r5-n16-subtract-x-sign-answer', 'qf01-r5-n16-remaining-x-answer',
  'qf01-n17-answer', 'qf01-r5-n18-add-x-answer', 'qf01-r4-n18-reverse-reading-relation-answer', 'qf01-n19-answer',
  'qf01-r5-n19-zero-height-answer', 'qf01-r5-n19-zero-width-answer',
  'qf01-r5-n21-upper-bound-relation-answer', 'qf01-n22-answer', 'qf01-r5-n22-remove-negative-x-sign-answer',
  'qf01-r5-n22-subtract-y-answer', 'qf01-r5-n22-inverse-return-sign-answer',
])
export const REVISION5_STAGE_COUNTS = Object.freeze([3, 4, 6, 4, 3, 9, 8, 6, 5])
export const REVISION5_STAGE_IDS = Object.freeze(REVISION5_STAGE_COUNTS.map((_, i) => `qf01-stage-${i + 1}`))
export const REVISION5_WIDTHS = Object.freeze([320, 390, 430, 1440])
const PROFILE = Object.freeze({
  unitId: 'math-quadratic-qf01', revision: 5,
  basePath: '/kyotsu-step-web/', storageKey: 'kyotsu-step-gate3-math-20261023',
  publicBase: 'https://rrikunagasige-dot.github.io/kyotsu-step-web/',
  reviewHTMLSHA256: 'fc9aeaa6c7839f79d68048e168c50bdb95e15321ad050c523bdb1c6740e2c5fe',
})
const SCHEMA = 'qf01-revision5-'
const SHA256 = /^[0-9a-f]{64}$/
const SHA1 = /^[0-9a-f]{40}$/
const IDENTITY = ['candidateSHA', 'snapshotHash', 'runId', 'attempt', 'buildManifestSHA256']
const JSON_LIMIT = 32 * 1024 * 1024
const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
const STAGE_FOR_ID = new Map()
let offset = 0
for (let i = 0; i < REVISION5_STAGE_COUNTS.length; i++) {
  for (const id of REVISION5_REQUIRED_IDS.slice(offset, offset + REVISION5_STAGE_COUNTS[i])) STAGE_FOR_ID.set(id, REVISION5_STAGE_IDS[i])
  offset += REVISION5_STAGE_COUNTS[i]
}

function need(value, code) { if (!value) throw new Error(`REVISION5_BINDING:${code}`) }
function object(value, code) {
  need(value !== null && typeof value === 'object' && !Array.isArray(value) && Object.getPrototypeOf(value) === Object.prototype, code)
}
function equal(a, b) { return JSON.stringify(a) === JSON.stringify(b) }
function sha(bytes) { return createHash('sha256').update(bytes).digest('hex') }
function bytes(value, code) {
  need(Buffer.isBuffer(value) || value instanceof Uint8Array, code)
  return Buffer.from(value)
}
function json(value, code) {
  const raw = bytes(value, `${code}_BYTES`)
  need(raw.length > 0 && raw.length <= JSON_LIMIT, `${code}_SIZE`)
  let parsed
  try { parsed = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(raw)) }
  catch { throw new Error(`REVISION5_BINDING:${code}_JSON`) }
  object(parsed, code)
  return parsed
}
function exactKeys(value, keys, code) { object(value, code); need(equal(Object.keys(value).sort(), [...keys].sort()), code) }
function canonicalPath(value) {
  need(typeof value === 'string' && value.length > 0 && value === value.normalize('NFC') && value === value.trim(), 'PATH')
  need(!value.includes('\\') && !/[<>:"|?*\x00-\x1f]/u.test(value) && !value.startsWith('/'), 'PATH')
  need(value.split('/').every(part => part !== '' && part !== '.' && part !== '..' && part === part.trim() && !part.endsWith('.') && !/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(part)), 'PATH')
  need(posix.normalize(value) === value, 'PATH')
  return value
}
function descriptors(files, code) {
  need(Array.isArray(files) && files.length > 0, code)
  const aliases = new Set()
  for (const file of files) {
    object(file, code)
    const path = canonicalPath(file.path), alias = path.toLowerCase()
    need(!aliases.has(alias), `${code}_DUPLICATE_PATH`); aliases.add(alias)
    need(Number.isSafeInteger(file.bytes) && file.bytes >= 0 && SHA256.test(file.sha256), `${code}_DESCRIPTOR`)
  }
  return files
}
function fileFields(file) { return { path: file.path, bytes: file.bytes, sha256: file.sha256 } }
function identity(value, expected, contract, code, withBuild = true) {
  object(value, code)
  for (const key of IDENTITY.filter(key => withBuild || key !== 'buildManifestSHA256')) need(value[key] === expected[key], `${code}_${key}`)
  need(value.snapshotHash === contract.input.sourceSnapshotSHA256, `${code}_SNAPSHOT`)
}
function expectedIdentity(mode, expected, contract) {
  exactKeys(expected, IDENTITY, 'EXPECTED')
  need(mode === 'local' || mode === 'ci-evidence', 'MODE')
  need(SHA256.test(expected.snapshotHash) && SHA256.test(expected.buildManifestSHA256), 'EXPECTED_HASH')
  need(expected.snapshotHash === contract.input.sourceSnapshotSHA256, 'EXPECTED_SNAPSHOT')
  if (mode === 'local') need(expected.candidateSHA === null && expected.runId === null && expected.attempt === null, 'LOCAL_IDENTITY')
  else need(SHA1.test(expected.candidateSHA) && typeof expected.runId === 'string' && /^[1-9][0-9]*$/.test(expected.runId) && Number.isSafeInteger(expected.attempt) && expected.attempt > 0, 'CI_IDENTITY')
}

export function validateRevision5Contract(contract) {
  exactKeys(contract, ['schemaVersion', 'sourceBaseSHA', 'reviewHTMLSHA256', 'basePath', 'storageKey', 'publicBase', 'qf01', 'widths', 'input'], 'CONTRACT')
  need(contract.schemaVersion === `${SCHEMA}binding/1` && SHA1.test(contract.sourceBaseSHA), 'CONTRACT_SCHEMA')
  for (const key of ['basePath', 'storageKey', 'publicBase', 'reviewHTMLSHA256']) need(contract[key] === PROFILE[key], `CONTRACT_${key}`)
  exactKeys(contract.qf01, ['unitId', 'revision', 'decisions', 'stages', 'requiredIds'], 'CONTRACT_UNIT')
  need(contract.qf01.unitId === PROFILE.unitId && contract.qf01.revision === 5 && contract.qf01.decisions === 48 && contract.qf01.stages === 9, 'CONTRACT_REVISION')
  need(equal(contract.qf01.requiredIds, REVISION5_REQUIRED_IDS), 'CONTRACT_IDS')
  need(equal(contract.widths, REVISION5_WIDTHS), 'CONTRACT_WIDTHS')
  exactKeys(contract.input, ['sourceSnapshotSHA256', 'appFiles', 'materialPaths'], 'CONTRACT_INPUT')
  const files = descriptors(contract.input.appFiles, 'CONTRACT_FILES')
  need(SHA256.test(contract.input.sourceSnapshotSHA256) && sha(Buffer.from(JSON.stringify(files), 'utf8')) === contract.input.sourceSnapshotSHA256, 'CONTRACT_SOURCE_HASH')
  need(Array.isArray(contract.input.materialPaths) && contract.input.materialPaths.length > 0, 'CONTRACT_MATERIAL')
  const materialAliases = new Set(), paths = new Set(files.map(file => file.path))
  for (const path of contract.input.materialPaths) {
    canonicalPath(path)
    need(paths.has(path) && !materialAliases.has(path.toLowerCase()), 'CONTRACT_MATERIAL_PATH')
    materialAliases.add(path.toLowerCase())
  }
  for (const path of [
    'src/components/textbook/GuidedMathReadingFlow.tsx', 'src/components/textbook/QF01Revision4Controls.tsx',
    'src/data/textbook/math/quadratic/qf01Revision5.ts', 'src/data/textbook/math/quadratic/qf01Revision5Design.ts',
    'src/data/textbook/math/quadratic/qf01Revision5Prompts.ts', 'src/domain/textbook.ts',
  ]) need(contract.input.materialPaths.includes(path), 'CONTRACT_REQUIRED_MATERIAL')
  return structuredClone(contract)
}

/** Reader owns its physical root and must reject symlinks/aliases before returning bytes. */
export async function verifyRevision5Files({ files, readBytes }) {
  descriptors(files, 'FILES')
  need(typeof readBytes === 'function', 'READER')
  let totalBytes = 0
  for (const file of files) {
    const raw = bytes(await readBytes(file.path), 'FILE_BYTES')
    need(raw.length === file.bytes && sha(raw) === file.sha256, 'FILE_HASH')
    totalBytes += raw.length
  }
  return { filesVerified: files.length, totalBytes }
}

export function revision5ExpectedImageKeys() {
  return [
    ...REVISION5_STAGE_IDS.map((_, i) => `stage-${i + 1}-initial`),
    ...REVISION5_STAGE_IDS.map((_, i) => `stage-${i + 1}-wrong`),
    ...REVISION5_REQUIRED_IDS.map(id => `judgment-${id}-correct`),
    ...REVISION5_STAGE_IDS.map((_, i) => `history-stage-${i + 1}`),
    'history-full', 'reload', 'revision4-archive',
  ]
}

function matrixRows(matrix) {
  need(matrix.schemaVersion === `${SCHEMA}width-matrix/1` && Array.isArray(matrix.rows), 'MATRIX_SCHEMA')
  need(equal(matrix.rows.map(row => row.width), REVISION5_WIDTHS), 'MATRIX_WIDTHS')
  descriptors(matrix.rows.map(row => row.report), 'REPORTS')
  return matrix.rows
}
function reportFiles(row, report) {
  need(report.width === row.width && Array.isArray(report.images), 'REPORT_WIDTH')
  const keys = revision5ExpectedImageKeys()
  need(Array.isArray(report.expectedImageKeys) && equal([...report.expectedImageKeys].sort(), [...keys].sort()), 'REPORT_EXPECTED_IMAGES')
  need(equal(report.images.map(image => image.key).sort(), [...keys].sort()), 'REPORT_IMAGE_COVERAGE')
  descriptors(report.images, 'REPORT_IMAGES')
  const parent = posix.dirname(row.report.path)
  return report.images.map(image => {
    need(/\.png$/i.test(image.path), 'IMAGE_EXTENSION')
    if (image.judgmentId != null) need(STAGE_FOR_ID.has(image.judgmentId) && (!image.stageId || STAGE_FOR_ID.get(image.judgmentId) === image.stageId), 'IMAGE_JUDGMENT')
    const stage = /^stage-([1-9])-(?:initial|wrong)$|^history-stage-([1-9])$/.exec(image.key)
    if (stage) need(image.stageId === REVISION5_STAGE_IDS[Number(stage[1] ?? stage[2]) - 1], 'IMAGE_STAGE')
    const correct = /^judgment-(.+)-correct$/.exec(image.key)
    if (correct) need(image.judgmentId === correct[1] && image.stageId === STAGE_FOR_ID.get(correct[1]), 'IMAGE_CORRECT_ID')
    return { ...fileFields(image), path: canonicalPath(posix.join(parent, image.path)) }
  })
}

async function collect(matrix, readBytes) {
  need(typeof readBytes === 'function', 'READER')
  const entries = []
  for (const row of matrixRows(matrix)) {
    const raw = bytes(await readBytes(row.report.path), 'REPORT_BYTES')
    need(raw.length === row.report.bytes && sha(raw) === row.report.sha256, 'REPORT_HASH')
    const report = json(raw, 'REPORT')
    entries.push({ row, report, files: [fileFields(row.report), ...reportFiles(row, report)] })
  }
  descriptors(entries.flatMap(entry => entry.files), 'EVIDENCE_FILES')
  return entries
}

export async function listRevision5EvidenceFiles({ widthMatrixBytes, readBytes }) {
  const entries = await collect(json(widthMatrixBytes, 'MATRIX'), readBytes)
  return entries.flatMap(entry => entry.files)
}

export async function verifyRevision5Evidence({ contractBytes, mode, expected, sourceManifestBytes, buildManifestBytes, widthMatrixBytes, readBytes }) {
  const contract = validateRevision5Contract(json(contractBytes, 'CONTRACT'))
  expectedIdentity(mode, expected, contract)
  const contractSHA256 = sha(bytes(contractBytes, 'CONTRACT_BYTES'))
  const source = json(sourceManifestBytes, 'SOURCE'), build = json(buildManifestBytes, 'BUILD'), matrix = json(widthMatrixBytes, 'MATRIX')
  need(source.schemaVersion === `${SCHEMA}source-manifest/1` && build.schemaVersion === `${SCHEMA}build-manifest/1`, 'ARTIFACT_SCHEMA')
  identity(source, expected, contract, 'SOURCE'); identity(matrix, expected, contract, 'MATRIX'); identity(build, expected, contract, 'BUILD', false)
  for (const value of [source, build, matrix]) need(value.contractSHA256 === contractSHA256, 'ARTIFACT_CONTRACT')
  need(sha(bytes(buildManifestBytes, 'BUILD_BYTES')) === expected.buildManifestSHA256, 'BUILD_MANIFEST_HASH')
  for (const key of ['basePath', 'storageKey', 'publicBase']) need(build[key] === contract[key], `BUILD_${key}`)
  descriptors(build.files, 'BUILD_FILES')
  const index = build.files.find(file => file.path === 'index.html')
  need(index, 'BUILD_INDEX')
  descriptors(source.appFiles, 'SOURCE_FILES')
  need(equal(source.appFiles, contract.input.appFiles), 'SOURCE_FILES_MISMATCH')
  need(matrix.sourceManifestSHA256 === sha(bytes(sourceManifestBytes, 'SOURCE_BYTES')), 'SOURCE_MANIFEST_HASH')
  const entries = await collect(matrix, readBytes)
  for (const { row, report, files } of entries) {
    need(report.schemaVersion === `${SCHEMA}browser/1` && report.unitId === PROFILE.unitId && report.revision === 5, 'REPORT_REVISION')
    need(report.entryHTMLSHA256 === index.sha256, 'REPORT_ENTRY_HTML')
    identity(report.identity, expected, contract, 'REPORT_IDENTITY')
    need(report.contractSHA256 === contractSHA256, 'REPORT_CONTRACT')
    need(report.status === 'PASS' && Array.isArray(report.failures) && report.failures.length === 0, 'REPORT_FAILED')
    need(equal(report.requiredIds, REVISION5_REQUIRED_IDS) && equal(report.stageCounts, REVISION5_STAGE_COUNTS), 'REPORT_ORDER')
    object(report.coverage, 'REPORT_COVERAGE')
    for (const key of ['correctIds', 'wrongIds']) need(equal(report.coverage[key], REVISION5_REQUIRED_IDS), `REPORT_${key}`)
    for (const key of ['stageIds', 'historyStageIds']) need(equal(report.coverage[key], REVISION5_STAGE_IDS), `REPORT_${key}`)
    object(report.checks, 'REPORT_CHECKS')
    for (const key of ['version', 'formulas', 'resultPanelAbsent', 'history', 'keyboard', 'reload', 'archive']) need(report.checks[key] === true, `REPORT_CHECK_${key}`)
    need(Object.values(report.checks).every(value => value === true), 'REPORT_CHECK_FAILED')
    for (const image of files.slice(1)) {
      const raw = bytes(await readBytes(image.path), 'IMAGE_BYTES')
      need(raw.length === image.bytes && sha(raw) === image.sha256, 'IMAGE_HASH')
      need(raw.length >= 33 && raw.subarray(0, 8).equals(PNG_SIGNATURE) && raw.readUInt32BE(8) === 13 && raw.subarray(12, 16).toString('ascii') === 'IHDR', 'IMAGE_PNG')
      need(raw.readUInt32BE(16) === row.width && raw.readUInt32BE(20) > 0, 'IMAGE_DIMENSIONS')
    }
    need(row.width === report.width, 'REPORT_WIDTH')
  }
  return {
    status: mode === 'local' ? 'LOCAL_EVIDENCE_VALIDATED_NOT_OFFICIAL' : 'CI_EVIDENCE_VALIDATED_NOT_ACCEPTANCE', mode,
    ...expected, revision: 5, contractSHA256,
    sourceFileCount: source.appFiles.length, buildFileCount: build.files.length,
    reportFilesVerified: entries.length, imageFilesVerified: entries.reduce((n, entry) => n + entry.files.length - 1, 0),
    officialStatusCreated: false, publicationPermitted: false,
  }
}
