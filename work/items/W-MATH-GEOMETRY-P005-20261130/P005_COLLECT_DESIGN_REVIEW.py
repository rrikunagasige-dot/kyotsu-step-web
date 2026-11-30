"""Refresh P-005 design receipts and bind the review target."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import sys

ROOT = Path.cwd()
sys.path.insert(0, str(ROOT / "workflow"))
from capabilities import run_stage
from runtime import Runtime

WORK = "W-MATH-GEOMETRY-P005-20261130"
PATTERN = "C03_PATTERN@A4-A5"
SOLUTION = "C04_SOLUTION@A4-A5"
FOLDER = Path("work/items") / WORK
PRIOR_HEAD = "ebc13f2ec1a126ed5d58c0b02faa260e7b1df8932dfbc54d4fd79b3d69532bc5"
REVISED_HEAD = "bc0d3da731665fe8d57f2693b3d222ac2e6c1c31fdd398b24f09ee7489faf357"
REVISED_SHA = "2a812a5ea666e5272b0ed8669abd7286984e6087ed153098ddb4dd03060fef04"
GUIDE_SHA = "4faa8ba266ea36ee8ea37c2e4ba835bbec7c4053279ed89f1d08758c86708499"
REVISION_EVIDENCE = "P005-SCREEN20-REVISED-PROPOSAL"

SOURCE_HEAD = "3638b134e2c6720932ed64af65a3cff8561d07f0b1d36d528fbbf4703690d997"

def restore_events(source, target):
    for path in sorted(source.glob("*.json")):
        if not re.match(r"^\d{8}-", path.name):
            continue
        dest = target / path.name
        assert not dest.exists()
        shutil.copyfile(path, dest)

CONCEPT_HEAD = "7df40a05107ef8560734ce5762e930a119a22700d746833f389304ad9fab03af"
CASE_PATH = Path("work/items/W-MATH-035-choice-order-factor-audit/LEARNING_CORPUS.json")
CASE_FILE_HASH = "334761e6f3e4f7b96d1de4ac1547d17ecd6a78880a0b7ad8d16dbadc932e8d4d"

def restore_artifacts(source, target):
    for path in (source / "artifacts").glob("*.json"):
        dest = target / "artifacts" / path.name
        assert not dest.exists()
        shutil.copyfile(path, dest)
    restore_events(source / "events", target / "events")

PATTERN_HEAD = "565cac335f4ceb030e4c53877c2cf61d143006bb6635c645b328d0427247b37b"
PACKET_SHA = "2665619747a8b7e4a65f52a04744536299c536ec530b5fdec365d8317a1cd399"
PREVIOUS_TARGET_HEAD = "61a5760ab71985171ee20e8830ee328c219306034c99d105c6ad64548e140263"
NODE = "C05_DESIGN@A4-A5"

ROLES = {
    "design": ("A", "teaching", "source-review", "/root/p005_c05_source"),
    "render": ("B", "layout", "learner-visible-review", "/root/p005_c05_display"),
}

def main():
    from production import ai_request
    from store import digest
    from team_transport import capture_harness, reconcile_task, record_output, register_task
    parser = argparse.ArgumentParser()
    for name in ("store", "screen20", "guide", "concept", "pattern", "targets", "revised", "out"):
        parser.add_argument("--" + name, type=Path, required=True)
    args = parser.parse_args()
    revised = json.loads((args.revised / "p005-design-targets.json").read_bytes())
    assert revised["packetSHA256"] == PACKET_SHA and revised["priorHead"] == PREVIOUS_TARGET_HEAD
    assert Runtime(args.store, ROOT).store.head == PRIOR_HEAD
    restore_events(args.screen20, args.store / "events")
    assert Runtime(args.store, ROOT).store.head == REVISED_HEAD
    for where, expected in [(args.guide, SOURCE_HEAD), (args.concept, CONCEPT_HEAD), (args.pattern, PATTERN_HEAD),
                            (args.targets, PREVIOUS_TARGET_HEAD), (args.revised, revised["head"])]:
        restore_artifacts(where, args.store)
        assert Runtime(args.store, ROOT).store.head == expected
    rt = Runtime(args.store, ROOT)
    before, before_artifacts = rt.store.events(), set((args.store / "artifacts").glob("*.json"))
    assert len(before) == revised["eventCount"]
    state = rt.state(WORK)
    task = rt.next(WORK)["task"]
    assert task["node"]["id"] == NODE and task["input_hash"] == revised["inputHash"]
    packet_bytes = (FOLDER / "P005_DESIGN_PACKET.json").read_bytes()
    assert hashlib.sha256(packet_bytes).hexdigest() == PACKET_SHA
    packet = json.loads(packet_bytes)
    assert state["plan"]["proposal"]["hash"] == packet["proposalSha256"]
    assert state["plan"]["proposal"]["reviewPacketSHA256"] == PACKET_SHA
    assert hashlib.sha256((FOLDER / "P005_REVIEW_PROPOSAL.md").read_bytes()).hexdigest() == packet["proposalSha256"]
    reviews = json.loads((FOLDER / "P005_DESIGN_REVIEW_REPORTS.json").read_bytes())
    assert set(reviews) == set(ROLES)
    native = revised["nativeEvidence"]
    registrations, outputs = [], []
    for facet, (role, claim, review_kind, agent) in ROLES.items():
        record = reviews[facet]
        target_ref = revised["targetManifestRefs"][facet]
        target = rt.store.get(target_ref)
        assert record["packetSHA256"] == PACKET_SHA and record["verdict"] == "PASS"
        assert record["assignmentToolResult"]["task_name"] == agent
        raw = {"agentRef": agent, "taskRef": agent, "parentRef": "/root",
               "attestationMethod": "transcribed-tool-result"}
        started = capture_harness(rt, WORK, {**raw, "toolName": "collaboration.spawn_agent",
                                              "rawResult": record["assignmentToolResult"]})
        harness = {**raw, "logicalRole": role, "toolResultRef": started["artifactRef"]}
        review_packet = {
            "baseNodeInputHash": task["input_hash"],
            "sourceRefs": [*task["node"]["source_refs"], str(FOLDER / "P005_GUIDE_SOURCE_EVIDENCE.md")],
            "sourceSHA": task["source_sha"], "nativeEvidenceRefs": native,
            "authorHistory": [{"claimRef": claim, "facet": facet, "block": "A4-A5", "semanticContributorRefs": ["/root"]}],
            "contextExposure": {"forkMode": "none", "authorRationaleVisibleAtFirstPass": False},
            "taskInstruction": record["taskInstruction"], "targetManifestRef": target_ref,
        }
        review_packet["packetHash"] = digest(review_packet)
        assignment = {
            "assignmentId": agent, "node": NODE, "block": "A4-A5", "facet": facet, "claimRefs": [claim],
            "performerRef": agent, "role": "reviewer", "roleEpoch": 1, "inputHash": task["input_hash"],
            "sourceSHA": task["source_sha"], "artifactHashes": target["artifactHashes"],
            "writeMode": "READ_ONLY_BY_INSTRUCTION_NOT_OS_SANDBOX", "allowedPaths": [],
            "dependsOnTasks": [], "budget": {"tokenBudget": None}, "independent": True, "targetManifestRef": target_ref,
        }
        registered = register_task(rt, WORK, assignment, review_packet, harness)
        first = rt.store.put({"assignmentHash": registered["assignmentHash"], "packetHash": review_packet["packetHash"],
                              "text": record["sourceFirstRaw"], "agentRef": agent})
        decision = {"assignmentHash": registered["assignmentHash"], "packetHash": review_packet["packetHash"],
                    "performerRef": agent, "kind": "review", "claimRef": claim, "facet": facet,
                    "reviewKind": review_kind, "targetHash": PACKET_SHA, "verdict": record["verdict"],
                    "findings": [], "authorSeparation": True, "sourceFirst": True, "firstPass": True,
                    "firstPassArtifactRef": first, "evidenceRefs": native, "rationale": record["rationale"]}
        actual_output = capture_harness(rt, WORK, {**raw, "channel": "subagent-message",
                        "rawResult": record["resultRaw"], "structuredOutputHash": digest(decision)})["artifactRef"]
        collected = record_output(rt, WORK, registered["registrationRef"], {**decision, "harnessOutputRef": actual_output})
        finished = capture_harness(rt, WORK, {**raw, "toolName": "collaboration.agent_result", "observedStatus": "COMPLETED",
                                              "rawResult": record["completionNotice"]})["artifactRef"]
        reconcile_task(rt, WORK, registered["registrationRef"], "COMPLETED", [finished])
        registrations.append(registered["registrationRef"])
        outputs.append(collected["outputRef"])

    claim = rt.claim(WORK, NODE, "p005-design-collector")
    request = ai_request(rt, WORK, NODE)
    nodes = packet["ir"]["nodes"]
    case_decisions = rt.store.get(state["results"][PATTERN]["artifact"])["case_dispositions"]
    rt.submit(WORK, NODE, claim["claim_token"], {
        "verdict": "PASS", "evidence_refs": native, "capability_receipts": list(revised["receipts"].values()),
        "blank_targets": {n["id"]: n["interaction"]["answerInsertion"] for n in nodes},
        "learning_actions": {n["id"]: n["interaction"]["whyHere"] for n in nodes},
        "distractors": {n["id"]: [c["id"] for c in n["interaction"]["choices"] if c.get("misconception")] for n in nodes},
        "prose": {"irHash": packet["irHash"], "proposalSha256": packet["proposalSha256"], "packetSha256": PACKET_SHA},
        "figures": [f["id"] for f in packet["figures"]], "protected_scope": state["plan"]["scope"]["preserve"],
        "case_dispositions": case_decisions,
        "aiReview": {"requestHash": request["requestHash"], "inputHash": task["input_hash"],
                     "reviewer": "/root", "evidence": outputs},
        "teamCollection": {"submissionActor": "M", "registrationRefs": registrations, "outputRefs": outputs},
    })
    after = rt.store.events()
    assert after[:len(before)] == before
    nxt = rt.next(WORK)
    assert nxt["status"] == "WAITING" and nxt["task"]["node"]["id"] == "C06_APPROVAL@A4-A5"
    (args.out / "events").mkdir(parents=True)
    (args.out / "artifacts").mkdir()
    for event in after[len(before):]:
        name = f"{event['seq']:08d}-{event['id']}.json"
        shutil.copyfile(args.store / "events" / name, args.out / "events" / name)
    for artifact in set((args.store / "artifacts").glob("*.json")) - before_artifacts:
        shutil.copyfile(artifact, args.out / "artifacts" / artifact.name)
    summary = {"work": WORK, "node": NODE, "verdict": "PASS", "head": rt.store.head,
               "previousHead": revised["head"], "eventCount": len(after), "proposalSha256": packet["proposalSha256"],
               "packetSha256": PACKET_SHA, "registrationRefs": registrations, "outputRefs": outputs,
               "nextNode": nxt["task"]["node"]["id"], "nextStatus": nxt["status"]}
    (args.out / "p005-design-review-result.json").write_text(json.dumps(summary, indent=2)+"\n",encoding="utf-8")
    print(json.dumps(summary))

if __name__ == "__main__":
    main()
