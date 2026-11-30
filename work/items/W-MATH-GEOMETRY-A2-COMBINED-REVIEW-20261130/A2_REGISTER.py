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






def record_post_build_review(rt, work, node, source, claim, role, proof, target_ref, target_hash, report):
    from store import digest
    from team_transport import capture_harness, record_output, reconcile_task, register_task

    task = rt.task(work, node)
    target = rt.store.get(target_ref)
    actor = report["agent"]
    task_ref = report["taskRef"]
    assert report["verdict"] in {"PASS", "FAIL"} and report["candidate"] == source
    assert target["sourceSHA"] == source and target["inputHash"] == task["input_hash"]
    assert target_hash in target["artifactHashes"].values()
    seen = capture_harness(rt, work, {"agentRef": actor, "taskRef": task_ref, "parentRef": "/root",
        "toolName": "collaboration.followup_task", "attestationMethod": "transcribed-tool-result",
        "rawResult": {"target": actor, "recordType": "collector-observed-followup"}})["artifactRef"]
    packet = {"baseNodeInputHash": task["input_hash"], "sourceSHA": source,
              "sourceRefs": [*task["node"]["source_refs"], *report["sources"]], "nativeEvidenceRefs": proof,
              "authorHistory": [{"claimRef": claim, "facet": "render", "block": task["node"]["block"],
                                 "semanticContributorRefs": ["/root"]}],
              "contextExposure": {"forkMode": "none", "authorRationaleVisibleAtFirstPass": False},
              "taskInstruction": report["instruction"], "targetManifestRef": target_ref}
    packet["packetHash"] = digest(packet)
    assignment = {"assignmentId": task_ref, "node": node, "block": task["node"]["block"],
                  "facet": "render", "claimRefs": [claim], "performerRef": actor, "role": "reviewer",
                  "roleEpoch": 1, "inputHash": task["input_hash"], "sourceSHA": source,
                  "artifactHashes": target["artifactHashes"], "writeMode": "READ_ONLY_BY_INSTRUCTION_NOT_OS_SANDBOX",
                  "allowedPaths": [], "dependsOnTasks": [], "budget": {"tokenBudget": None},
                  "independent": True, "targetManifestRef": target_ref}
    reg = register_task(rt, work, assignment, packet, {"agentRef": actor, "taskRef": task_ref,
        "parentRef": "/root", "attestationMethod": "transcribed-tool-result", "logicalRole": role, "toolResultRef": seen})
    first_ref = rt.store.put({"assignmentHash": reg["assignmentHash"], "packetHash": packet["packetHash"],
                             "agentRef": actor, "recordType": "collector-summary", "text": report["firstPass"]})
    findings = []
    if report["verdict"] == "FAIL":
        findings.append({"findingId": "A2-B325-AUDIT-FINDING",
                         "claimRef": claim, "facet": "render", "reason": report["summary"],
                         "evidenceRefs": proof, "resolution": "OPEN"})
    decision = {"assignmentHash": reg["assignmentHash"], "packetHash": packet["packetHash"],
                "performerRef": actor, "kind": "review", "claimRef": claim, "facet": "render",
                "reviewKind": "learner-visible-review", "targetHash": target_hash, "verdict": report["verdict"],
                "findings": findings, "authorSeparation": True, "sourceFirst": True, "firstPass": True,
                "firstPassArtifactRef": first_ref, "evidenceRefs": proof,
                "rationale": report["summary"] + " " + report["limits"]}
    transcript = capture_harness(rt, work, {"agentRef": actor, "taskRef": task_ref, "channel": "subagent-message",
        "rawResult": {"recordType": "collector-summary", "text": report["summary"], "limits": report["limits"]},
        "structuredOutputHash": digest(decision), "attestationMethod": "transcribed-tool-result"})["artifactRef"]
    saved = record_output(rt, work, reg["registrationRef"], {**decision, "harnessOutputRef": transcript})
    done = capture_harness(rt, work, {"agentRef": actor, "taskRef": task_ref, "toolName": "collaboration.list_agents",
        "observedStatus": "COMPLETED", "rawResult": {"agent_name": actor, "agent_status": "completed"},
        "attestationMethod": "transcribed-tool-result"})["artifactRef"]
    reconcile_task(rt, work, reg["registrationRef"], "COMPLETED", [done])
    return reg["registrationRef"], saved["outputRef"]




def register_screen9_capture(rt, plan, candidate_zip):
    work = plan["work_id"]
    source = plan["source_sha"]
    review = plan["releaseIntegration"]["review"]
    state = rt.state(work)
    ci_ref = next(ref for ref, row in state["evidence"].items() if row["kind"] == "ci" and
                  row["data"]["head_sha"] == source and row["data"]["id"] == review["run"])
    paths = {}
    with zipfile.ZipFile(candidate_zip) as evidence:
        for name, checksum in review["images"].items():
            image = evidence.read(name)
            assert sha(image) == checksum
            assert image.startswith(b"\x89PNG\r\n\x1a\n") and int.from_bytes(image[16:20], "big") == 390
            path = "a2-screen9-review/" + name
            write_identical(rt.root / path, image)
            paths[path] = checksum
    url = f"https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/{review['run']}/artifacts/{review['artifact']}"
    capture_ref = rt.evidence(work, "capture", {
        "ci_ref": ci_ref, "source_sha": source, "artifact_sha256": review["zipSha256"], "files": paths,
    }, source_ref=url)
    return [ci_ref, capture_ref, *[rt.evidence(work, "screenshot", {
        "capture_ref": capture_ref, "source_sha": source, "path": path, "sha256": checksum, "width": 390,
    }, source_ref=url, verification_level="local_execution") for path, checksum in paths.items()]]


def confirm_readiness(rt, plan, args, previous):
    from capabilities import run_stage
    from team_transport import bind_target

    work = plan["work_id"]
    source = plan["source_sha"]
    integration = plan["releaseIntegration"]
    audit = integration["readinessAudit"]
    state = rt.state(work)
    assert previous["candidate"] == source and rt.store.head == previous["head"] == audit["ledger"]["head"]
    assert state["results"]["C08_VERIFY@A2-A3"]["verdict"] == "PASS"
    assert rt.next(work)["task"]["node"]["id"] == "C09_SEMANTIC@A2-A3"
    public = read(args.public)
    comparison = read(args.comparison)
    base = integration["review"]["parent"]
    assert public["sourceSHA"] == public["a1"]["sourceSHA"] == base
    assert public["storageKey"] == audit["storageKey"]
    assert public["countingChapter"]["lessons"] == 19 and public["countingChapter"]["questions"] == 89
    assert comparison["merge_base_commit"]["sha"] == base and comparison["behind_by"] == 0
    expected = set(integration["candidateFiles"]) | {".github/workflows/math-geometry-a2-on-6c89-review.yml"}
    assert {item["filename"] for item in comparison["files"]} == expected
    assert len(expected) == 12

    approval = audit["approval"]
    rt.user(work, "continue", approval["answer"], plan["proposal"]["hash"], approval["reference"],
            release_unit="acute-trig-9-13", event_id="A2-SCREEN9-C09-G2-20261130")
    proofs = register_screen9_capture(rt, plan, args.evidence)
    info = integration["review"]
    image_hashes = info["images"]
    image_hash = image_hashes["screen9-30.png"]
    public_reference = "https://rrikunagasige-dot.github.io/kyotsu-step-web/release.json"
    proofs.append(rt.evidence(work, "check", {"status": "PASS", "source_sha": source, "checks": {
        "verifiedLiveBase": base, "commonAncestor": comparison["merge_base_commit"]["sha"],
        "changedPaths": sorted(expected), "storageKey": public["storageKey"],
        "existingCountingLessons": 19, "existingCountingDecisions": 89,
    }}, source_ref=public_reference, verification_level="local_execution"))
    index_path, = plan["blocks"][0]["sources"]
    index = read(rt.root / index_path)
    packet = read(args.design / "P004_REVIEW_PACKET.json")
    ir = packet["ir"]
    assert len(ir["nodes"]) == 13 and packet["references"]["irHash"] == integration["designBinding"]["irHash"]
    cases = rt.store.get(state["results"]["C03_PATTERN@A2-A3"]["artifact"])

    def audited(node, inputs, claim, key, role, details):
        result = run_stage(rt, work, inputs)
        assert result["node"] == node
        assert all(rt.store.get(ref)["status"] in ("PASS", "NEEDS_AI_REVIEW") for ref in result["receipts"])
        target = bind_target(rt, work, node, "render", result["receipts"], proofs, image_hashes)["targetManifestRef"]
        report = audit["reports"][key]
        registration, outcome = record_post_build_review(rt, work, node, source, claim, role, proofs, target, image_hash, report)
        request = result["aiRequest"]
        rt.submit(work, node, result["claimToken"], {
            **details, "verdict": report["verdict"], "evidence_refs": proofs,
            "capability_receipts": result["receipts"],
            "teamCollection": {"submissionActor": "M", "registrationRefs": [registration], "outputRefs": [outcome]},
            "aiReview": {"requestHash": request["requestHash"], "inputHash": request["task"]["input_hash"],
                         "reviewer": "/root", "evidence": [outcome]},
        })
        assert rt.state(work)["results"][node]["verdict"] == report["verdict"]
        return target

    c09 = audited("C09_SEMANTIC@A2-A3", {
        "source.audit": {"coverage": index["coverage"], "sourceBlocks": index["blocks"], "candidate": ir},
        "novice.audit": {"ir": ir}}, "implemented-visible", "semantics", "A", {
        "reasoning_review": integration["designBinding"]["submission"]["reports"]["design"]["rationale"],
        "prose_figure_review": audit["reports"]["semantics"]["summary"],
        "choice_review": "The 13 question decisions, feedback, correct values, explanation order and resume were checked.",
        "case_dispositions": cases["case_dispositions"], "unknowns": [],
    })
    semantic_verdict = rt.state(work)["results"]["C09_SEMANTIC@A2-A3"]["verdict"]
    if semantic_verdict != "PASS":
        following = rt.next(work)
        assert following["status"] == "FAILED" and following["node"] == "C09_SEMANTIC@A2-A3"
        assert "G2_AUDIT@acute-trig-9-13" not in rt.state(work)["results"]
        assert not rt.state(work)["external"]
        return {"work": work, "candidate": source, "priorHead": previous["head"], "head": rt.store.head,
                "stages": {"C09_SEMANTIC": semantic_verdict, "G2_AUDIT": "PENDING_C09"},
                "semanticTarget": c09, "next": following}
    rows = [
        {"artifact": index_path, "surface": "Source coverage, all 13 IDs and special-angle, table and measurement decisions"},
        {"artifact": "Learner reading sequence", "surface": "Phase-specific figure, answer-dependent hints and feedback, and screen 12 alternate"},
        {"artifact": "Current public integration", "surface": "Exact active bridge baseline and 12 scoped paths; already published content retained"},
        {"artifact": "Existing learning progress", "surface": "11 synthetic histories restored; A1 remains viewable and independent resets exercised"},
        {"artifact": "Build and controls", "surface": "Three same-version screen captures, 246 exact build files, 946 shared and 36 operation tests"},
    ]
    for row in rows:
        row.update(block_id="A2-A3", version=source, status="PASS", evidence_refs=proofs)
    integration_report = audit["reports"]["integration"]
    if integration_report["verdict"] != "PASS":
        rows.append({"artifact": "Integration reviewer finding", "block_id": "A2-A3", "version": source,
                     "surface": integration_report["summary"], "status": "FAIL", "evidence_refs": proofs})
    g2 = audited("G2_AUDIT@acute-trig-9-13", {"protected.verify": {}, "impact.inventory": {}},
        "integrated-release", "integration", "B", {
        "audit_rows": rows, "release_readiness": "READY" if integration_report["verdict"] == "PASS" else "BLOCKED",
        "impact_sweep_completion": "COMPLETE" if integration_report["verdict"] == "PASS" else "BLOCKED",
        "audit_method": {"method": "Independent review of the live baseline, exact source, build evidence and retained progress.",
                         "reviewer": integration_report["agent"], "independent": True,
                         "independence_evidence": integration_report["firstPass"]},
        "unknowns": [],
    })
    following = rt.next(work)
    if integration_report["verdict"] == "PASS":
        assert following["task"]["node"]["id"] == "G3_HOST@acute-trig-9-13"
    else:
        assert following["status"] == "FAILED" and following["node"] == "G2_AUDIT@acute-trig-9-13"
    assert not rt.state(work)["external"]
    return {"work": work, "candidate": source, "priorHead": previous["head"], "head": rt.store.head,
            "stages": {"C09_SEMANTIC": "PASS", "G2_AUDIT": integration_report["verdict"]},
            "semanticTarget": c09, "auditTarget": g2, "next": following}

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
    cli.add_argument("--bound", type=Path, required=True)
    for name in ("implemented", "public", "comparison"):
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
    output = confirm_readiness(rt, plan, args, previous)
    args.out.write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for group in ("events", "artifacts"):
        for file in (args.store / group).glob("*.json"):
            rel = file.relative_to(args.store)
            if rel not in old_files:
                write_identical(args.delta / rel, file.read_bytes())


if __name__ == "__main__":
    main()
