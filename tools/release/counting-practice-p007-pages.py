"""Stage the verified counting-practice artifact for the existing Pages site."""
import hashlib
import io
import json
import os
import shutil
import stat
import subprocess
import sys
from pathlib import Path, PurePosixPath
from urllib.error import HTTPError
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener, urlopen
from zipfile import ZipFile


REPOSITORY = "rrikunagasige-dot/kyotsu-step-web"
REPOSITORY_ID = 1391122224
SITE = "https://rrikunagasige-dot.github.io/kyotsu-step-web/"
REPOSITORY_API = f"https://api.github.com/repos/{REPOSITORY}"
API = REPOSITORY_API + "/actions"
PREVIOUS = "090cc99afaecf7efcfc4e641c9b8d31b303f99ff"
EXPECTED_MAIN = "2072db223ddeed629aec3b75a01420620731dcc5"
PREVIOUS_PUBLISHER = "2072db223ddeed629aec3b75a01420620731dcc5"
PREVIOUS_RELEASE_HASH = "6643c899f4f303a6d028fd9f4b8373b8ef083c5e1c781365ea132c98cf9ab13e"
CANDIDATE = "5ef52a43f1dfef16fdb8aa395cc681ab3773119c"
CANDIDATE_TREE = "e0da32ac41e18379fc1487f5846e6fd034c44806"
CI_HEAD = "d950c7c483ddf49cd7f815dbc8d20d06f63e2308"
BRANCH = "work/math-a-counting-p007-verified-ci"
RUN_ID = 48611175225
WORKFLOW_ID = 448760542
ARTIFACT_ID = 16434419470
ARTIFACT_DIGEST = "11a4a7b0d4552132986008420af2dfb4bcbea10c4e968c7e8a585fec0e6ea916"
STORAGE_KEY = "kyotsu-step-gate3-math-20261023"
PROPOSAL_HASH = "0ff0e9cbd858437e75bc127b0c813b6ddb9a55a5a9afa88aeb9aaefae5d52748"


def require(condition, message):
    if not condition:
        raise ValueError(message)


class RefuseRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def request(url, limit, token=None):
    headers = {"User-Agent": "kyotsu-step-counting-practice-release"}
    if token:
        headers.update(Authorization=f"Bearer {token}", Accept="application/vnd.github+json")
    opener = build_opener(RefuseRedirect()).open if token else urlopen
    with opener(Request(url, headers=headers), timeout=35) as response:
        content = response.read(limit + 1)
    require(len(content) <= limit, "Response exceeded its size limit")
    return content


def sha256(body):
    return hashlib.sha256(body).hexdigest()


def artifact_bytes(token, artifact):
    size = artifact["size_in_bytes"]
    require(0 < size <= 64 * 1024**2, "Unexpected artifact size")
    try:
        body = request(f"{API}/artifacts/{ARTIFACT_ID}/zip", size, token)
    except HTTPError as error:
        with error:
            require(error.code == 302, f"Unexpected artifact response: {error.code}")
            location = error.headers.get("Location", "")
        target = urlsplit(location)
        require(target.scheme == "https" and target.hostname and not target.username,
                "Invalid signed artifact URL")
        body = request(location, size)
    require(len(body) == size and sha256(body) == ARTIFACT_DIGEST, "Artifact digest or size differs")
    return body


def stage_archive(body, output):
    with ZipFile(io.BytesIO(body)) as archive:
        files = set()
        for member in archive.infolist():
            name = PurePosixPath(member.orig_filename)
            require(not name.is_absolute() and ".." not in name.parts and "\\" not in member.orig_filename,
                    f"Unsafe archive path: {member.orig_filename}")
            require(not stat.S_ISLNK(member.external_attr >> 16), f"Unexpected symlink: {member.filename}")
            if member.is_dir():
                continue
            require(name not in files and name != PurePosixPath("release.json"), f"Unexpected file: {name}")
            files.add(name)
            destination = output.joinpath(*name.parts)
            destination.parent.mkdir(parents=True, exist_ok=True)
            with archive.open(member) as source, destination.open("xb") as target:
                shutil.copyfileobj(source, target)
        require(PurePosixPath("index.html") in files and any(p.parts[0] == "assets" for p in files),
                "Artifact is not the complete built app")


def main(output):
    token = os.environ["GH_TOKEN"]
    publisher = os.environ["GITHUB_SHA"]
    parent = subprocess.check_output(["git", "rev-parse", "HEAD~1"], text=True).strip()
    require(parent == EXPECTED_MAIN and os.environ["GITHUB_REF"] == "refs/heads/main",
            "Publisher is not based on the approved main")
    run = json.loads(request(f"{API}/runs/{RUN_ID}", 512_000, token))
    expected_run = {
        "id": RUN_ID, "workflow_id": WORKFLOW_ID, "head_sha": CI_HEAD,
        "head_branch": BRANCH, "event": "push", "run_attempt": 1,
        "status": "completed", "conclusion": "success",
    }
    require(all(run.get(key) == value for key, value in expected_run.items())
            and run["head_repository"]["id"] == REPOSITORY_ID, "Candidate CI provenance differs")
    ci_commit = json.loads(request(f"{REPOSITORY_API}/git/commits/{CI_HEAD}", 512_000, token))
    candidate = json.loads(request(f"{REPOSITORY_API}/git/commits/{CANDIDATE}", 512_000, token))
    require([parent["sha"] for parent in ci_commit["parents"]] == [CANDIDATE]
            and candidate["tree"]["sha"] == CANDIDATE_TREE, "Verified candidate source differs")
    artifact = json.loads(request(f"{API}/artifacts/{ARTIFACT_ID}", 512_000, token))
    require(artifact["id"] == ARTIFACT_ID and artifact["name"] == "counting-practice-p007-release-payload"
            and not artifact["expired"] and artifact["digest"] == "sha256:" + ARTIFACT_DIGEST
            and artifact["workflow_run"]["id"] == RUN_ID
            and artifact["workflow_run"]["head_sha"] == CI_HEAD
            and artifact["workflow_run"]["repository_id"] == REPOSITORY_ID, "Artifact metadata differs")
    previous = request(SITE + "release.json", 512_000)
    require(sha256(previous) == PREVIOUS_RELEASE_HASH, "Current release metadata changed")
    manifest = json.loads(previous)
    require(manifest["sourceSHA"] == PREVIOUS and manifest["workflowSHA"] == PREVIOUS_PUBLISHER
            and manifest["storageKey"] == STORAGE_KEY, "Current source or storage namespace differs")
    output.mkdir(parents=True, exist_ok=False)
    stage_archive(artifact_bytes(token, artifact), output)
    index_hash = sha256((output / "index.html").read_bytes())
    manifest.update(sourceSHA=CANDIDATE, source_sha=CANDIDATE, workflowSHA=publisher)
    manifest["countingPracticePermutationsStepB"] = {
        "work": "W-MATH-A-COUNTING-PRACTICE", "proposal": "P-007", "proposalSha256": PROPOSAL_HASH,
        "problems": [42, 43, 44, 45, 46], "subproblems": 11, "decisions": 24, "sourceTree": CANDIDATE_TREE,
        "sourceSHA": CANDIDATE, "previousSourceSHA": PREVIOUS, "runId": RUN_ID,
        "artifactId": ARTIFACT_ID, "artifactSHA256": ARTIFACT_DIGEST, "indexSHA256": index_hash,
    }
    (output / "release.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(manifest["countingPracticePermutationsStepB"]))


if __name__ == "__main__":
    main(Path(sys.argv[1]))
