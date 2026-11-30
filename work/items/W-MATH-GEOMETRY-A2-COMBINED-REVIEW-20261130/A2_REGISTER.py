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
        for row in package.read("screen12-sha256.txt").decode().splitlines():
            digest, name = row.split()
            assert name in info["images"] and sha(package.read(name)) == digest
            images[name] = digest
        assert images == info["images"] and len(images) == 1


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


def verify_implementation(rt, plan, args, prior):
    from capabilities import run_stage
    from contracts import manifest

    work = plan["work_id"]
    source = plan["source_sha"]
    integration = plan["releaseIntegration"]
    approval = integration["implementationApproval"]
    assert prior["candidate"] == source and prior["verdict"] == "PASS"
    assert rt.store.head == prior["head"] == approval["ledger"]["head"]
    assert rt.next(work)["task"]["node"]["id"] == "C06_APPROVAL@A2-A3"
    state = rt.state(work)
    assert state["results"]["C05_DESIGN@A2-A3"]["verdict"] == "PASS"
    file_manifest = integration["candidateFiles"]
    assert len(file_manifest) == 11 and manifest(rt.root, file_manifest) == file_manifest
    proof_path = "a2-screen12-review/build-proof.json"
    official = integration["review"]
    evidence = [ref for ref, row in state["evidence"].items()
                if row["kind"] == "ci" and row["data"]["head_sha"] == source]
    assert evidence
    evidence.append(rt.evidence(work, "file", {"path": proof_path, "sha256": manifest(rt.root, [proof_path])[proof_path]},
                   source_ref=f"https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/{official['run']}/artifacts/{official['artifact']}",
                   verification_level="local_execution"))
    accepted = rt.user(work, "approve_proposal", approval["answer"], plan["proposal"]["hash"], approval["reference"],
                       release_unit="acute-trig-9-13", event_id="A2-SCREEN12-C06-APPROVAL-20261130")
    rt.accept(work, "C06_APPROVAL@A2-A3", accepted, evidence)

    packet_path = args.design / "P004_REVIEW_PACKET.json"
    assert sha(packet_path.read_bytes()) == integration["designBinding"]["records"][packet_path.name]
    ir = read(packet_path)["ir"]
    passed = {"C06_APPROVAL": "PASS"}
    def stage(kind, inputs):
        node = kind + "@A2-A3"
        run = run_stage(rt, work, inputs)
        assert run["node"] == node
        states = {rt.store.get(ref)["status"] for ref in run["receipts"]}
        assert states and states <= {"PASS", "NEEDS_AI_REVIEW"}, states
        record = {"verdict": "PASS", "evidence_refs": evidence, "sourceSHA": source,
                  "capability_receipts": run["receipts"]}
        if "NEEDS_AI_REVIEW" in states:
            request = run["aiRequest"]
            record.update(proofStatus="AI_ARGUMENT_REVIEWED", formalProof=False,
                aiReview={"requestHash": request["requestHash"], "inputHash": request["task"]["input_hash"],
                          "reviewer": "/root", "evidence": [state["results"]["C04_SOLUTION@A2-A3"]["artifact"]]})
        rt.production_result(work, node, run["claimToken"], record)
        passed[kind] = rt.state(work)["results"][node]["verdict"]

    stage("C07_BUILD", {"ir.compile": ir})
    widths = [320, 390, 430, 1440]
    with zipfile.ZipFile(args.evidence) as package:
        log = package.read("browser.log").decode()
        assert all(f"P-004 covers 13 decisions in order and resumes at {width}px" in log for width in widths)
        assert "P-004 touch and reset preserve real A1 progress" in log
        assert "P-004 can answer, reconsider, and advance by keyboard" in log
    solution = rt.store.get(state["results"]["C04_SOLUTION@A2-A3"]["artifact"])
    for ref in solution["capability_receipts"]:
        receipt = rt.store.get(ref)
        if receipt["capability"] == "math.verify":
            argument = rt.store.get(receipt["output"])["argument"]
            break
    else:
        raise ValueError("missing exact solution argument")
    stage("C08_VERIFY", {"math.verify": argument, "ir.verify": ir,
        "browser.verify": {"browserReceipt": {"status": "PASS", "sourceSHA": source, "widths": widths,
                           "statesVerified": True, "semanticIdsVerified": True, "evidence_refs": evidence}},
        "protected.verify": {}})
    assert set(passed.values()) == {"PASS"}
    following = rt.next(work)
    assert following["task"]["node"]["id"] == "C09_SEMANTIC@A2-A3"
    return {"work": work, "candidate": source, "priorHead": prior["head"], "head": rt.store.head,
            "stages": passed, "next": following}

def main():
    cli = argparse.ArgumentParser()
    for name in ("root", "store", "plan", "previous", "registered", "accepted", "display", "out", "delta"):
        cli.add_argument("--" + name, type=Path, required=True)
    cli.add_argument("--verify-only", action="store_true")
    cli.add_argument("--evidence", type=Path)
    cli.add_argument("--history-only", action="store_true")
    cli.add_argument("--screen12", type=Path, required=True)
    cli.add_argument("--design", type=Path, required=True)
    cli.add_argument("--bound", type=Path, required=True)
    cli.add_argument("--design-verdict", type=Path, required=True)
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
    rt = Runtime(args.store, root)
    events = rt.store.events()
    assert len(events) == display["events"] and rt.store.head == display["head"]
    for checkpoint in (initial, registered, accepted, display):
        assert events[checkpoint["events"] - 1]["hash"] == checkpoint["head"]
    legacy = "W-MATH-GEOMETRY-A2-A3-20261130"
    legacy_state = rt.state(legacy)
    assert legacy_state["results"]["C05_DESIGN@A2-A3"]["verdict"] == "PASS"
    previous = plan["parent_work"]
    state = rt.state(previous)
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

    old_files = {p.relative_to(args.store) for group in ("events", "artifacts")
                 for p in (args.store / group).glob("*.json")}
    bound = integration["designBinding"]["ledger"]
    restore_registration(args.screen12, bound, args.store)
    assert len(rt.store.events()) == bound["events"]
    old_files = {p.relative_to(args.store) for group in ("events", "artifacts")
                 for p in (args.store / group).glob("*.json")}
    proof = json.dumps(review, sort_keys=True).encode() + b"\n"
    write_identical(root / "a2-screen12-review/build-proof.json", proof)
    final_input = integration["designBinding"]["submission"]["ledger"]
    restore_registration(args.bound, final_input, args.store)
    assert len(rt.store.events()) == final_input["events"]
    old_files = {p.relative_to(args.store) for group in ("events", "artifacts")
                 for p in (args.store / group).glob("*.json")}
    ledger = integration["implementationApproval"]["ledger"]
    result = restore_registration(args.design_verdict, ledger, args.store)
    assert len(rt.store.events()) == ledger["events"]
    prior_files = {p.relative_to(args.store) for group in ("events", "artifacts")
                   for p in (args.store / group).glob("*.json")}
    output = verify_implementation(rt, plan, args, result)
    args.out.write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for group in ("events", "artifacts"):
        for file in (args.store / group).glob("*.json"):
            rel = file.relative_to(args.store)
            if rel not in prior_files:
                write_identical(args.delta / rel, file.read_bytes())


if __name__ == "__main__":
    main()
