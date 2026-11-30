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


def collect_design(rt, plan, args, target_bundle):
    from production import ai_request
    from runtime import Runtime
    from store import digest
    from team_transport import capture_harness, reconcile_task, record_output, register_task

    binding = plan["releaseIntegration"]["designBinding"]
    submission = binding["submission"]
    bound = submission["ledger"]
    node = "C05_DESIGN@A2-A3"
    work = plan["work_id"]
    packet_hash = binding["records"]["P004_REVIEW_PACKET.json"]
    folder = "math-geometry-guide-work/work/items/W-MATH-GEOMETRY-20261129-geometry-measurement"
    path = args.design / "P004_REVIEW_PACKET.json"
    for name, checksum in binding["records"].items():
        data = (args.design / name).read_bytes()
        assert sha(data) == checksum
        write_identical(rt.root / folder / name, data)
    design = read(path)
    assert rt.store.head == target_bundle["head"] == bound["head"]
    assert target_bundle["candidate"] == plan["source_sha"]
    state = rt.state(work)
    task = rt.next(work)["task"]
    assert task["node"]["id"] == node and task["input_hash"] == target_bundle["inputHash"]
    roles = {
        "design": ("A", "teaching", "source-review", "/root/a2_fcc5_design_formal"),
        "render": ("B", "layout", "learner-visible-review", "/root/a2_fcc5_render_formal"),
    }
    review_records = submission["reports"]
    assert set(review_records) == set(roles)
    approval = submission["approval"]
    rt.user(work, "continue", approval["answer"], plan["proposal"]["hash"], approval["reference"],
            release_unit="acute-trig-9-13", event_id="A2-SCREEN12-C05-RESULT-20261130")
    refs = []
    outputs = []
    native = target_bundle["nativeEvidence"]
    for facet, (logical_role, claim, kind, agent) in roles.items():
        report = review_records[facet]
        target_ref = target_bundle["targets"][facet]["targetManifestRef"]
        target = rt.store.get(target_ref)
        task_ref = report["taskRef"]
        assert report["agentRef"] == agent and report["targetManifestRef"] == target_ref
        assert report["inputHash"] == task["input_hash"] and report["packetSha256"] == packet_hash
        assert report["verdict"] in ("PASS", "FAIL", "UNVERIFIED")
        assert report["sourceFirstRaw"] and report["resultRaw"] and report["taskInstruction"]

        captured = capture_harness(rt, work, {
            "agentRef": agent, "taskRef": task_ref, "parentRef": "/root",
            "toolName": "collaboration.spawn_agent", "attestationMethod": "transcribed-tool-result",
            "rawResult": report["assignmentToolResult"],
        })
        harness = {
            "agentRef": agent, "taskRef": task_ref, "parentRef": "/root", "logicalRole": logical_role,
            "attestationMethod": "transcribed-tool-result", "toolResultRef": captured["artifactRef"],
        }
        packet = {
            "baseNodeInputHash": task["input_hash"],
            "sourceRefs": [*task["node"]["source_refs"], *report["sourceFirstRefs"]],
            "sourceSHA": task["source_sha"], "nativeEvidenceRefs": native,
            "authorHistory": [{"claimRef": claim, "facet": facet, "block": "A2-A3", "semanticContributorRefs": ["/root"]}],
            "contextExposure": {"forkMode": "none", "authorRationaleVisibleAtFirstPass": False},
            "taskInstruction": report["taskInstruction"], "targetManifestRef": target_ref,
        }
        packet["packetHash"] = digest(packet)
        assignment = {
            "assignmentId": task_ref, "node": node, "block": "A2-A3", "facet": facet, "claimRefs": [claim],
            "performerRef": agent, "role": "reviewer", "roleEpoch": 1, "inputHash": task["input_hash"],
            "sourceSHA": task["source_sha"], "artifactHashes": target["artifactHashes"],
            "writeMode": "READ_ONLY_BY_INSTRUCTION_NOT_OS_SANDBOX", "allowedPaths": [],
            "dependsOnTasks": [], "budget": {"tokenBudget": None}, "independent": True,
            "targetManifestRef": target_ref,
        }
        registered = register_task(rt, work, assignment, packet, harness)
        registration_ref = registered["registrationRef"]
        first = rt.store.put({
            "assignmentHash": registered["assignmentHash"], "packetHash": packet["packetHash"],
            "text": report["sourceFirstRaw"], "agentRef": agent,
        })
        decision = {
            "assignmentHash": registered["assignmentHash"], "packetHash": packet["packetHash"],
            "performerRef": agent, "kind": "review", "claimRef": claim, "facet": facet, "reviewKind": kind,
            "targetHash": target["artifactHashes"]["packet"], "verdict": report["verdict"],
            "findings": report["findings"], "authorSeparation": True, "sourceFirst": True,
            "firstPass": True, "firstPassArtifactRef": first, "evidenceRefs": native,
            "rationale": report["rationale"],
        }
        original = capture_harness(rt, work, {
            "agentRef": agent, "taskRef": task_ref, "channel": "subagent-message", "rawResult": report["resultRaw"],
            "structuredOutputHash": digest(decision), "attestationMethod": "transcribed-tool-result",
        })["artifactRef"]
        recorded = record_output(rt, work, registration_ref, {**decision, "harnessOutputRef": original})
        completed = capture_harness(rt, work, {
            "agentRef": agent, "taskRef": task_ref, "toolName": "collaboration.list_agents",
            "observedStatus": "COMPLETED", "rawResult": report["completionObservation"],
            "attestationMethod": "transcribed-tool-result",
        })["artifactRef"]
        reconcile_task(rt, work, registration_ref, "COMPLETED", [completed])
        refs.append(registration_ref)
        outputs.append(recorded["outputRef"])

    verdict = "PASS" if all(review_records[x]["verdict"] == "PASS" for x in roles) else "UNVERIFIED"
    claim = rt.claim(work, node, "geometry-p004-design-collector")
    request = ai_request(rt, work, node)
    nodes = design["ir"]["nodes"]
    case_artifact = state["results"]["C03_PATTERN@A2-A3"]["artifact"]
    case_dispositions = rt.store.get(case_artifact)["case_dispositions"]
    result = {
        "verdict": verdict,
        "evidence_refs": native, "capability_receipts": list(target_bundle["capabilityReceipts"].values()),
        "blank_targets": {n["id"]: n["interaction"]["answerInsertion"] for n in nodes},
        "learning_actions": {n["id"]: n["interaction"]["whyHere"] for n in nodes},
        "distractors": {n["id"]: [c["id"] for c in n["interaction"]["choices"] if c.get("misconception")] for n in nodes},
        "prose": {"irHash": design["references"]["irHash"], "packetSha256": packet_hash},
        "figures": [f["id"] for f in design["figures"]],
        "protected_scope": state["plan"]["scope"]["preserve"],
        "case_dispositions": case_dispositions,
        "aiReview": {
            "requestHash": request["requestHash"], "inputHash": task["input_hash"],
            "reviewer": "/root", "evidence": outputs,
        },
        "teamCollection": {"submissionActor": "M", "registrationRefs": refs, "outputRefs": outputs},
    }
    rt.submit(work, node, claim["claim_token"], result)
    after = rt.next(work)
    if verdict == "PASS":
        assert after["status"] == "WAITING" and after["task"]["node"]["id"] == "C06_APPROVAL@A2-A3"
    return {
        "work": work, "node": node, "candidate": plan["source_sha"], "priorHead": bound["head"],
        "head": rt.store.head, "verdict": verdict, "registrationRefs": refs, "outputRefs": outputs, "next": after,
    }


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
    target_bundle = restore_registration(args.bound, final_input, args.store)
    assert len(rt.store.events()) == final_input["events"]
    old_files = {p.relative_to(args.store) for group in ("events", "artifacts")
                 for p in (args.store / group).glob("*.json")}
    output = collect_design(rt, plan, args, target_bundle)
    args.out.write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for group in ("events", "artifacts"):
        for file in (args.store / group).glob("*.json"):
            rel = file.relative_to(args.store)
            if rel not in old_files:
                write_identical(args.delta / rel, file.read_bytes())


if __name__ == "__main__":
    main()
