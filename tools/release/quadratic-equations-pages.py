"""Stage the immutable Quadratic Equations and Inequalities CI payload for the existing Pages site."""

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
CANDIDATE = 'f7b802024b3e1d74c485c7a69a3b7668716240e1'
MAIN = '579dcf95dc82a71ea47e7d79c6621c3dd705481a'
BRANCH = 'work/quadratic-equations-preflight-20261207'
PREVIOUS = 'f85c78130358dc7a3cf4577628e014dcaa04d6d5'
PREVIOUS_MANIFEST = '33cf0ead8e3d3f0d7bc82066ce93087946cf4e4b558975d9d65dbaa9d1669b6e'
RUN = 47985070848
ARTIFACT = 16135116401
QA = 16135006629
PAYLOAD_HASH = '679eba520da09e615bd6313b2ce861c8738659f2eae9b9afae02f7658cdd2d81'
QA_HASH = '3ff2e300bc6aa1f2eae82cdbb6870be131ca3aa7eede1c5130b2dd1d7260df49'
REPORT_HASH = 'e20332688b2e3f05cd33d3f3f013712dd27f318142898047cbdbc59be40bdfdb'
ENTRY_HASH = '16cc497ac9dbe6ca37a1bafd9b17f8cf99d815dda05168686f1d1734bf2e4b43'
SITE = 'https://rrikunagasige-dot.github.io/kyotsu-step-web/'
STORAGE = 'kyotsu-step-gate3-math-20261023'
RUNS = {
    RUN: ('quadratic-equations-preflight', CANDIDATE),
    47877219554: ('transformation-ci', '1d85d4c11f76ff73afefc4c8f01f8cef06e95387'),
    47877219002: ('n08-transformation-ci', '1d85d4c11f76ff73afefc4c8f01f8cef06e95387'),
}
PUBLISHER_PATHS = {'tools/release/quadratic-equations-pages.py'}
ARTIFACTS = {
    ARTIFACT: ('quadratic-equations-release-payload', 15703801, PAYLOAD_HASH),
    QA: ('quadratic-equations-verification', 46543825, QA_HASH),
}
UNIT_COUNTS = {
    'math-quadratic-equations': (17, 97),
    'math-quadratic-x-intersections': (3, 12),
    'math-quadratic-inequalities': (23, 121),
    'math-quadratic-equations-review': (11, 60),
    'math-quadratic-line-intersections': (2, 13),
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
    workflow, source_sha = RUNS[run_id]
    require(matched(data, dict(id=run_id, run_attempt=1, head_sha=source_sha, head_branch=BRANCH,
                            event='push', status='completed', conclusion='success',
                            path=f'.github/workflows/{workflow}.yml')),
            f'CI identity or result differs for run {run_id}')
    for name in ('repository', 'head_repository'):
        require(matched(data[name], dict(id=REPOSITORY_ID, full_name=REPOSITORY)), f'Unexpected {name}')


def validate_artifact(data, artifact_id):
    name, size, checksum = ARTIFACTS[artifact_id]
    require(matched(data, dict(id=artifact_id, name=name, size_in_bytes=size,
                               digest='sha256:'+checksum, expired=False)), 'Artifact metadata differs')
    require(matched(data['workflow_run'], dict(id=RUN, head_sha=CANDIDATE, head_branch=BRANCH,
                repository_id=REPOSITORY_ID, head_repository_id=REPOSITORY_ID)), 'Artifact is from a different run')


def validate_report(raw):
    require(sha(raw) == REPORT_HASH, 'Browser report digest differs')
    data = json.loads(raw)
    require(matched(data, dict(status='PASS', source=CANDIDATE, localBase=None, entrySha256=ENTRY_HASH)),
            'Browser report candidate or result differs')
    checks = data['results']
    require(len(checks) == 4 and {row['width'] for row in checks} == {320, 390, 430, 1440},
            'Browser checks must cover all four widths')
    for row in checks:
        outcomes = {unit['unit']: (unit['problems'], unit['count']) for unit in row['outcomes']}
        require(len(row['outcomes']) == len(UNIT_COUNTS) and outcomes == UNIT_COUNTS,
                'Browser evidence is missing a unit or its decisions')
        require(len(row['captures']) == 112 and len({item['path'] for item in row['captures']}) == 112,
                'Browser evidence is missing required screenshots')
    require(sorted(data['preservedSavedUnits']) == ['math-quadratic-extrema-applications',
                'math-quadratic-extrema-basics', 'math-quadratic-extrema-review'], 'Existing progress check differs')
    files = {row['path']: row for row in data['files']}
    require(len(files) == len(data['files']) == 258, 'Browser report must list 258 unique files')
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
    require(matched(current, dict(sourceSHA=PREVIOUS, source_sha=PREVIOUS, workflowSHA=MAIN, storageKey=STORAGE))
            and len(current['units']) == 16 and current['geometryA4A5'] and current['countingChapter']
            and current['qf01']['decisions'] == 48 and current['quadraticExtrema']['sourceSHA'] == '8dc5a12df3ca2ddd40c30c826493f7842a24c6da',
            'Unexpected prior release or protected catalog')
    require(bool(re.fullmatch('[a-f0-9]{40}', publisher_sha)), 'Publisher commit missing')
    previous_title = current.get('quadraticEquations', {})
    require(matched(previous_title, dict(sourceSHA=PREVIOUS, problems=56, decisions=236))
            and previous_title.get('routes') == {unit: '#/learning/textbook/' + unit for unit in UNIT_COUNTS},
            'Unexpected prior Quadratic Equations release')
    return {**current, 'sourceSHA': CANDIDATE, 'source_sha': CANDIDATE, 'workflowSHA': publisher_sha,
            'quadraticEquations': dict(routes={unit: '#/learning/textbook/' + unit for unit in UNIT_COUNTS},
                                       problems=56, decisions=303, sourceSHA=CANDIDATE, runId=RUN, attempt=1,
                                       artifactId=ARTIFACT, artifactSHA256=PAYLOAD_HASH,
                                       browserReportSHA256=REPORT_HASH, previousSourceSHA=PREVIOUS)}


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def read_url(url, limit, token=None):
    headers = {'User-Agent': 'kyotsu-step-quadratic-equations-release'}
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
        files = validate_report(package.read('verification.json'))
    destination = directory/'pages'
    stage_files(paths[ARTIFACT], files, destination)
    (destination/'release.json').write_text(json.dumps(info, ensure_ascii=False, indent=2)+'\n', encoding='utf-8', newline='\n')
    return dict(status='PAGES_PAYLOAD_VERIFIED', sourceSHA=CANDIDATE, publisherSHA=publisher_sha,
                buildFiles=len(files), metadataFiles=1, artifactId=ARTIFACT, artifactSHA256=PAYLOAD_HASH,
                browserReportSHA256=REPORT_HASH, indexSHA256=ENTRY_HASH)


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
