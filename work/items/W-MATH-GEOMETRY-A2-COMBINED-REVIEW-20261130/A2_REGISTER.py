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


def bind_design(rt, plan, args):
    from capabilities import run_capability
    from team_transport import bind_target

    work = plan["work_id"]
    integration = plan["releaseIntegration"]
    binding = integration["designBinding"]
    assert rt.store.head == binding["ledger"]["head"]
    initial = rt.state(work)
    node = "C05_DESIGN@A2-A3"
    task = rt.next(work)["task"]
    assert task["node"]["id"] == node and task["source_sha"] == plan["source_sha"]
    approval = binding["approval"]
    rt.user(work, "continue", approval["answer"], plan["proposal"]["hash"], approval["reference"],
            release_unit="acute-trig-9-13", event_id="A2-SCREEN9-C05-BIND-20261130")

    root = rt.root
    folder = "math-geometry-guide-work/work/items/W-MATH-GEOMETRY-20261129-geometry-measurement"
    native = []
    fixed = {}
    for name, checksum in binding["records"].items():
        relative = f"{folder}/{name}"
        data = (args.design / name).read_bytes()
        assert sha(data) == checksum
        write_identical(root / relative, data)
        fixed[name] = relative
        native.append(rt.evidence(work, "file", {"path": relative, "sha256": checksum},
            source_ref=f"https://github.com/rrikunagasige-dot/kyotsu-step-web/blob/{binding['designCommit']}/{relative}",
            verification_level="local_execution"))

    review = integration["review"]
    proof = "a2-screen9-review/build-proof.json"
    url = f"https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/{review['run']}/artifacts/{review['artifact']}"
    native.append(rt.evidence(work, "file", {"path": proof, "sha256": sha((root / proof).read_bytes())},
                              source_ref=url, verification_level="local_execution"))
    with zipfile.ZipFile(args.evidence) as package:
        reading = package.read("screen9-reading.json")
    assert sha(reading) == review["readingSha256"]
    reading_path = "a2-screen9-review/screen9-reading.json"
    write_identical(root / reading_path, reading)
    native.append(rt.evidence(work, "file", {"path": reading_path, "sha256": sha(reading)},
                              source_ref=url, verification_level="local_execution"))
    packet = read(root / fixed["P004_REVIEW_PACKET.json"])
    ir = packet["ir"]
    index = read(root / plan["blocks"][0]["sources"][0])
    assert {n["id"] for n in ir["nodes"]} == {n["id"] for n in index["nodes"]}
    assert len(ir["nodes"]) == 13 and len(packet["tables"]) == 7
    assert packet["references"]["irHash"] == binding["irHash"]

    inputs = {
        "teaching.plan": packet["teaching"], "step.plan": packet["teaching"],
        "blank.plan": {"nodes": ir["nodes"]}, "prose.compose": ir, "text.verify": ir,
        "figure.verify": {"figures": packet["figures"]}, "ir.verify": ir,
        "source.audit": {"coverage": index["coverage"], "sourceBlocks": index["blocks"], "candidate": ir},
        "novice.audit": {"ir": ir},
    }
    assert list(inputs) == task["node"]["capability_requests"]
    receipts = {}
    for capability, payload in inputs.items():
        ref = run_capability(rt, work, task["node"], capability, payload)
        receipt = rt.store.get(ref)
        assert receipt["status"] == ("NEEDS_AI_REVIEW" if capability == "source.audit" else "PASS"), capability
        receipts[capability] = ref
    output = rt.store.get(rt.store.get(receipts["ir.verify"])["output"])
    assert output["irHash"] == binding["irHash"]
    hashes = {"packet": binding["records"]["P004_REVIEW_PACKET.json"],
              "candidateProof": sha((root / proof).read_bytes())}
    hashes["reading"] = sha(reading)
    targets = {}
    for facet, names in (("design", ("ir.verify", "source.audit")), ("render", ("figure.verify", "novice.audit"))):
        key = binding["facetKeys"][facet]
        checksum = binding["irHash"] if key == "ir" else binding["records"]["P003_DISPLAY_SPEC.md"]
        targets[facet] = bind_target(rt, work, node, facet, [receipts[name] for name in names], native,
                                     {**hashes, key: checksum})
    assert rt.state(work)["results"] == initial["results"]
    return {"work": work, "candidate": plan["source_sha"], "priorHead": binding["ledger"]["head"],
            "head": rt.store.head, "inputHash": task["input_hash"], "targets": targets,
            "nativeEvidence": native, "capabilityReceipts": receipts, "next": rt.next(work)}


def main():
    cli = argparse.ArgumentParser()
    for name in ("root", "store", "plan", "previous", "registered", "accepted", "display", "out", "delta"):
        cli.add_argument("--" + name, type=Path, required=True)
    cli.add_argument("--verify-only", action="store_true")
    cli.add_argument("--evidence", type=Path)
    cli.add_argument("--history-only", action="store_true")
    cli.add_argument("--newer", type=Path, required=True)
    cli.add_argument("--screen9", type=Path, required=True)
    cli.add_argument("--design", type=Path, required=True)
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
    output = bind_design(rt, plan, args)
    args.out.write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for group in ("events", "artifacts"):
        for file in (args.store / group).glob("*.json"):
            rel = file.relative_to(args.store)
            if rel not in old_files:
                write_identical(args.delta / rel, file.read_bytes())


if __name__ == "__main__":
    main()
