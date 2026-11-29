"""Record the two independent reviews of the frozen P-004 design."""

import argparse
from hashlib import sha256
import json
from pathlib import Path
import sys


WORK = "W-MATH-GEOMETRY-A2-A3-20261130"
NODE = "C05_DESIGN@A2-A3"
PACKET_SHA256 = "fdeb5f3fb219f3fa3eab7ee4abad346d890037e2049dae2215614049e1cd4f00"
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
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    args.root = args.root.resolve()
    sys.path.insert(0, str(args.root / "workflow"))
    from production import ai_request
    from runtime import Runtime
    from store import digest
    from team_transport import capture_harness, reconcile_task, record_output, register_task

    target_bundle = read(args.targets)
    review_records = read(args.review_records)
    assert sha256(args.design.read_bytes()).hexdigest() == PACKET_SHA256
    design = read(args.design)
    rt = Runtime(args.store, args.root)
    assert rt.store.head == target_bundle["head"]
    state = rt.state(WORK)
    task = rt.next(WORK)["task"]
    assert task["node"]["id"] == NODE and task["input_hash"] == target_bundle["inputHash"]
    assert state["plan"]["proposal"]["hash"] == design["references"]["proposalSha256"]
    assert state["plan"]["proposal"]["reviewPacketSHA256"] == PACKET_SHA256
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
            "authorHistory": [{"claimRef": claim, "facet": facet, "block": "A2-A3", "semanticContributorRefs": ["/root"]}],
            "contextExposure": {"forkMode": "none", "authorRationaleVisibleAtFirstPass": False},
            "taskInstruction": report["taskInstruction"], "targetManifestRef": target_ref,
        }
        packet["packetHash"] = digest(packet)
        assignment = {
            "assignmentId": task_ref, "node": NODE, "block": "A2-A3", "facet": facet, "claimRefs": [claim],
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
    claim = rt.claim(WORK, NODE, "geometry-p004-design-collector")
    request = ai_request(rt, WORK, NODE)
    nodes = design["ir"]["nodes"]
    case_artifact = state["results"]["C03_PATTERN@A2-A3"]["artifact"]
    case_dispositions = rt.store.get(case_artifact)["case_dispositions"]
    result = {
        "verdict": verdict,
        "evidence_refs": native, "capability_receipts": list(target_bundle["receipts"].values()),
        "blank_targets": {n["id"]: n["interaction"]["answerInsertion"] for n in nodes},
        "learning_actions": {n["id"]: n["interaction"]["whyHere"] for n in nodes},
        "distractors": {n["id"]: [c["id"] for c in n["interaction"]["choices"] if c.get("misconception")] for n in nodes},
        "prose": {"irHash": design["references"]["irHash"], "packetSha256": PACKET_SHA256},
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
        assert after["status"] == "WAITING" and after["task"]["node"]["id"] == "C06_APPROVAL@A2-A3"
    args.out.write_text(json.dumps({
        "work": WORK, "node": NODE, "head": rt.store.head, "verdict": verdict,
        "registrationRefs": refs, "outputRefs": outputs, "next": after,
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
