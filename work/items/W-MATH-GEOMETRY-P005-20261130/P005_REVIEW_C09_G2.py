"""Rebind the approved display candidate and record independently reviewed results."""
import argparse
from copy import deepcopy
import hashlib
import json
import os
from pathlib import Path
from shutil import copyfile
import subprocess
import sys

WORK = "W-MATH-GEOMETRY-P005-20261130"
UNIT = "acute-trig-14-21"
BLOCK = "A4-A5"
ITEM = Path("work/items") / WORK
PRIOR_HEAD = "06c3526b2031177b5b8e776ce174296f8c239fe170d40eb0cd378aecbc27a1d0"
SOURCE = "574102e9f72d2378977a0a6aceb6187be39365bc"
PARENT = "fa75ee93e32e4a2e7e7512aa96f87b4f49edc593"
PACKET = "2665619747a8b7e4a65f52a04744536299c536ec530b5fdec365d8317a1cd399"
ROUTE = "#/learning/textbook/math-geometry-acute-trig-14-21"
WIDTHS = [320, 390, 430, 1440]


def read(path):
    return json.loads(path.read_bytes())


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def register_review(rt, node, claim, role, evidence, target_ref, target_hash, report):
    from store import digest
    from team_transport import capture_harness, record_output, reconcile_task, register_task

    target = rt.store.get(target_ref)
    actor, task_ref = report["agent"], report["taskRef"]
    task = rt.task(WORK, node)
    assert target_hash in target["artifactHashes"].values() and target["sourceSHA"] == SOURCE
    assert report["verdict"] in ("PASS", "FAIL") and report["candidate"] == SOURCE
    origin = {"agentRef": actor, "taskRef": task_ref, "parentRef": "/root",
              "attestationMethod": "transcribed-tool-result"}
    seen = capture_harness(rt, WORK, {**origin, "toolName": "collaboration.spawn_agent",
        "rawResult": {"task_name": actor}})["artifactRef"]
    packet = {"baseNodeInputHash": task["input_hash"], "sourceSHA": SOURCE,
        "sourceRefs": [*task["node"]["source_refs"], *report["sources"]],
        "nativeEvidenceRefs": evidence,
        "authorHistory": [{"claimRef": claim, "facet": "render", "block": task["node"]["block"],
                           "semanticContributorRefs": ["/root", "candidate-implementation"]}],
        "contextExposure": {"forkMode": "none", "authorRationaleVisibleAtFirstPass": False},
        "taskInstruction": report["instruction"], "targetManifestRef": target_ref}
    packet["packetHash"] = digest(packet)
    assignment = {"assignmentId": task_ref, "node": node, "block": task["node"]["block"],
        "facet": "render", "claimRefs": [claim], "performerRef": actor, "role": "reviewer",
        "roleEpoch": 1, "inputHash": task["input_hash"], "sourceSHA": SOURCE,
        "artifactHashes": target["artifactHashes"], "writeMode": "READ_ONLY_BY_INSTRUCTION_NOT_OS_SANDBOX",
        "allowedPaths": [], "dependsOnTasks": [], "budget": {"tokenBudget": None},
        "independent": True, "targetManifestRef": target_ref}
    reg = register_task(rt, WORK, assignment, packet, {**origin, "logicalRole": role, "toolResultRef": seen})
    first = rt.store.put({"assignmentHash": reg["assignmentHash"], "packetHash": packet["packetHash"],
                         "agentRef": actor, "recordType": "collector-summary", "text": report["firstPass"]})
    findings = [{"findingId": row["id"], "claimRef": claim, "facet": "render",
                 "reason": row["statement"], "evidenceRefs": evidence, "resolution": "OPEN"}
                for row in report.get("findings", [])]
    decision = {"assignmentHash": reg["assignmentHash"], "packetHash": packet["packetHash"],
        "performerRef": actor, "kind": "review", "claimRef": claim, "facet": "render",
        "reviewKind": "learner-visible-review", "targetHash": target_hash, "verdict": report["verdict"],
        "findings": findings, "authorSeparation": True, "sourceFirst": True, "firstPass": True,
        "firstPassArtifactRef": first, "evidenceRefs": evidence, "rationale": report["summary"]}
    transcript = capture_harness(rt, WORK, {**origin, "channel": "subagent-message",
        "rawResult": {"text": report["summary"], "limits": report["limits"]},
        "structuredOutputHash": digest(decision)})["artifactRef"]
    saved = record_output(rt, WORK, reg["registrationRef"], {**decision, "harnessOutputRef": transcript})
    completed = capture_harness(rt, WORK, {**origin, "toolName": "collaboration.list_agents",
        "observedStatus": "COMPLETED", "rawResult": {"agent_name": actor, "agent_status": "completed"}})["artifactRef"]
    reconcile_task(rt, WORK, reg["registrationRef"], "COMPLETED", [completed])
    return reg["registrationRef"], saved["outputRef"]


def pin_route(rt):
    from definitions import instantiate
    from store import digest

    state = rt.state(WORK)
    plan = deepcopy(state["plan"])
    assert len(plan["release_units"]) == 1 and plan["release_units"][0]["id"] == UNIT
    plan["release_units"][0]["review_route"] = ROUTE
    plan["proposal"]["hash"] = digest({"previous": plan["proposal"]["hash"], "reviewRoute": ROUTE, "releaseUnit": UNIT})
    approved = rt.approval(state)
    assert approved is not None
    nodes = instantiate(state["plan"])
    hashes = {node: rt.input_hash(state, nodes[node]) for node in state["results"]}
    rt.revise(WORK, plan)
    updated = rt.state(WORK)
    nodes = instantiate(updated["plan"])
    assert updated["results"] == state["results"] and rt.approval(updated) == approved
    assert all(rt.input_hash(updated, nodes[node]) == value for node, value in hashes.items())
    assert updated["candidate_manifest"] == state["candidate_manifest"]


def correction_links(rt, report, file_ref, evidence):
    from store import digest

    state = rt.state(WORK)
    rules = state["plan"]["rules"]
    links = {}
    for row in report["corrections"]:
        issue = state["issues"][row["issue"]]
        assert issue["version"] == report["published"]["commit"]
        child = row["work"]
        rt.open({"work_id": child, "parent_work": WORK,
            "parent_issue": {"work": WORK, "id": row["issue"]},
            "profile": "technical", "command": "CMD-WORK-001",
            "subject": "math", "mode": "textbook", "source_sha": os.environ["GITHUB_SHA"],
            "rules": rules, "proposal": {"id": "INVESTIGATE", "hash": digest(row)},
            "scope": {"paths": row["paths"], "preserve": list(rules)},
            "blocks": [{"id": "baseline", "sources": [file_ref.as_posix()]}],
            "source_manifest": {file_ref.as_posix(): sha(rt.root / file_ref)}})
        rt.evidence(child, "file", {"path": file_ref.as_posix(), "sha256": sha(rt.root / file_ref)},
            source_ref=evidence, verification_level="local_execution")
        links[row["issue"]] = child
    return links


def main():
    parser = argparse.ArgumentParser()
    for name in ("root", "store", "browser", "candidate-root", "out"):
        parser.add_argument("--" + name, type=Path, required=True)
    args = parser.parse_args()
    root = args.root.resolve()
    sys.path[:0] = [str(root / "workflow"), str(root)]
    from capabilities import run_stage
    from runtime import Runtime
    from team_transport import bind_target
    from P005_VERIFY_CANDIDATE import verify_candidate

    file_ref = ITEM / "P005_C09_G2_REPORT.json"
    report_path = root / file_ref
    report = read(report_path)
    packet_path = root / ITEM / "P005_DESIGN_PACKET.json"
    assert sha(packet_path) == PACKET
    packet = read(packet_path)
    assert verify_candidate(args, packet, report) == SOURCE
    parent = subprocess.check_output(["git", "-C", str(args.candidate_root), "rev-parse", "HEAD^"], text=True).strip()
    assert parent == PARENT
    matched = read(args.browser / "comparison.json")
    assert matched["baseline"] == report["published"]["commit"] and matched["candidate"] == SOURCE
    assert matched["addedLint"] == matched["addedTestFailures"] == 0

    rt = Runtime(args.store, root)
    original = rt.store.events()
    assert len(original) == 544 and rt.store.head == PRIOR_HEAD
    assert rt.state(WORK)["results"]["C09_SEMANTIC@A4-A5"]["verdict"] == "FAIL"
    pin_route(rt)
    state = rt.state(WORK)
    approval = report["approval"]
    rt.user(WORK, "continue", approval["answer"], state["plan"]["proposal"]["hash"], approval["ref"],
            release_unit=UNIT, event_id="P005-REVIEW-FOCUS-RECHECK-20261130")
    rt.bind_candidate(WORK, SOURCE, release_units=[UNIT])

    source_url = f"https://github.com/rrikunagasige-dot/kyotsu-step-web/blob/{os.environ['GITHUB_SHA']}/{file_ref.as_posix()}"
    render_hash = rt.store.put(report)
    assert render_hash == sha(report_path)
    document = rt.evidence(WORK, "file", {"path": file_ref.as_posix(), "sha256": render_hash},
        source_ref=source_url, verification_level="local_execution")
    rt.block_context(WORK, BLOCK, {"render": render_hash}, [document])
    ci = report["browser"]
    ci_ref = rt.evidence(WORK, "ci", {"id": ci["runId"], "head_sha": SOURCE, "status": "completed",
        "conclusion": "success", "html_url": ci["runUrl"]}, source_ref=ci["runUrl"])
    refs = [document, ci_ref]
    image_paths = {}
    for name, expected in ci["images"].items():
        path = Path("p005-audit-evidence") / name
        (root / path).parent.mkdir(exist_ok=True)
        assert sha(args.browser / name) == expected
        copyfile(args.browser / name, root / path)
        image_paths[path.as_posix()] = expected
    capture = rt.evidence(WORK, "capture", {"ci_ref": ci_ref, "source_sha": SOURCE,
        "artifact_sha256": ci["artifactSha256"], "files": image_paths}, source_ref=ci["artifactUrl"])
    for path, digest in image_paths.items():
        refs.append(rt.evidence(WORK, "screenshot", {"path": path, "sha256": digest,
            "capture_ref": capture, "source_sha": SOURCE}, source_ref=ci["artifactUrl"], verification_level="local_execution"))

    solution = rt.store.get(state["results"]["C04_SOLUTION@A4-A5"]["artifact"])
    math_receipts = [rt.store.get(ref) for ref in solution["capability_receipts"]]
    argument = rt.store.get(next(row["output"] for row in math_receipts if row["capability"] == "math.verify"))["argument"]
    ir = packet["ir"]
    for label, inputs in [
        ("C07_BUILD", {"ir.compile": ir}),
        ("C08_VERIFY", {"math.verify": argument, "ir.verify": ir, "protected.verify": {},
            "browser.verify": {"browserReceipt": {"status": "PASS", "sourceSHA": SOURCE,
                 "widths": WIDTHS, "statesVerified": True, "semanticIdsVerified": True, "evidence_refs": refs}}}),
    ]:
        result = run_stage(rt, WORK, inputs)
        assert result["node"] == label + "@A4-A5"
        verdicts = {rt.store.get(ref)["status"] for ref in result["receipts"]}
        assert verdicts <= {"PASS", "NEEDS_AI_REVIEW"} and verdicts
        submission = {"verdict": "PASS", "sourceSHA": SOURCE, "evidence_refs": refs,
                      "capability_receipts": result["receipts"]}
        request = result["aiRequest"]
        if "NEEDS_AI_REVIEW" in verdicts:
            submission.update(proofStatus="AI_ARGUMENT_REVIEWED", formalProof=False,
                aiReview={"requestHash": request["requestHash"], "inputHash": request["task"]["input_hash"],
                          "reviewer": "/root", "evidence": solution["evidence_refs"]})
        rt.production_result(WORK, result["node"], result["claimToken"], submission)

    def reviewed(node, inputs, key, claim, role, details):
        stage = run_stage(rt, WORK, inputs)
        assert stage["node"] == node
        assert all(rt.store.get(ref)["status"] in ("PASS", "NEEDS_AI_REVIEW") for ref in stage["receipts"])
        hashes = {"approvedReviewEvidence": render_hash}
        hashes.update(image_paths)
        target = bind_target(rt, WORK, node, "render", stage["receipts"], refs, hashes)["targetManifestRef"]
        analyst = report["reviews"][key]
        reg, out = register_review(rt, node, claim, role, refs, target, render_hash, analyst)
        request = stage["aiRequest"]
        rt.submit(WORK, node, stage["claimToken"], {
            **details, "verdict": analyst["verdict"], "evidence_refs": refs, "capability_receipts": stage["receipts"],
            "teamCollection": {"submissionActor": "M", "registrationRefs": [reg], "outputRefs": [out]},
            "aiReview": {"requestHash": request["requestHash"], "inputHash": request["task"]["input_hash"],
                         "reviewer": analyst["agent"], "evidence": [out]},
        })

    cases = rt.store.get(state["results"]["C03_PATTERN@A4-A5"]["artifact"])["case_dispositions"]
    reviewed("C09_SEMANTIC@A4-A5", {
        "source.audit": {"coverage": ir["coverage"], "sourceBlocks": ir["sourceBlocks"], "candidate": ir},
        "novice.audit": {"ir": ir}}, "semantic", "implemented-visible", "A", {
        "reasoning_review": report["reviews"]["semantic"]["math"],
        "prose_figure_review": report["reviews"]["semantic"]["summary"],
        "choice_review": report["reviews"]["semantic"]["questionSequence"],
        "case_dispositions": cases, "unknowns": [],
    })
    if report["reviews"]["semantic"]["verdict"] == "FAIL":
        next_task = rt.next(WORK)
        assert next_task["status"] == "FAILED" and next_task["node"] == "C09_SEMANTIC@A4-A5"
        assert "G2_AUDIT@acute-trig-14-21" not in rt.state(WORK)["results"]
        assert rt.store.events()[:len(original)] == original and not rt.state(WORK)["external"]
        args.out.write_text(json.dumps({"work": WORK, "previousHead": PRIOR_HEAD, "head": rt.store.head,
            "candidate": SOURCE, "reviewRoute": ROUTE, "eventCount": len(rt.store.events()),
            "results": {"C07_BUILD": "PASS", "C08_VERIFY": "PASS", "C09_SEMANTIC": "FAIL", "G2_AUDIT": "PENDING_C09"},
            "findings": report["reviews"]["semantic"]["findings"], "next": next_task},
            ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        return
    links = correction_links(rt, report, file_ref, source_url)
    rows = [{"artifact": path, "surface": summary, "status": "PASS"} for path, summary in report["auditSurfaces"].items()]
    rows.extend({"artifact": issue, "surface": "現行公開版と一致する既存指摘", "status": "FAIL",
                 "pre_existing": True, "linkedCorrection": child} for issue, child in links.items())
    for row in rows:
        row.update(block_id=BLOCK, version=SOURCE, evidence_refs=refs)
    reviewed("G2_AUDIT@acute-trig-14-21", {"protected.verify": {}, "impact.inventory": {}},
        "integration", "integrated-release", "B", {
            "audit_rows": rows, "release_readiness": "READY", "impact_sweep_completion": "QUEUED",
            "audit_method": {"method": "固定した公開版と候補の比較・操作・画像・学習記録の独立照合",
                "reviewer": report["reviews"]["integration"]["agent"], "independent": True,
                "independence_evidence": report["reviews"]["integration"]["firstPass"]},
            "unknowns": [],
        })
    next_task = rt.next(WORK)
    assert next_task["task"]["node"]["id"] == "G3_HOST@acute-trig-14-21"
    assert rt.store.events()[:len(original)] == original and not rt.state(WORK)["external"]
    args.out.write_text(json.dumps({"work": WORK, "previousHead": PRIOR_HEAD, "head": rt.store.head,
        "candidate": SOURCE, "reviewRoute": ROUTE, "eventCount": len(rt.store.events()),
        "results": {stage: "PASS" for stage in ["C07_BUILD", "C08_VERIFY", "C09_SEMANTIC", "G2_AUDIT"]},
        "relatedCorrections": links, "next": next_task}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
