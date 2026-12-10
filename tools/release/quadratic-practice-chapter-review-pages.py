"""Stage the exact verified P-010 artifact for the existing Pages site."""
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
API = f"https://api.github.com/repos/{REPOSITORY}/actions"
PREVIOUS = "715f2ca6f849d534af6c398619b05efffb40d588"
EXPECTED_MAIN = "84af992a5f09e51d3626e9682a121e0f1b977735"
PREVIOUS_PUBLISHER = "84af992a5f09e51d3626e9682a121e0f1b977735"
PREVIOUS_RELEASE_HASH = "fbbf968a9e584aca60972d6f564297a7aa6c9e741e83e2082f749a3bc226063c"
CANDIDATE = "20ed5970617231a653a4bf06c6b7d2864a62eb8b"
BRANCH = "work/math-practice-quadratic-p010"
RUN_ID = 48591967150
WORKFLOW_ID = 448647565
ARTIFACT_ID = 16426584447
ARTIFACT_DIGEST = "aa10cd21d42d16364d20d76bc69edf556e104745920c0a9e8834f6de0f72180f"
STORAGE_KEY = "kyotsu-step-gate3-math-20261023"
PROPOSAL_HASH = "1a4a878beba432b268d54a801ab2a7a4bb2f003180f38ccb09288f9e4e62d929"


def require(condition, message):
    if not condition:
        raise ValueError(message)


class RefuseRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def request(url, limit, token=None):
    headers = {"User-Agent": "kyotsu-step-quadratic-practice-release"}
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
        "id": RUN_ID, "workflow_id": WORKFLOW_ID, "head_sha": CANDIDATE,
        "head_branch": BRANCH, "event": "push", "run_attempt": 1,
        "status": "completed", "conclusion": "success",
    }
    require(all(run.get(key) == value for key, value in expected_run.items())
            and run["head_repository"]["id"] == REPOSITORY_ID, "Candidate CI provenance differs")
    artifact = json.loads(request(f"{API}/artifacts/{ARTIFACT_ID}", 512_000, token))
    require(artifact["id"] == ARTIFACT_ID and artifact["name"] == "quadratic-practice-p010-release-payload"
            and not artifact["expired"] and artifact["digest"] == "sha256:" + ARTIFACT_DIGEST
            and artifact["workflow_run"]["id"] == RUN_ID
            and artifact["workflow_run"]["head_sha"] == CANDIDATE
            and artifact["workflow_run"]["repository_id"] == REPOSITORY_ID, "Artifact metadata differs")
    previous = request(SITE + "release.json", 512_000)
    require(sha256(previous) == PREVIOUS_RELEASE_HASH, "Current release metadata changed")
    manifest = json.loads(previous)
    require(manifest["sourceSHA"] == PREVIOUS and manifest["workflowSHA"] == PREVIOUS_PUBLISHER
            and manifest["storageKey"] == STORAGE_KEY, "Current source or storage namespace differs")
    require(manifest["countingPractice"]["problems"] == [12, 13, 14]
            and manifest["quadraticPractice"]["problems"] == list(range(124, 129))
            and manifest["quadraticPracticeGraphs"]["problems"] == list(range(129, 144))
            and manifest["countingPracticeStepB"]["problems"] == list(range(15, 20)),
            "Existing practice metadata differs")
    require(manifest["quadraticPracticeExtrema"]["problems"] == list(range(144, 165)),
            "Previous quadratic practice range differs")
    require(manifest["quadraticPracticeDetermination"]["problems"] == list(range(165, 174)),
            "Previous quadratic practice range differs")
    require(manifest["quadraticPracticeEquations"]["problems"] == list(range(174, 184)),
            "Previous quadratic practice range differs")
    require(manifest["quadraticPracticeIntersections"]["problems"] == list(range(184, 197)),
            "Previous quadratic practice range differs")
    require(manifest["quadraticPracticeInequalities"]["problems"] == list(range(197, 217)),
            "Previous quadratic practice range differs")
    require(manifest["quadraticPracticeRootPositions"]["problems"] == list(range(217, 232)),
            "Previous quadratic practice range differs")
    require(manifest["quadraticPracticeAbsoluteValues"]["problems"] == list(range(232, 238)),
            "Previous quadratic practice range differs")
    output.mkdir(parents=True, exist_ok=False)
    stage_archive(artifact_bytes(token, artifact), output)
    index_hash = sha256((output / "index.html").read_bytes())
    manifest.update(sourceSHA=CANDIDATE, source_sha=CANDIDATE, workflowSHA=publisher)
    manifest["quadraticPracticeChapterReview"] = {
        "work": "W-MATH-PRACTICE-QUADRATIC", "proposal": "P-010", "proposalSha256": PROPOSAL_HASH,
        "problems": [f"A{n}" for n in range(13, 20)] + [f"B{n}" for n in range(20, 26)], "subproblems": 21,
        "sourceSHA": CANDIDATE, "previousSourceSHA": PREVIOUS, "runId": RUN_ID,
        "artifactId": ARTIFACT_ID, "artifactSHA256": ARTIFACT_DIGEST, "indexSHA256": index_hash,
    }
    (output / "release.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(manifest["quadraticPracticeChapterReview"]))


if __name__ == "__main__":
    main(Path(sys.argv[1]))
