"""Register the exact, combined geometry review candidate on a related Work."""
import argparse
import hashlib
import io
import json
from pathlib import Path, PurePosixPath
import re
import sys
import tarfile
import zipfile


def sha(data):
    return hashlib.sha256(data).hexdigest()


def read(path):
    return json.loads(path.read_bytes())


def write_identical(path, data):
    if path.is_file():
        assert path.read_bytes() == data, path
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)


def restore(path, info, store):
    assert sha(path.read_bytes()) == info["sha256"]
    with zipfile.ZipFile(path) as package:
        archive = package.read("math-geometry-p004-review.tar.gz")
        assert sha(archive) == package.read("math-geometry-p004-review.sha256").decode().split()[0]
    with tarfile.open(fileobj=io.BytesIO(archive), mode="r:gz") as file:
        report = json.load(file.extractfile("p004-review.json"))
        assert report["verdict"] == "PASS" and report["head"] == info["head"]
        for member in file:
            parts = PurePosixPath(member.name).parts
            if member.isfile() and len(parts) == 3 and parts[0] == "store" and parts[1] in {"events", "artifacts"}:
                assert re.fullmatch(r"[A-Za-z0-9_-]+\.json", parts[2]), member.name
                write_identical(store.joinpath(*parts[1:]), file.extractfile(member).read())


def capture(path, info):
    assert sha(path.read_bytes()) == info["zipSha256"]
    with zipfile.ZipFile(path) as package:
        assert package.read("source-sha.txt").decode().strip() == info["candidate"]
        assert package.read("baseline-sha.txt").decode().strip() == info["parent"]
        shared = re.sub(chr(27) + r"\[[0-9;]*m", "", package.read("shared-vitest.log").decode())
        browser = package.read("browser.log").decode()
        assert re.findall(r"\b(\d+) passed\b", shared)[-1] == str(info["shared"])
        assert re.findall(r"\b(\d+) passed\b", browser)[-1] == str(info["browser"])
        assert re.findall(r"\b(\d+) skipped\b", browser)[-1] == str(info["skippedBrowser"])
        manifest = package.read("dist-sha256.txt")
        assert len(manifest.splitlines()) == info["distFiles"] and sha(manifest) == info["distSHA256"]


def main():
    cli = argparse.ArgumentParser()
    for name in ("root", "store", "plan", "previous", "evidence", "out", "delta"):
        cli.add_argument("--" + name, type=Path, required=True)
    cli.add_argument("--verify-only", action="store_true")
    args = cli.parse_args()
    root = args.root.resolve()
    sys.path[:0] = [str(root / "workflow"), str(root)]
    from contracts import manifest
    from runtime import Runtime

    plan = read(args.plan)
    integration = plan["releaseIntegration"]
    history, review = integration["parentLedger"], integration["review"]
    restore(args.previous, history, args.store)
    capture(args.evidence, review)
    rt = Runtime(args.store, root)
    assert rt.store.head == history["head"] and len(rt.store.events()) == history["events"]
    old = plan["parent_work"]
    state = rt.state(old)
    assert state["results"]["C05_DESIGN@A2-A3"]["verdict"] == "PASS"
    if args.verify_only:
        print(rt.store.head, len(rt.store.events()), review["shared"], review["browser"])
        return

    opening = next(e for e in rt.store.events() if e["work"] == old and e["kind"] == "opened")
    snapshot = rt.store.get(opening["payload"]["original_snapshot"])["files_hex"]
    for rel, digest in plan["source_manifest"].items():
        data = bytes.fromhex(snapshot[rel])
        assert sha(data) == digest, rel
        write_identical(root / rel, data)
    assert manifest(root, plan["source_manifest"]) == plan["source_manifest"]
    assert manifest(root, plan["protected_manifest"]) == plan["protected_manifest"]
    assert manifest(root, integration["candidateFiles"]) == integration["candidateFiles"]

    prior = {p.relative_to(args.store) for group in ("events", "artifacts")
             for p in (args.store / group).glob("*.json")}
    work = plan["work_id"]
    rt.open(plan)
    approval = integration["registrationApproval"]
    rt.user(work, "continue", approval["answer"], plan["proposal"]["hash"], approval["reference"],
            release_unit="acute-trig-9-13", event_id="A2-COMBINED-REGISTER-20261130")
    run_url = f"https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/{review['run']}"
    ci = rt.evidence(work, "ci", {"id": review["run"], "status": "completed", "conclusion": "success",
        "head_sha": plan["source_sha"], "html_url": run_url}, source_ref=run_url)
    proof_path = "a2-candidate-review/build-proof.json"
    proof = json.dumps(review, sort_keys=True).encode() + b"\n"
    write_identical(root / proof_path, proof)
    ref = rt.evidence(work, "file", {"path": proof_path, "sha256": sha(proof)},
        source_ref=f"{run_url}/artifacts/{review['artifact']}", verification_level="local_execution")
    assert not rt.state(work)["external"]
    output = {"work": work, "candidate": plan["source_sha"], "priorHead": history["head"],
        "head": rt.store.head, "ci": ci, "proof": ref, "priorDesign": "PASS", "next": rt.next(work)}
    args.out.write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for group in ("events", "artifacts"):
        for path in (args.store / group).glob("*.json"):
            relative = path.relative_to(args.store)
            if relative not in prior:
                write_identical(args.delta / relative, path.read_bytes())


if __name__ == "__main__":
    main()
