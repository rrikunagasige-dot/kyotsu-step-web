"""Stage the immutable Quadratic Extrema CI payload for the existing Pages site."""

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
CANDIDATE = '8dc5a12df3ca2ddd40c30c826493f7842a24c6da'
REGRESSION_CANDIDATE = '87202642b7936c1b5e780f9072b54786a1c6761a'
MAIN = '6bcf4e5c4db93677357915efa4bbfa93cddecfb6'
BRANCH = 'work/quadratic-extrema-preflight-20261205'
PREVIOUS = 'c16c441e3ecba83dcef3676859d7d9b226bd5ef3'
PREVIOUS_MANIFEST = '4ac257541754180e5dc8565e5c2e1d2584616cd2e6ced70fbb90684be0f3e286'
RUN = 47495754210
ARTIFACT = 15922262137
QA = 15922147492
PAYLOAD_HASH = '119ed3708f261935ff6f2b13f16354482b98057f776a32f77a35105c33d740d2'
QA_HASH = '783e8a5a19d559eadb2a39160e06aa58d280ecadcfd3b21428ba9ae978348904'
REPORT_HASH = '59dbbf5c9644b5615c2c15849e5301f3b6947b55615cb6f73e97bc99ca60498a'
ENTRY_HASH = '3e396f99051d3c06f246c05b0a4fc2d282b7845b6df24be44a66db34b991803c'
SITE = 'https://rrikunagasige-dot.github.io/kyotsu-step-web/'
STORAGE = 'kyotsu-step-gate3-math-20261023'
RUNS = {
    RUN: ('quadratic-extrema-preflight', CANDIDATE),
    47494346481: ('n08-transformation-ci', REGRESSION_CANDIDATE),
    47494346482: ('transformation-ci', REGRESSION_CANDIDATE),
}
PUBLISHER_PATHS = {'.github/workflows/quadratic-extrema-pages.yml', 'tools/release/quadratic-extrema-pages.py'}
ARTIFACTS = {
    ARTIFACT: ('quadratic-extrema-release-payload', 15637621, PAYLOAD_HASH),
    QA: ('quadratic-extrema-browser-evidence', 258335, QA_HASH),
}
UNITS = tuple('math-quadratic-extrema-' + name for name in ('basics', 'applications', 'review'))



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
    require(matched(data, dict(status='PASS', sourceSHA=CANDIDATE, runId=str(RUN), runAttempt='1',
                               failures=[])), 'Browser report identity or result differs')
    checks = data['checks']
    require(len(checks) == 4 and {row['width'] for row in checks} == {320, 390, 430, 1440},
            'Browser checks must cover all four widths')
    require(all(matched(row, dict(decisions=135, figures=25, protectedRoutes=3,
                                  previousQF2SavedDecisionsRetained=126, qf01SavedDecisionsRetained=48,
                                  historyReadOnly=True, reloadResumed=True)) for row in checks),
            'Browser evidence is incomplete')
    files = {row['path']: row for row in data['assets']}
    require(len(files) == len(data['assets']) == 258, 'Browser report must list 258 unique files')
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
            len(current['units']) == 16 and current['geometryA4A5'] and current['countingChapter'] and
            current['qf01']['sourceSHA'] == PREVIOUS and current['qf01']['decisions'] == 48,
            'Unexpected prior release or protected catalog')
    require(bool(re.fullmatch('[a-f0-9]{40}', publisher_sha)), 'Publisher commit missing')
    require('quadraticExtrema' not in current, 'Unexpected existing Quadratic Extrema metadata')
    return {**current, 'sourceSHA': CANDIDATE, 'source_sha': CANDIDATE, 'workflowSHA': publisher_sha,
            'quadraticExtrema': dict(routes={unit: '#/learning/textbook/' + unit for unit in UNITS},
                                     decisions=135, figures=25, sourceSHA=CANDIDATE, runId=RUN, attempt=1,
                                     artifactId=ARTIFACT, artifactSHA256=PAYLOAD_HASH,
                                     browserReportSHA256=REPORT_HASH, previousSourceSHA=PREVIOUS)}


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def read_url(url, limit, token=None):
    headers = {'User-Agent': 'kyotsu-step-quadratic-extrema-release'}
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
        files = validate_report(package.read('browser.json'))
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
