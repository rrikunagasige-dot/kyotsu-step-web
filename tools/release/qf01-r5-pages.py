"""Stage the immutable QF01 revision 5 CI payload for the existing Pages site."""

import argparse
import hashlib
import json
import os
import re
import stat
import subprocess
from pathlib import Path, PurePosixPath
from urllib.error import HTTPError
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener, urlopen
from zipfile import ZipFile


REPOSITORY = 'rrikunagasige-dot/kyotsu-step-web'
REPOSITORY_ID = 1391122224
CANDIDATE = 'c16c441e3ecba83dcef3676859d7d9b226bd5ef3'
MAIN = '17a5b1096d8d4e9869c5c6cba109ad1dfc417016'
BRANCH = 'work/qf01-p010-preflight-20261205'
PREVIOUS = '6a50a4a207fc0852b6de01ece035aebdd7a68147'
PREVIOUS_MANIFEST = '1c930d2d9f3c804afc69ed00befe725b4f4413334bc5e91d2f651c49d2cf3d34'
RUN = 47378347615
ARTIFACT = 15863475901
QA = 15863565846
PAYLOAD_HASH = '4ab1ad1f2029be306206d506b529d3fa2b7cc8b52e3973b53cbe42b23e725582'
QA_HASH = '89a86a69d93e3ddeca1af32404f419da38f6517c1108191bd1a9cfe40f2e520d'
BUILD_HASH = '70a745df6851dd0815fecf91711c3d6b5ad0bdb4de0bbdb895e8cb0b0a2b11c0'
ENTRY_HASH = 'c78507a7227b53fa5452263b0d41df459c864593ce330d1eee2a1407256d98f1'
SNAPSHOT = 'a803746983d723871d33fd517ff4a8bc046322984f9997720d725fd7f0e2c605'
CONTRACT = 'c5768ea92dfbbebf6303a2124b5f878c4d643fce48a40c6cca355d8973568e71'
SITE = 'https://rrikunagasige-dot.github.io/kyotsu-step-web/'
STORAGE = 'kyotsu-step-gate3-math-20261023'
RUNS = {
    47378347514: 'transformation-ci',
    RUN: 'qf01-revision5-preflight',
    47378347632: 'n08-transformation-ci',
}
PUBLISHER_PATHS = {'.github/workflows/qf01-r5-pages.yml', 'tools/release/qf01-r5-pages.py'}
ARTIFACTS = {
    ARTIFACT: ('qf01-revision5-release-payload', 15624377, PAYLOAD_HASH),
    QA: ('qf01-revision5-preflight', 25138300, QA_HASH),
}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def matched(actual, expected):
    return all(actual.get(key) == value for key, value in expected.items())


def validate_publisher_commit(publisher_sha):
    require(bool(re.fullmatch('[a-f0-9]{40}', publisher_sha)), 'Publisher commit missing')
    parent = subprocess.check_output(['git','rev-list','--parents','-n','1','HEAD'], text=True).split()
    require(parent == [publisher_sha, MAIN], 'Publisher checkout is not the authorized single-parent commit')
    paths = subprocess.check_output(['git','diff','--name-only','-z',MAIN,publisher_sha]).decode().split('\x00')
    require(set(filter(None, paths)) == PUBLISHER_PATHS, 'Publisher diff contains unreviewed paths')


def validate_run(data, run_id):
    require(matched(data, dict(id=run_id, run_attempt=1, head_sha=CANDIDATE, head_branch=BRANCH,
                            event='push', status='completed', conclusion='success',
                            path=f'.github/workflows/{RUNS[run_id]}.yml')),
            f'CI identity or result differs for run {run_id}')
    for name in ('repository', 'head_repository'):
        require(matched(data[name], dict(id=REPOSITORY_ID, full_name=REPOSITORY)), f'Unexpected {name}')


def validate_artifact(data, artifact_id):
    name, size, checksum = ARTIFACTS[artifact_id]
    require(matched(data, dict(id=artifact_id, name=name, size_in_bytes=size,
                               digest='sha256:'+checksum, expired=False)), 'Artifact metadata differs')
    require(matched(data['workflow_run'], dict(id=RUN, head_sha=CANDIDATE, head_branch=BRANCH,
                repository_id=REPOSITORY_ID, head_repository_id=REPOSITORY_ID)), 'Artifact is from a different run')


def validate_manifest(raw):
    require(sha(raw) == BUILD_HASH, 'Build manifest digest differs')
    data = json.loads(raw)
    require(matched(data, dict(schemaVersion='qf01-revision5-build-manifest/1', candidateSHA=CANDIDATE,
                runId=str(RUN), attempt=1, snapshotHash=SNAPSHOT, contractSHA256=CONTRACT,
                basePath='/kyotsu-step-web/', storageKey=STORAGE, publicBase=SITE)), 'Build manifest identity differs')
    files = {row['path']: row for row in data['files']}
    require(len(files) == len(data['files']) == 258, 'Build manifest must list 258 unique files')
    require(files['index.html']['sha256'] == ENTRY_HASH and 'release.json' not in files, 'Unexpected Pages entry')
    return files


def stage_files(archive, files, destination):
    with ZipFile(archive) as package:
        members = package.infolist()
        require(len(members) == len(files) and {m.filename for m in members} == files.keys(),
                'Payload file list differs from the build manifest')
        for member in members:
            name = member.filename
            path = PurePosixPath(name)
            require(not path.is_absolute() and str(path) == name and '..' not in path.parts and not re.search(r'[:\\]', name)
                    and not member.is_dir() and not stat.S_ISLNK(member.external_attr >> 16), 'Unsafe payload entry')
            row = files[name]
            require(member.file_size == row['bytes'], f'Payload size differs: {name}')
            data = package.read(member)
            require(sha(data) == row['sha256'], f'Payload file digest differs: {name}')
            output = destination.joinpath(*path.parts)
            output.parent.mkdir(parents=True, exist_ok=True)
            with output.open('xb') as stream:
                stream.write(data)


def release_info(raw, publisher_sha):
    require(sha(raw) == PREVIOUS_MANIFEST, 'Current live release metadata changed')
    current = json.loads(raw)
    require(matched(current, dict(sourceSHA=PREVIOUS, source_sha=PREVIOUS, storageKey=STORAGE)) and
            len(current['units']) == 16 and current['geometryA4A5'] and current['countingChapter'],
            'Unexpected prior release or protected catalog')
    require(bool(re.fullmatch('[a-f0-9]{40}', publisher_sha)), 'Publisher commit missing')
    require('qf01' not in current, 'Unexpected existing QF01 metadata')
    return {**current, 'sourceSHA': CANDIDATE, 'source_sha': CANDIDATE, 'workflowSHA': publisher_sha,
            'qf01': dict(unitId='math-quadratic-qf01', revision=5, decisions=48, sourceSHA=CANDIDATE,
                         route='#/learning/textbook/math-quadratic-qf01', runId=RUN, attempt=1,
                         artifactId=ARTIFACT, artifactSHA256=PAYLOAD_HASH, buildManifestSHA256=BUILD_HASH,
                         previousSourceSHA=PREVIOUS)}


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def read_url(url, limit, token=None):
    headers = {'User-Agent': 'kyotsu-step-qf01-release'}
    if token:
        headers.update(Authorization='Bearer '+token, Accept='application/vnd.github+json')
    request = Request(url, headers=headers)
    if token:
        response = build_opener(NoRedirect()).open(request, timeout=35)
    else:
        response = urlopen(request, timeout=35)
    with response:
        data = response.read(limit + 1)
    require(len(data) <= limit, 'Download exceeds expected size')
    return data


class OnlineInputs:
    def __init__(self, token):
        self.token = token
        self.api = f'https://api.github.com/repos/{REPOSITORY}/actions'

    def metadata(self, collection, item):
        return json.loads(read_url(f'{self.api}/{collection}/{item}', 600_000, self.token))

    def archive(self, artifact_id, directory):
        try:
            data = read_url(f'{self.api}/artifacts/{artifact_id}/zip', ARTIFACTS[artifact_id][1], self.token)
        except HTTPError as error:
            require(error.code == 302, f'Artifact endpoint returned {error.code}')
            with error:
                location = error.headers.get('Location', '')
            target = urlsplit(location)
            require(target.scheme == 'https' and bool(target.hostname) and not target.username, 'Invalid artifact redirect')
            data = read_url(location, ARTIFACTS[artifact_id][1])
        path = directory/f'{artifact_id}.zip'
        with path.open('xb') as stream:
            stream.write(data)
        return path

    def prior_release(self):
        return read_url(SITE+'release.json', 600_000)


class LocalInputs:
    def __init__(self, fixtures, payload, qa):
        self.fixtures = fixtures
        self.archives = {ARTIFACT: payload, QA: qa}

    def metadata(self, collection, item):
        return json.loads((self.fixtures/f'{collection[:-1]}-{item}.json').read_bytes())

    def archive(self, artifact_id, directory):
        return self.archives[artifact_id]

    def prior_release(self):
        return (self.fixtures/'previous-release.json').read_bytes()


def prepare(inputs, directory, publisher_sha):
    for run_id in RUNS:
        validate_run(inputs.metadata('runs', run_id), run_id)
    for artifact_id in ARTIFACTS:
        validate_artifact(inputs.metadata('artifacts', artifact_id), artifact_id)
    info = release_info(inputs.prior_release(), publisher_sha)
    directory.mkdir(parents=True, exist_ok=False)
    paths = {}
    for artifact_id, (_, size, checksum) in ARTIFACTS.items():
        path = inputs.archive(artifact_id, directory)
        require(path.stat().st_size == size and sha(path.read_bytes()) == checksum, 'Artifact ZIP digest or size differs')
        paths[artifact_id] = path
    with ZipFile(paths[QA]) as package:
        files = validate_manifest(package.read('build-manifest.json'))
    destination = directory/'pages'
    stage_files(paths[ARTIFACT], files, destination)
    (destination/'release.json').write_text(json.dumps(info, ensure_ascii=False, indent=2)+'\n', encoding='utf-8', newline='\n')
    return dict(status='PAGES_PAYLOAD_VERIFIED', sourceSHA=CANDIDATE, publisherSHA=publisher_sha,
                buildFiles=len(files), metadataFiles=1, artifactId=ARTIFACT, artifactSHA256=PAYLOAD_HASH,
                buildManifestSHA256=BUILD_HASH, indexSHA256=ENTRY_HASH)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--work', type=Path, required=True)
    parser.add_argument('--fixtures', type=Path)
    parser.add_argument('--payload', type=Path)
    parser.add_argument('--qa', type=Path)
    args = parser.parse_args()
    if args.fixtures is not None:
        require(os.environ.get('GITHUB_ACTIONS') != 'true' and args.payload and args.qa, 'Local fixtures are for rehearsal only')
        inputs = LocalInputs(args.fixtures, args.payload, args.qa)
        publisher_sha = MAIN
    else:
        require(all(os.environ.get(k)==v for k,v in dict(GITHUB_ACTIONS='true', GITHUB_REPOSITORY=REPOSITORY,
                    GITHUB_EVENT_NAME='push', GITHUB_REF='refs/heads/main').items()), 'Unexpected release environment')
        event = json.loads(Path(os.environ['GITHUB_EVENT_PATH']).read_bytes())
        publisher_sha = os.environ['GITHUB_SHA']
        require(matched(event, dict(before=MAIN, after=publisher_sha, forced=False, created=False, deleted=False)),
                'Push does not extend the reviewed main commit')
        validate_publisher_commit(publisher_sha)
        inputs = OnlineInputs(os.environ['GH_TOKEN'])
    print(json.dumps(prepare(inputs, args.work, publisher_sha)))


if __name__ == '__main__':
    main()
