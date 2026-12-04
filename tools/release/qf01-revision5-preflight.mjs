import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { lstat, mkdir, readFile, readdir, realpath, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateRevision5Contract, verifyRevision5Evidence, verifyRevision5Files } from './qf01-revision5-binding.mjs';
import { runQF01Revision5Browser } from './qf01-revision5-browser.mjs';

const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const toJSON = value => Buffer.from(JSON.stringify(value, null, 2) + '\n');
const defaultContract = fileURLToPath(new URL('./qf01-revision5-contract.json', import.meta.url));
const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2',
};

async function readWithin(root, name) {
  const fullPath = path.resolve(root, name);
  const relative = path.relative(root, fullPath);
  assert(relative && relative !== '..' && !relative.startsWith('..' + path.sep) && !path.isAbsolute(relative), 'PATH_OUTSIDE_CANDIDATE');
  const [rootPath, actualPath, info] = await Promise.all([realpath(root), realpath(fullPath), lstat(fullPath)]);
  assert(info.isFile() && path.relative(rootPath, actualPath) === relative, 'CANDIDATE_FILE_ALIAS_OR_SYMLINK');
  return readFile(fullPath);
}

async function filesUnder(root, parent = '') {
  const out = [];
  for (const entry of await readdir(path.join(root, parent), { withFileTypes: true })) {
    const name = parent ? parent + '/' + entry.name : entry.name;
    if (entry.isDirectory()) out.push(...await filesUnder(root, name));
    else {
      assert(entry.isFile(), 'ARTIFACT_EXPECTS_REGULAR_FILES');
      out.push(name);
    }
  }
  return out.sort();
}

async function describe(root, name) {
  const bytes = await readWithin(root, name);
  return { path: name, bytes: bytes.length, sha256: sha256(bytes) };
}

function releaseFiles(buildManifestBytes, expectedSHA256) {
  assert.match(expectedSHA256, /^[a-f0-9]{64}$/, 'RELEASE_BUILD_MANIFEST_SHA256');
  assert.equal(sha256(buildManifestBytes), expectedSHA256, 'RELEASE_BUILD_MANIFEST_MISMATCH');
  const manifest = JSON.parse(buildManifestBytes);
  assert.equal(manifest.schemaVersion, 'qf01-revision5-build-manifest/1', 'RELEASE_BUILD_MANIFEST_SCHEMA');
  assert(Array.isArray(manifest.files) && manifest.files.some(file => file.path === 'index.html'), 'RELEASE_BUILD_INDEX');
  return manifest.files;
}

export async function verifyRevision5ReleasePayload({ releaseRoot, buildManifestBytes, expectedSHA256 }) {
  const files = releaseFiles(buildManifestBytes, expectedSHA256);
  assert.deepEqual(await filesUnder(releaseRoot), files.map(file => file.path).sort(), 'RELEASE_FILE_SCOPE');
  return verifyRevision5Files({ files, readBytes: name => readWithin(releaseRoot, name) });
}

export async function stageRevision5ReleasePayload({ distRoot, releaseRoot, buildManifestBytes, expectedSHA256 }) {
  const files = releaseFiles(buildManifestBytes, expectedSHA256);
  const verified = await verifyRevision5ReleasePayload({ releaseRoot: distRoot, buildManifestBytes, expectedSHA256 });
  await mkdir(releaseRoot);
  for (const file of files) {
    const raw = await readWithin(distRoot, file.path);
    assert(raw.length === file.bytes && sha256(raw) === file.sha256, 'RELEASE_DIST_CHANGED');
    const output = path.join(releaseRoot, file.path);
    await mkdir(path.dirname(output), { recursive: true });
    await writeFile(output, raw, { flag: 'wx' });
  }
  assert.deepEqual(await verifyRevision5ReleasePayload({ releaseRoot, buildManifestBytes, expectedSHA256 }), verified);
  return verified;
}

async function preview(root, basePath) {
  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url, 'http://127.0.0.1');
      if (!url.pathname.startsWith(basePath)) {
        response.writeHead(404).end();
        return;
      }
      const name = decodeURIComponent(url.pathname.slice(basePath.length)) || 'index.html';
      const bytes = await readWithin(root, name);
      response.writeHead(200, { 'content-type': mime[path.extname(name)] ?? 'application/octet-stream' });
      response.end(bytes);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  return { server, appURL: 'http://127.0.0.1:' + server.address().port + basePath };
}

export async function runRevision5Preflight({
  sourceRoot, distRoot, evidenceRoot, releaseRoot = null, contractPath = defaultContract, candidateSHA = null,
  runId = null, attempt = null, expectedLocalHTML = null, chromium, executablePath,
}) {
  const contractBytes = await readFile(contractPath);
  const contract = JSON.parse(contractBytes);
  validateRevision5Contract(contract);
  const contractSHA256 = sha256(contractBytes);
  const snapshotHash = contract.input.sourceSnapshotSHA256;
  assert.equal(sha256(Buffer.from(JSON.stringify(contract.input.appFiles))), snapshotHash, 'SOURCE_SNAPSHOT_HASH');
  const mode = candidateSHA === null ? 'local' : 'ci-evidence';
  if (mode === 'ci-evidence') {
    assert.match(candidateSHA, /^[a-f0-9]{40}$/, 'CANDIDATE_SHA_FORMAT');
    assert(runId && attempt, 'ACTUAL_RUN_AND_ATTEMPT_REQUIRED');
    const checkoutSHA = execFileSync('git', ['-C', sourceRoot, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    assert.equal(checkoutSHA, candidateSHA, 'CANDIDATE_CHECKOUT_MISMATCH');
  } else {
    assert(runId === null && attempt === null, 'LOCAL_CANNOT_CARRY_OFFICIAL_RUN');
  }
  const readSource = name => readWithin(sourceRoot, name);
  const readDist = name => readWithin(distRoot, name);
  const readEvidence = name => readWithin(evidenceRoot, name);
  await verifyRevision5Files({ files: contract.input.appFiles, readBytes: readSource });
  const runtimeFiles = (await Promise.all(['src', 'public'].map(dir => filesUnder(sourceRoot, dir)))).flat().sort();
  assert.deepEqual(runtimeFiles, contract.input.appFiles.map(row => row.path).filter(name => /^(src|public)\//.test(name)).sort(),
    'COMPLETE_RUNTIME_SOURCE_SCOPE');
  const buildFiles = await Promise.all((await filesUnder(distRoot)).map(name => describe(distRoot, name)));
  const html = buildFiles.find(row => row.path === 'index.html');
  assert(html, 'BUILD_MISSING_ENTRY');
  const htmlText = (await readDist(html.path)).toString('utf8');
  const entry = htmlText.match(/<script\b[^>]*\bsrc="([^"]+\.js)"[^>]*>/)?.[1];
  assert(entry?.startsWith(contract.basePath) && buildFiles.some(row => row.path === entry.slice(contract.basePath.length)),
    'BUILD_BASE_PATH_OR_ENTRY_MISMATCH');
  let storageFound = false;
  for (const file of buildFiles) {
    if (file.path.endsWith('.js') && (await readDist(file.path)).includes(contract.storageKey)) { storageFound = true; break; }
  }
  assert(storageFound, 'BUILD_STORAGE_KEY_MISMATCH');
  if (expectedLocalHTML !== null) assert.equal(html.sha256, expectedLocalHTML, 'APPROVED_LOCAL_BUILD_DIFFERS');
  const identity = { candidateSHA, snapshotHash, runId, attempt };
  const buildManifestBytes = toJSON({
    schemaVersion: 'qf01-revision5-build-manifest/1', ...identity, contractSHA256,
    basePath: contract.basePath, storageKey: contract.storageKey, publicBase: contract.publicBase, files: buildFiles,
  });
  const buildManifestSHA256 = sha256(buildManifestBytes);
  const sourceManifestBytes = toJSON({
    schemaVersion: 'qf01-revision5-source-manifest/1', ...identity, contractSHA256, buildManifestSHA256,
    appFiles: contract.input.appFiles,
  });
  const sourceManifestSHA256 = sha256(sourceManifestBytes);
  await mkdir(evidenceRoot, { recursive: true });
  assert.deepEqual(await readdir(evidenceRoot), [], 'USE_EMPTY_EVIDENCE_ROOT');
  await writeFile(path.join(evidenceRoot, 'build-manifest.json'), buildManifestBytes, { flag: 'wx' });
  await writeFile(path.join(evidenceRoot, 'source-manifest.json'), sourceManifestBytes, { flag: 'wx' });
  const { server, appURL } = await preview(distRoot, contract.basePath);
  try {
    const rows = [];
    for (const width of contract.widths) {
      const dir = path.join(evidenceRoot, 'qa', String(width));
      await runQF01Revision5Browser({
        sourceRoot, appURL, contract: contractPath, width, evidenceDir: dir,
        sourceSHA: candidateSHA, runId, attempt, buildManifestSHA256, chromium, executablePath,
      });
      const reportPath = 'qa/' + width + '/REPORT.json';
      rows.push({ width, report: await describe(evidenceRoot, reportPath) });
      console.log('Verified browser run recorded at ' + width + 'px');
    }
    const widthMatrixBytes = toJSON({
      schemaVersion: 'qf01-revision5-width-matrix/1', ...identity, contractSHA256,
      buildManifestSHA256, sourceManifestSHA256, rows,
    });
    await writeFile(path.join(evidenceRoot, 'width-matrix.json'), widthMatrixBytes, { flag: 'wx' });
    assert.deepEqual(await filesUnder(distRoot), buildFiles.map(row => row.path), 'BUILD_CHANGED_DURING_QA');
    await verifyRevision5Files({ files: buildFiles, readBytes: readDist });
    await verifyRevision5Files({ files: contract.input.appFiles, readBytes: readSource });
    const verifiedEvidence = await verifyRevision5Evidence({
      contractBytes, mode, expected: { ...identity, buildManifestSHA256 },
      sourceManifestBytes, buildManifestBytes, widthMatrixBytes, readBytes: readEvidence,
    });
    if (releaseRoot !== null) {
      await stageRevision5ReleasePayload({ distRoot, releaseRoot, buildManifestBytes, expectedSHA256: verifiedEvidence.buildManifestSHA256 });
    }
    return verifiedEvidence;
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}

export async function revision5PreflightFromEnv() {
  const absolute = name => {
    const value = process.env[name];
    assert(value, 'REQUIRED_ENV_' + name);
    return path.resolve(value);
  };
  const candidateSHA = process.env.QF01_CANDIDATE_SHA || null;
  const result = await runRevision5Preflight({
    sourceRoot: absolute('QF01_SOURCE_ROOT'),
    distRoot: absolute('QF01_DIST_ROOT'),
    evidenceRoot: absolute('QF01_EVIDENCE_DIR'),
    releaseRoot: process.env.QF01_RELEASE_PAYLOAD_ROOT ? absolute('QF01_RELEASE_PAYLOAD_ROOT') : null,
    contractPath: process.env.QF01_REVISION5_CONTRACT || defaultContract,
    candidateSHA,
    runId: candidateSHA ? process.env.GITHUB_RUN_ID : null,
    attempt: candidateSHA ? Number(process.env.GITHUB_RUN_ATTEMPT) : null,
    expectedLocalHTML: process.env.QF01_EXPECTED_LOCAL_HTML || null,
    executablePath: process.env.QF01_CHROMIUM_PATH || undefined,
  });
  console.log(JSON.stringify(result));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  revision5PreflightFromEnv().catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
}
