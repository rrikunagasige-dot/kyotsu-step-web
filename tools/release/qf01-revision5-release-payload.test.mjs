import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { stageRevision5ReleasePayload, verifyRevision5ReleasePayload } from './qf01-revision5-preflight.mjs';

const sha256 = data => createHash('sha256').update(data).digest('hex');

async function fixture(t) {
  const root = await mkdtemp(path.join(tmpdir(), 'qf01-release-payload-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const distRoot = path.join(root, 'dist');
  const releaseRoot = path.join(root, 'payload');
  await mkdir(path.join(distRoot, 'assets'), { recursive: true });
  const files = [
    { path: 'assets/app.js', raw: Buffer.from('export const revision = 5;') },
    { path: 'index.html', raw: Buffer.from('<script src="assets/app.js"></script>') },
  ];
  for (const file of files) await writeFile(path.join(distRoot, file.path), file.raw);
  const buildManifestBytes = Buffer.from(JSON.stringify({
    schemaVersion: 'qf01-revision5-build-manifest/1',
    files: files.map(({path,raw})=>({path, bytes:raw.length, sha256:sha256(raw)})),
  }));
  return { distRoot, releaseRoot, buildManifestBytes, expectedSHA256: sha256(buildManifestBytes) };
}

test('copies and verifies exactly the contents bound by the QA build manifest', async t => {
  const f = await fixture(t);
  assert.equal((await stageRevision5ReleasePayload(f)).filesVerified, 2);
  assert.deepEqual(await readFile(path.join(f.releaseRoot, 'assets/app.js')), await readFile(path.join(f.distRoot, 'assets/app.js')));
  await verifyRevision5ReleasePayload(f);
  await assert.rejects(stageRevision5ReleasePayload(f), { code: 'EEXIST' });
});

test('rejects a build manifest from another run', async t => {
  const f = await fixture(t);
  await assert.rejects(stageRevision5ReleasePayload({ ...f, expectedSHA256: 'c'.repeat(64) }), /RELEASE_BUILD_MANIFEST_MISMATCH/);
});

test('rejects a missing asset before staging', async t => {
  const f = await fixture(t);
  await rm(path.join(f.distRoot, 'assets/app.js'));
  await assert.rejects(stageRevision5ReleasePayload(f), /RELEASE_FILE_SCOPE/);
});

test('rejects an unlisted file in the staged payload', async t => {
  const f = await fixture(t);
  await stageRevision5ReleasePayload(f);
  await writeFile(path.join(f.releaseRoot, 'unlisted.html'), 'unexpected');
  await assert.rejects(verifyRevision5ReleasePayload(f), /RELEASE_FILE_SCOPE/);
});

test('rejects changed bytes even when the filename and byte count match', async t => {
  const f = await fixture(t);
  await stageRevision5ReleasePayload(f);
  const file = path.join(f.releaseRoot, 'assets/app.js');
  const original = await readFile(file, 'utf8');
  await writeFile(file, original.replace('5', '4'));
  await assert.rejects(verifyRevision5ReleasePayload(f), /FILE_HASH/);
});
