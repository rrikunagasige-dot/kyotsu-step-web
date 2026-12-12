"""Stage the verified quadratic-practice R-002 artifact for the existing Pages site."""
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
PREVIOUS = "77c39437d624f43ad47d7647014ec641033fee73"
EXPECTED_MAIN = "1fb3b03c9a67956af44dd2e5c1c5a9ee5ef21d6d"
PREVIOUS_PUBLISHER = "1fb3b03c9a67956af44dd2e5c1c5a9ee5ef21d6d"
PREVIOUS_RELEASE_HASH = "9f6c130d502667725f8ab734fc6a92db688b0e7317df0dcd116ab165df6e9fde"
CANDIDATE = "e41125253b9420e8735bacb7859d421fed503b5f"
CANDIDATE_TREE = "a6800a345e4060823e65d0df8c3e2028bb82cf1a"
CI_HEAD = CANDIDATE
BRANCH = "work/math-practice-quadratic-r002"
RUN_ID = 48981373538
WORKFLOW_ID = 451135295
ARTIFACT_ID = 16619786896
ARTIFACT_DIGEST = "sha256:6201f732a878d1b5a07ef96a432a139ac3a95159ddaed97f546df3ed0835a71c"
STORAGE_KEY = "kyotsu-step-gate3-math-20261023"
PROPOSAL_HASH = "132f8ebfc65c490b10c2ee69b864bbda66b145e4f2ac152368fa2e6e4cb63cc9"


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
        "id": RUN_ID, "workflow_id": WORKFLOW_ID, "head_sha": CI_HEAD,
        "head_branch": BRANCH, "event": "push", "run_attempt": 1,
        "status": "completed", "conclusion": "success",
    }
    require(all(run.get(key) == value for key, value in expected_run.items())
            and run["head_repository"]["id"] == REPOSITORY_ID, "Candidate CI provenance differs")
    candidate = json.loads(request(f"{REPOSITORY_API}/git/commits/{CANDIDATE}", 512_000, token))
    require(candidate["tree"]["sha"] == CANDIDATE_TREE, "Verified candidate tree differs")
    for _ in range(8):
        parents = [parent["sha"] for parent in candidate["parents"]]
        if parents == [PREVIOUS]:
            break
        require(len(parents) == 1, "Unexpected candidate history")
        candidate = json.loads(request(f"{REPOSITORY_API}/git/commits/{parents[0]}", 512_000, token))
    else:
        raise ValueError("Candidate is not descended from the current published source")
    artifact = json.loads(request(f"{API}/artifacts/{ARTIFACT_ID}", 512_000, token))
    require(artifact["id"] == ARTIFACT_ID and artifact["name"] == "quadratic-practice-r002-release-payload"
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
    manifest["quadraticPracticeRevision"] = {
        "work": "W-MATH-PRACTICE-QUADRATIC", "proposal": "R-002", "proposalSha256": PROPOSAL_HASH,
        "supplementSha256": [
            "b75348dca54e269c3e4b37270e73bccb4748bc6c14a8113aa227b35ae9c1cc0c",
            "0edc1e3454d3d27dc131c000b872b9ec2150ef0954203290746c478cab8e69cf",
            "661df1f670ff43a13c82d20c4509d303f203b9ee8688cbdaaa894eb26745aac6",
        ],
        "originalProblems": [121, 237], "legacyItems": {"121": 118, "122": 119, "123": 120},
        "chapterReviewA": [13, 19], "chapterReviewB": [20, 25], "questionCount": 130,
        "subproblems": 324, "sourceTree": CANDIDATE_TREE, "sourceSHA": CANDIDATE,
        "previousSourceSHA": PREVIOUS, "runId": RUN_ID, "artifactId": ARTIFACT_ID,
        "artifactSHA256": ARTIFACT_DIGEST, "indexSHA256": index_hash,
    }
    (output / "release.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(manifest["quadraticPracticeRevision"]))


if __name__ == "__main__":
    main(Path(sys.argv[1]))
