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
PREVIOUS = "3466d18b7245d3e57e4d7f577085af38ef062947"
EXPECTED_MAIN = "da3105ac3c82e2384cd45c761d97895d54468a2c"
PREVIOUS_PUBLISHER = "da3105ac3c82e2384cd45c761d97895d54468a2c"
PREVIOUS_RELEASE_HASH = "a93906beef41642d44fb9d344fe5395b7316f0183c6e702b3d5400f6e4cc8e28"
CANDIDATE = "4777b00f51b7e6ed7744212f48a126ae367dee78"
CANDIDATE_TREE = "d03f47489094995f2159dffbd198a6a2a6b3b53d"
CI_HEAD = "f3f31b5db79e5128d17066f4f1d6b380fb2ac704"
BRANCH = "work/math-a-counting-p005-verified-ci"
RUN_ID = 48604748764
WORKFLOW_ID = 448724529
ARTIFACT_ID = 16432309370
ARTIFACT_DIGEST = "99a59131bf685807354397596ded4e1779b8b414e71177f178d9b35080d26411"
STORAGE_KEY = "kyotsu-step-gate3-math-20261023"
PROPOSAL_HASH = "5e760d187ee6145025a6748ae8b85339c2359864862f9b4b2547ebf400870d3d"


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
    require(artifact["id"] == ARTIFACT_ID and artifact["name"] == "counting-practice-p005-release-payload"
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
    manifest["countingPracticeSumProductStepB"] = {
        "work": "W-MATH-A-COUNTING-PRACTICE", "proposal": "P-005", "proposalSha256": PROPOSAL_HASH,
        "problems": [28, 29, 30, 31, 32, 33, 34, 35], "subproblems": 16, "decisions": 36, "sourceTree": CANDIDATE_TREE,
        "sourceSHA": CANDIDATE, "previousSourceSHA": PREVIOUS, "runId": RUN_ID,
        "artifactId": ARTIFACT_ID, "artifactSHA256": ARTIFACT_DIGEST, "indexSHA256": index_hash,
    }
    (output / "release.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(manifest["countingPracticeSumProductStepB"]))


if __name__ == "__main__":
    main(Path(sys.argv[1]))
