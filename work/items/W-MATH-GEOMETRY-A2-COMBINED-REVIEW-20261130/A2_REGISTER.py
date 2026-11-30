"""Register the exact geometry display correction and reconcile its source review."""
import argparse
import hashlib
import io
import json
import math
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

        images = {}
        reading = package.read("screen9-reading.json")
        assert sha(reading) == info["readingSha256"]
        labels = json.loads(reading)
        assert "30°を基準にすると、対辺は横の辺で長さ1、底辺は縦の辺で長さ√3" in labels["30"]
        assert "60°を基準にすると、対辺は縦の辺で長さ√3、底辺は横の辺で長さ1" in labels["60"]
        for row in package.read("screen9-12-sha256.txt").decode().splitlines():
            digest, name = row.split()
            if name == "screen9-reading.json":
                assert digest == sha(reading)
            else:
                assert name in info["images"] and sha(package.read(name)) == digest
                images[name] = digest
        assert images == info["images"] and len(images) == 3


def restore_registration(path, info, store):
    assert sha(path.read_bytes()) == info["archiveSha256"]
    name = "a2-combined-ledger-delta"
    with zipfile.ZipFile(path) as package:
        archive = package.read(name + ".tar.gz")
        assert sha(archive) == package.read(name + ".sha256").decode().split()[0]
    with tarfile.open(fileobj=io.BytesIO(archive), mode="r:gz") as file:
        report = json.load(file.extractfile("./registration.json"))
        assert report["head"] == info["head"]
        for member in file:
            parts = PurePosixPath(member.name).parts
            if member.isfile() and len(parts) == 2 and parts[0] in {"events", "artifacts"}:
                assert re.fullmatch(r"[A-Za-z0-9_-]+\.json", parts[1]), member.name
                write_identical(store.joinpath(*parts), file.extractfile(member).read())
    return report


def verify_measurement():
    def ratio(fn, deg):
        return fn(math.radians(deg))

    assert [round(ratio(fn, deg), 4) for fn, deg in
            ((math.cos, 20), (math.sin, 63), (math.tan, 50))] == [.9397, .8910, 1.1918]
    for fn, target, degree in ((math.sin, .39, 23), (math.cos, .53, 58),
                               (math.tan, .14, 8), (math.tan, .20, 11)):
        angles = range(degree - 1, degree + 2)
        assert min(angles, key=lambda deg: abs(target - round(ratio(fn, deg), 4))) == degree
    assert round(100 * ratio(math.cos, 10)) == 98
    assert round(15 / ratio(math.tan, 14), 1) == 60.2
    assert math.isclose(1 / ratio(math.tan, 14), ratio(math.tan, 76))
    assert math.isclose(math.sqrt(3) ** 2 + 1, 4) and math.isclose(math.sqrt(2) ** 2, 2)






def finish_release(rt, plan, args, g2):
    from capabilities import run_stage
    from store import digest

    work = plan["work_id"]
    unit = "acute-trig-9-13"
    integration = plan["releaseIntegration"]
    review = integration["review"]
    release = integration["publication"]
    source, baseline = review["candidate"], review["parent"]
    route, = (item["review_route"] for item in plan["release_units"] if item["id"] == unit)
    assert g2["work"] == work and g2["candidate"] == source
    assert g2["stages"] == {"C09_SEMANTIC": "PASS", "G2_AUDIT": "PASS"}
    assert rt.store.head == g2["head"] == release["ledger"]["head"]
    state = rt.state(work)
    assert state["candidate_sha"] == source and route == release["route"]
    assert state["results"]["G2_AUDIT@" + unit]["verdict"] == "PASS"
    assert state["results"]["C09_SEMANTIC@A2-A3"]["verdict"] == "PASS"
    assert not state["external"]
    assert rt.next(work)["task"]["node"]["id"] == "G3_HOST@" + unit
    if args.phase == "check":
        return {"work": work, "candidate": source, "base": baseline, "auditHead": rt.store.head,
                "auditRun": release["ledger"]["run"], "distManifestSHA256": review["distSHA256"], "route": route}
    assert args.publisher and re.fullmatch(r"[0-9a-f]{40}", args.publisher) and args.run and args.manifest
    live = read(args.manifest)
    assert live["storageKey"] == release["storage"]
    operation = "A2-DEPLOY-B325-MAIN-20261130"
    run_url = f"https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/{args.run}"
    request = digest({"candidate": source, "baseline": baseline, "route": route,
                      "publisher": args.publisher, "releaseUnit": unit, "dist": review["distSHA256"]})
    metadata = {"work": work, "releaseUnit": unit, "route": route, "sourceSHA": source,
                "previousSourceSHA": baseline, "distManifestSHA256": review["distSHA256"],
                "auditRun": release["ledger"]["run"], "verificationRun": review["run"], "run": args.run}
    if args.phase == "authorize":
        assert live["sourceSHA"] == live["source_sha"] == baseline
        assert live["a1"]["sourceSHA"] == baseline
        assert "geometryA2" not in live
        assert live["countingChapter"]["lessons"] == 19 and live["countingChapter"]["questions"] == 89
        with zipfile.ZipFile(args.evidence) as package:
            manifest = package.read("dist-sha256.txt")
        assert sha(manifest) == review["distSHA256"]
        expected = {}
        for line in manifest.decode().splitlines():
            checksum, name = line.split()
            path = PurePosixPath(name)
            assert not path.is_absolute() and ".." not in path.parts and path.as_posix() not in expected
            expected[path.as_posix()] = checksum
        dist = rt.root / "dist"
        actual = {path.relative_to(dist).as_posix(): sha(path.read_bytes()) for path in dist.rglob("*") if path.is_file()}
        assert len(actual) == review["distFiles"] and actual == expected
        approval = release["approval"]
        user = rt.user(work, "authorize_deploy", approval["answer"], request, approval["reference"],
                       release_unit=unit, event_id="A2-B325-MAIN-LIVE-APPROVAL-20261130")
        rt.external_intent(work, "DEPLOY", request, operation, release_unit=unit)
        assert rt.state(work)["external"][operation]["request_hash"] == request
        live.update(sourceSHA=source, source_sha=source, workflowSHA=args.publisher, geometryA2=metadata)
        (dist / "release.json").write_text(json.dumps(live, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        return {"work": work, "priorHead": g2["head"], "head": rt.store.head, "authorization": user,
                "operation": operation, "candidate": source, "base": baseline, "requestHash": request,
                "run": args.run, "publisher": args.publisher, "route": route}

    assert args.hosted and args.authorization
    archive = args.authorization
    assert sha(archive.read_bytes()) == args.authorization_hash
    with zipfile.ZipFile(archive) as package:
        raw = package.read("a2-combined-ledger-delta.tar.gz")
        assert sha(raw) == package.read("a2-combined-ledger-delta.sha256").decode().split()[0]
        with tarfile.open(fileobj=io.BytesIO(raw), mode="r:gz") as tar:
            authorization = json.load(tar.extractfile("./registration.json"))
    assert authorization["priorHead"] == g2["head"] and authorization["operation"] == operation
    assert authorization["requestHash"] == request and authorization["publisher"] == args.publisher
    assert authorization["run"] == args.run and authorization["candidate"] == source
    restore_registration(archive, {"head": authorization["head"], "archiveSha256": sha(archive.read_bytes())}, args.store)
    state = rt.state(work)
    assert rt.store.head == authorization["head"]
    pending = state["external"][operation]
    assert pending["operation"] == "DEPLOY" and pending["release_unit"] == unit and not pending.get("outcome")
    assert pending["request_hash"] == request
    assert live["sourceSHA"] == live["source_sha"] == source and live["workflowSHA"] == args.publisher
    assert live["geometryA2"] == metadata and live["a1"]["sourceSHA"] == baseline
    hosted = read(args.hosted)
    url = release["site"] + route
    assert hosted["url"] == url and hosted["authWall"] is False and hosted["progressIsolated"] is True
    assert hosted["widths"] == [320, 390, 430, 1440] and hosted["directWidths"] == [320, 1440]
    assert hosted["a2Tests"] == 6 and hosted["existingEntryTests"] >= 1 and hosted["a1Tests"] >= 5
    ref = rt.evidence(work, "app", {"release_unit": unit, "source_sha": source, "manifest_sha": source,
        "url": url, "reachable": True, "auth_wall": False,
        "mobile": {"method": "Chromium viewport and touch emulation", "widths": [320, 390, 430]},
        "desktop": {"method": "Chromium browser", "width": 1440}, "progress_isolated": True,
        "hostedRun": args.run, "hostedManifestHash": sha(args.manifest.read_bytes()),
    }, source_ref=run_url, verification_level="tool_result_transcribed")
    rt.external_outcome(work, operation, "SUCCESS", ref)
    stage = run_stage(rt, work, {"release.verify": {"appEvidence": ref}})
    assert stage["node"] == "G3_HOST@" + unit
    rt.production_result(work, stage["node"], stage["claimToken"], {
        "verdict": "PASS", "sourceSHA": source, "evidence_refs": [ref], "capability_receipts": stage["receipts"],
    })
    next_step = rt.next(work)
    assert next_step["status"] == "WAITING" and next_step["task"]["node"]["id"] == "G3_FINAL@" + unit
    return {"work": work, "priorHead": g2["head"], "authorizationHead": authorization["head"],
            "head": rt.store.head, "sourceSHA": source, "url": url, "appEvidence": ref,
            "releaseUnit": unit, "hostedRun": args.run, "next": next_step}

def main():
    cli = argparse.ArgumentParser()
    for name in ("root", "store", "plan", "previous", "registered", "accepted", "display", "out", "delta"):
        cli.add_argument("--" + name, type=Path, required=True)
    cli.add_argument("--verify-only", action="store_true")
    cli.add_argument("--evidence", type=Path)
    cli.add_argument("--history-only", action="store_true")
    cli.add_argument("--phase", required=True, choices=("check", "authorize", "verify"))
    for name in ("manifest", "authorization", "hosted"):
        cli.add_argument("--" + name, type=Path)
    cli.add_argument("--authorization-hash")
    cli.add_argument("--publisher")
    cli.add_argument("--run", type=int)
    cli.add_argument("--newer", type=Path, required=True)
    cli.add_argument("--screen9", type=Path, required=True)
    cli.add_argument("--design", type=Path, required=True)
    cli.add_argument("--bound", type=Path, required=True)
    for name in ("implemented", "g2"):
        cli.add_argument("--" + name, type=Path, required=True)
    args = cli.parse_args()
    root = args.root.resolve()
    sys.path[:0] = [str(root / "workflow"), str(root)]
    from contracts import manifest
    from runtime import Runtime

    plan = read(args.plan)
    integration = plan["releaseIntegration"]
    initial, registered, accepted = (integration[key] for key in ("parentLedger", "registered", "accepted"))
    display = integration["throughDisplay"]
    restore(args.previous, initial, args.store)
    restore_registration(args.registered, registered, args.store)
    restore_registration(args.accepted, accepted, args.store)
    restore_registration(args.display, display, args.store)
    checkpoints = integration["historyAfterDisplay"]
    for checkpoint in checkpoints:
        restore_registration(args.newer / f"{checkpoint['artifact']}.zip", checkpoint, args.store)
    last = checkpoints[-1]
    rt = Runtime(args.store, root)
    events = rt.store.events()
    assert len(events) == last["events"] and rt.store.head == last["head"]
    for checkpoint in (initial, registered, accepted, display, *checkpoints):
        assert events[checkpoint["events"] - 1]["hash"] == checkpoint["head"]
    legacy = "W-MATH-GEOMETRY-A2-A3-20261130"
    legacy_state = rt.state(legacy)
    assert legacy_state["results"]["C05_DESIGN@A2-A3"]["verdict"] == "PASS"
    previous = plan["parent_work"]
    state = rt.state(previous)
    assert state["results"]["C09_SEMANTIC@A2-A3"]["verdict"] == "FAIL"
    verify_measurement()
    for stage in ("C01_SOURCE", "C02_CONCEPT", "C03_PATTERN", "C04_SOLUTION"):
        assert state["results"][stage + "@A2-A3"]["verdict"] == "PASS"
    opening = next(e for e in events if e["work"] == previous and e["kind"] == "opened")
    snapshot = rt.store.get(opening["payload"]["original_snapshot"])["files_hex"]
    for rel, digest in plan["source_manifest"].items():
        data = bytes.fromhex(snapshot[rel])
        assert sha(data) == digest, rel
        if not (args.verify_only or args.history_only):
            write_identical(root / rel, data)
    assert manifest(root, integration["candidateFiles"]) == integration["candidateFiles"]
    protected = {path: digest for path, digest in plan["protected_manifest"].items()
                 if path not in plan["source_manifest"]}
    assert manifest(root, protected) == protected
    if args.history_only:
        print(rt.store.head, len(events), "Frozen source and protected files verified.")
        return
    review = integration["review"]
    assert args.evidence
    capture(args.evidence, review)
    if args.verify_only:
        print(rt.store.head, len(events), review["shared"], review["browser"])
        return

    assert manifest(root, plan["source_manifest"]) == plan["source_manifest"]
    assert manifest(root, plan["protected_manifest"]) == plan["protected_manifest"]

    bound = integration["designBinding"]["ledger"]
    restore_registration(args.screen9, bound, args.store)
    assert len(rt.store.events()) == bound["events"] and rt.store.head == bound["head"]
    old_files = {p.relative_to(args.store) for group in ("events", "artifacts")
                 for p in (args.store / group).glob("*.json")}
    proof = json.dumps(review, sort_keys=True).encode() + b"\n"
    write_identical(root / "a2-screen9-review/build-proof.json", proof)
    prior = integration["designBinding"]["submission"]["ledger"]
    targets = restore_registration(args.bound, prior, args.store)
    assert len(rt.store.events()) == prior["events"]
    with zipfile.ZipFile(args.evidence) as package:
        reading = package.read("screen9-reading.json")
    assert sha(reading) == review["readingSha256"]
    write_identical(root / "a2-screen9-review/screen9-reading.json", reading)
    before = rt.store.head
    old_files = {p.relative_to(args.store) for group in ("events", "artifacts")
                 for p in (args.store / group).glob("*.json")}
    ledger = integration["readinessAudit"]["ledger"]
    previous = restore_registration(args.implemented, ledger, args.store)
    assert len(rt.store.events()) == ledger["events"]
    folder = "math-geometry-guide-work/work/items/W-MATH-GEOMETRY-20261129-geometry-measurement"
    for name, expected in integration["designBinding"]["records"].items():
        data = (args.design / name).read_bytes()
        assert sha(data) == expected
        write_identical(root / folder / name, data)
    old_files = {p.relative_to(args.store) for group in ("events", "artifacts")
                 for p in (args.store / group).glob("*.json")}
    audited = integration["publication"]["ledger"]
    proof_report = restore_registration(args.g2, audited, args.store)
    assert len(rt.store.events()) == audited["events"]
    with zipfile.ZipFile(args.evidence) as package:
        for name, digest in review["images"].items():
            image = package.read(name)
            assert sha(image) == digest
            write_identical(root / "a2-screen9-review" / name, image)
    old_files = {p.relative_to(args.store) for group in ("events", "artifacts")
                 for p in (args.store / group).glob("*.json")}
    output = finish_release(rt, plan, args, proof_report)
    args.out.write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for group in ("events", "artifacts"):
        for file in (args.store / group).glob("*.json"):
            rel = file.relative_to(args.store)
            if rel not in old_files:
                write_identical(args.delta / rel, file.read_bytes())


if __name__ == "__main__":
    main()
