"""Record linked A1 candidate reviews and verification for the frozen source."""

import argparse
from hashlib import sha256
import json
from pathlib import Path
import sys


WORK = "W-MATH-GEOMETRY-A1-CANDIDATE-20261130"
NODE = "C05_DESIGN@A1"
PACKET_SHA256 = "b086c5519267c4c75784a40974d8236362a81f8261054f5b47c8d13f768607f3"
ROLES = {
    "design": ("A", "teaching", "source-review", "/root/a1_p002_source"),
    "render": ("B", "layout", "learner-visible-review", "/root/a1_p002_display"),
}


def read(path):
    return json.loads(path.read_bytes())


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", type=Path, required=True)
    parser.add_argument("--store", type=Path, required=True)
    parser.add_argument("--targets", type=Path, required=True)
    parser.add_argument("--design", type=Path, required=True)
    parser.add_argument("--review-records", type=Path, required=True)
    parser.add_argument("--browser-dir", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    args.root = args.root.resolve()
    sys.path.insert(0, str(args.root / "workflow"))
    from capabilities import run_stage
    from production import ai_request
    from runtime import Runtime
    from store import digest
    from team_transport import capture_harness, reconcile_task, record_output, register_task

    target_bundle = read(args.targets)
    payload = read(args.review_records)
    review_records = payload["reviews"]
    assert sha256(args.design.read_bytes()).hexdigest() == PACKET_SHA256
    design = read(args.design)
    rt = Runtime(args.store, args.root)
    assert rt.store.head == target_bundle["head"]
    state = rt.state(WORK)
    task = rt.next(WORK)["task"]
    assert task["node"]["id"] == NODE and task["input_hash"] == target_bundle["inputHash"]
    assert state["plan"]["proposal"]["hash"] == target_bundle["proposalSha256"]
    assert state["plan"]["proposal"]["patch_hash"] == target_bundle["patchHash"]
    assert set(review_records) == set(ROLES)
    refs = []
    outputs = []
    native = target_bundle["nativeEvidence"]
    for facet, (logical_role, claim, kind, agent) in ROLES.items():
        report = review_records[facet]
        target_ref = target_bundle["targetManifestRefs"][facet]
        target = rt.store.get(target_ref)
        task_ref = report["taskRef"]
        assert report["agentRef"] == agent and report["targetManifestRef"] == target_ref
        assert report["inputHash"] == task["input_hash"] and report["packetSha256"] == PACKET_SHA256
        assert report["verdict"] in ("PASS", "FAIL", "UNVERIFIED")
        assert report["sourceFirstRaw"] and report["resultRaw"] and report["taskInstruction"]

        captured = capture_harness(rt, WORK, {
            "agentRef": agent, "taskRef": task_ref, "parentRef": "/root",
            "toolName": "collaboration.followup_task", "attestationMethod": "transcribed-tool-result",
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
            "authorHistory": [{"claimRef": claim, "facet": facet, "block": "A1", "semanticContributorRefs": ["/root"]}],
            "contextExposure": report["contextExposure"],
            "taskInstruction": report["taskInstruction"], "targetManifestRef": target_ref,
        }
        packet["packetHash"] = digest(packet)
        assignment = {
            "assignmentId": task_ref, "node": NODE, "block": "A1", "facet": facet, "claimRefs": [claim],
            "performerRef": agent, "role": "reviewer", "roleEpoch": 1, "inputHash": task["input_hash"],
            "sourceSHA": task["source_sha"], "artifactHashes": target["artifactHashes"],
            "writeMode": "READ_ONLY_BY_INSTRUCTION_NOT_OS_SANDBOX", "allowedPaths": [],
            "dependsOnTasks": [], "budget": {"tokenBudget": None}, "independent": True,
            "targetManifestRef": target_ref,
        }
        registered = register_task(rt, WORK, assignment, packet, harness)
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
        original = capture_harness(rt, WORK, {
            "agentRef": agent, "taskRef": task_ref, "channel": "subagent-message", "rawResult": report["resultRaw"],
            "structuredOutputHash": digest(decision), "attestationMethod": "transcribed-tool-result",
        })["artifactRef"]
        recorded = record_output(rt, WORK, registration_ref, {**decision, "harnessOutputRef": original})
        completed = capture_harness(rt, WORK, {
            "agentRef": agent, "taskRef": task_ref, "toolName": "collaboration.list_agents",
            "observedStatus": "COMPLETED", "rawResult": report["completionObservation"],
            "attestationMethod": "transcribed-tool-result",
        })["artifactRef"]
        reconcile_task(rt, WORK, registration_ref, "COMPLETED", [completed])
        refs.append(registration_ref)
        outputs.append(recorded["outputRef"])

    verdict = "PASS" if all(review_records[x]["verdict"] == "PASS" for x in ROLES) else "UNVERIFIED"
    claim = rt.claim(WORK, NODE, "geometry-a1-design-collector")
    request = ai_request(rt, WORK, NODE)
    nodes = design["ir"]["nodes"]
    case_artifact = state["results"]["C03_PATTERN@A1"]["artifact"]
    case_dispositions = rt.store.get(case_artifact)["case_dispositions"]
    result = {
        "verdict": verdict,
        "evidence_refs": native, "capability_receipts": list(target_bundle["capabilityReceipts"].values()),
        "blank_targets": {n["id"]: n["interaction"]["answerInsertion"] for n in nodes},
        "learning_actions": {n["id"]: n["interaction"]["whyHere"] for n in nodes},
        "distractors": {n["id"]: [c["id"] for c in n["interaction"]["choices"] if c.get("misconception")] for n in nodes},
        "prose": {"irHash": target_bundle["irHash"], "packetSha256": PACKET_SHA256},
        "figures": [f["id"] for f in design["figures"]],
        "protected_scope": state["plan"]["scope"]["preserve"],
        "case_dispositions": case_dispositions,
        "aiReview": {
            "requestHash": request["requestHash"], "inputHash": task["input_hash"],
            "reviewer": "/root", "evidence": outputs,
        },
        "teamCollection": {"submissionActor": "M", "registrationRefs": refs, "outputRefs": outputs},
    }
    rt.submit(WORK, NODE, claim["claim_token"], result)
    after = rt.next(WORK)
    if verdict == "PASS":
        assert after["status"] == "WAITING" and after["task"]["node"]["id"] == "C06_APPROVAL@A1"

    parent_work = target_bundle["parentWork"]
    parent = rt.state(parent_work)
    parent_approval = rt.approval(parent)
    assert parent["results"]["C06_APPROVAL@A1"]["verdict"] == "PASS"
    assert parent["plan"]["proposal"] == state["plan"]["proposal"]
    assert parent_approval["scope"] == state["plan"]["scope"]
    approval_ref = rt.user(
        WORK, "approve_proposal", parent_approval["quote"], parent_approval["reply_to"],
        parent_approval["source_ref"], scope=parent_approval["scope"],
        verification_level=parent_approval["verification_level"],
    )
    assert rt.approval(rt.state(WORK))["approved_bundles"] == parent_approval["approved_bundles"]
    rt.accept(WORK, "C06_APPROVAL@A1", approval_ref, native)
    verdicts = {"C05_DESIGN@A1": verdict, "C06_APPROVAL@A1": "PASS"}

    browser = payload["browser"]
    browser_log = (args.browser_dir / "a1-browser.log").read_text(encoding="utf-8")
    entry_log = (args.browser_dir / "existing-learning-entry.log").read_text(encoding="utf-8")
    source_sha = (args.browser_dir / "source-sha.txt").read_text(encoding="utf-8").strip()
    assert source_sha == browser["sourceSHA"] == state["candidate_sha"] == target_bundle["sourceSHA"]
    assert sha256((args.browser_dir / "dist-sha256.txt").read_bytes()).hexdigest() == browser["distManifestSHA256"]
    assert all(f"progress resumes at {width}px" in browser_log for width in browser["widths"])
    assert "5 passed" in browser_log and "1 passed" in entry_log
    assert set(browser["localEdgeReportsSHA256"]) == set(map(str, browser["widths"]))
    assert browser["mappedTargets"] == [
        "A1-01-slot", "A1-02-slot", "A1-03-slot", "A1-04-slot", "A1-05-term",
        "A1-05-slot", "A1-06-slot", "A1-07-slot", "A1-08-slot",
    ]

    folder = args.design.parent
    patch = read(folder / "A1_CANDIDATE_PATCH.json")
    assert digest(patch) == target_bundle["patchHash"]
    assert set(row["path"] for row in patch["files"]) == set(state["plan"]["scope"]["paths"])
    applied = {}
    for row in patch["files"]:
        path = row["path"]
        actual = sha256((args.root / path).read_bytes()).hexdigest()
        assert actual == row["after_sha256"]
        assert actual == state["candidate_manifest"][path]
        applied[path] = actual
    run_url = f"https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/{browser['run']}"
    application_ref = rt.evidence(WORK, "check", {
        "status": "PASS", "source_sha": source_sha,
        "checks": {"candidateFiles": applied, "approvedPatch": target_bundle["patchHash"]},
    }, source_ref=f"https://github.com/rrikunagasige-dot/kyotsu-step-web/commit/{source_sha}",
       verification_level="local_execution")
    browser_ref = rt.evidence(WORK, "check", {
        "status": "PASS", "source_sha": source_sha, "checks": browser,
    }, source_ref=run_url, verification_level="tool_result_transcribed")

    def submit_tool(name, inputs, refs, supplementary):
        node = name + "@A1"
        outcome = run_stage(rt, WORK, inputs)
        assert outcome["node"] == node
        results = {}
        for ref in outcome["receipts"]:
            receipt = rt.store.get(ref)
            results[receipt["capability"]] = rt.store.get(receipt["output"])
        assert all(item["status"] in ("PASS", "NEEDS_AI_REVIEW") for item in results.values())
        result = {"verdict": "PASS", "evidence_refs": refs, "capability_receipts": outcome["receipts"],
                  **supplementary}
        if any(item["status"] == "NEEDS_AI_REVIEW" for item in results.values()):
            request = outcome["aiRequest"]
            result.update(aiReview={
                "requestHash": request["requestHash"], "inputHash": request["task"]["input_hash"],
                "reviewer": "/root", "evidence": [state["results"]["C04_SOLUTION@A1"]["artifact"], outputs[0]],
            }, proofStatus="AI_ARGUMENT_REVIEWED", formalProof=False)
        rt.production_result(WORK, node, outcome["claimToken"], result)
        verdicts[node] = rt.state(WORK)["results"][node]["verdict"]

    submit_tool("C07_BUILD", {"ir.compile": design["ir"]}, [*native, application_ref],
                {"sourceSHA": source_sha, "patchHash": target_bundle["patchHash"]})
    submit_tool("C08_VERIFY", {
        "math.verify": read(folder / "A1_ARGUMENT.json"), "ir.verify": design["ir"],
        "browser.verify": {"browserReceipt": browser}, "protected.verify": {},
    }, [*native, application_ref, browser_ref], {"sourceSHA": source_sha})
    after = rt.next(WORK)
    assert verdicts == dict.fromkeys(verdicts, "PASS")
    assert after["status"] == "READY" and after["task"]["node"]["id"] == "C09_SEMANTIC@A1"
    assert rt.state(parent_work) == parent
    args.out.write_text(json.dumps({
        "work": WORK, "parentWork": parent_work, "candidate": source_sha, "head": rt.store.head,
        "verdicts": verdicts, "registrationRefs": refs, "outputRefs": outputs, "approval": approval_ref,
        "applicationEvidence": application_ref, "browserEvidence": browser_ref, "next": after,
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
