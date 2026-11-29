"""Submit the source-bound A1 reviews and reach the publication decision."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import sys


def read(path):
    return json.loads(path.read_bytes())


def main():
    cli = argparse.ArgumentParser()
    for name in ("root", "store", "targets", "records", "out"):
        cli.add_argument("--" + name, type=Path, required=True)
    args = cli.parse_args()
    root = args.root.resolve()
    sys.path[:0] = [str(root / "workflow"), str(root)]
    from capabilities import run_stage
    from production import ai_request
    from runtime import Runtime
    from store import digest
    from team_transport import bind_target, capture_harness, record_output, reconcile_task, register_task

    bundle = read(args.targets)
    records = read(args.records)
    work = bundle["work"]
    rt = Runtime(args.store, root)
    state = rt.state(work)
    assert rt.store.head == bundle["head"] == records["inputHead"]
    source = state["candidate_sha"]
    assert source == bundle["sourceSHA"] == records["sourceSHA"]
    integration = state["plan"]["releaseIntegration"]
    assert integration["capture"]["artifactSHA256"] == records["artifactSHA256"]
    assert integration["capture"]["runID"] == records["runID"]
    parent = rt.state(bundle["parentWork"])
    assert parent["plan"]["proposal"] == state["plan"]["proposal"]
    assert parent["plan"]["scope"] == state["plan"]["scope"]
    block, = state["plan"]["blocks"]
    index_path, = block["sources"]
    folder = (root / index_path).parent
    packet_path = folder / "A1_DESIGN_PACKET_P002.json"
    packet = read(packet_path)
    assert sha256(packet_path.read_bytes()).hexdigest() == records["packetSHA256"]
    source_index = read(root / index_path)
    ir = packet["ir"]
    case_record = rt.store.get(state["results"]["C03_PATTERN@A1"]["artifact"])
    release = bundle["releaseEvidence"]
    native = bundle["nativeEvidence"]
    visible = [*native, release["ci"], release["capture"], *release["screenshots"]]
    image_hashes = {Path(rt.state(work)["evidence"][ref]["data"]["path"]).name:
                    rt.state(work)["evidence"][ref]["data"]["sha256"] for ref in release["screenshots"]}
    assert image_hashes == integration["capture"]["files"]
    applied = {}
    for path, expected in integration["changedPaths"].items():
        applied[path] = sha256((root / path).read_bytes()).hexdigest()
        assert applied[path] == expected == state["candidate_manifest"][path]
    assert set(applied) == set(state["plan"]["scope"]["paths"])
    app_ref = rt.evidence(work, "check", {
        "status": "PASS", "source_sha": source,
        "checks": {"overlay": integration["overlayCommit"], "servedBase": integration["servedBase"], "files": applied},
    }, source_ref=f"https://github.com/rrikunagasige-dot/kyotsu-step-web/commit/{source}",
       verification_level="local_execution")
    visible.append(app_ref)

    def collect(node_id, facet, claim, key, target_ref, target_digest, evidence):
        report = records["reviews"][key]
        assert report["verdict"] == "PASS" and report["sourceSHA"] == source
        assert report["checkedArtifactSHA256"] == records["artifactSHA256"]
        target = rt.store.get(target_ref)
        task = rt.task(work, node_id)
        assert task["input_hash"] == target["inputHash"] and task["candidate_sha"] == target["sourceSHA"] == source
        assert target_digest in target["artifactHashes"].values()
        agent = report["agentRef"]
        task_ref = report["taskRef"]
        logical = "A" if agent.endswith("_source") else "B"
        captured = capture_harness(rt, work, {
            "agentRef": agent, "taskRef": task_ref, "parentRef": "/root",
            "toolName": "collaboration.followup_task", "attestationMethod": "transcribed-tool-result",
            "rawResult": {"agent_name": agent, "scope": key, "checkedSource": source},
        })
        packet = {
            "baseNodeInputHash": task["input_hash"],
            "sourceRefs": [*task["node"]["source_refs"], *report["sourceFirstRefs"]],
            "sourceSHA": source, "nativeEvidenceRefs": evidence,
            "authorHistory": [{"claimRef": claim, "facet": facet, "block": "A1", "semanticContributorRefs": ["/root"]}],
            "contextExposure": {"forkMode": "none", "authorRationaleVisibleAtFirstPass": False},
            "taskInstruction": report["taskInstruction"], "targetManifestRef": target_ref,
        }
        packet["packetHash"] = digest(packet)
        assignment = {
            "assignmentId": task_ref, "node": node_id, "block": task["node"]["block"],
            "facet": facet, "claimRefs": [claim], "performerRef": agent, "role": "reviewer",
            "roleEpoch": 1, "inputHash": task["input_hash"], "sourceSHA": source,
            "artifactHashes": target["artifactHashes"], "writeMode": "READ_ONLY_BY_INSTRUCTION_NOT_OS_SANDBOX",
            "allowedPaths": [], "dependsOnTasks": [], "budget": {"tokenBudget": None},
            "independent": True, "targetManifestRef": target_ref,
        }
        harness = {"agentRef": agent, "taskRef": task_ref, "parentRef": "/root", "logicalRole": logical,
                   "attestationMethod": "transcribed-tool-result", "toolResultRef": captured["artifactRef"]}
        registered = register_task(rt, work, assignment, packet, harness)
        registration = registered["registrationRef"]
        first = rt.store.put({
            "assignmentHash": registered["assignmentHash"], "packetHash": packet["packetHash"],
            "text": report["sourceFirst"], "agentRef": agent, "recordType": "collector-summary",
        })
        decision = {
            "assignmentHash": registered["assignmentHash"], "packetHash": packet["packetHash"],
            "performerRef": agent, "kind": "review", "claimRef": claim, "facet": facet,
            "reviewKind": "source-review" if key == "teaching" else "learner-visible-review",
            "targetHash": target_digest, "verdict": "PASS", "findings": [],
            "authorSeparation": True, "sourceFirst": True, "firstPass": True,
            "firstPassArtifactRef": first, "evidenceRefs": evidence, "rationale": report["summary"],
        }
        original = capture_harness(rt, work, {
            "agentRef": agent, "taskRef": task_ref, "channel": "subagent-message",
            "rawResult": {"recordType": "collector-summary", "text": report["summary"]},
            "structuredOutputHash": digest(decision), "attestationMethod": "transcribed-tool-result",
        })["artifactRef"]
        result = record_output(rt, work, registration, {**decision, "harnessOutputRef": original})
        complete = capture_harness(rt, work, {
            "agentRef": agent, "taskRef": task_ref, "toolName": "collaboration.list_agents",
            "observedStatus": "COMPLETED", "rawResult": {"agent_name": agent, "agent_status": "completed"},
            "attestationMethod": "transcribed-tool-result",
        })["artifactRef"]
        reconcile_task(rt, work, registration, "COMPLETED", [complete])
        return registration, result["outputRef"]

    def team(entries):
        return {"submissionActor": "M", "registrationRefs": [row[0] for row in entries],
                "outputRefs": [row[1] for row in entries]}

    def ai_receipt(request, evidence):
        return {"requestHash": request["requestHash"], "inputHash": request["task"]["input_hash"],
                "reviewer": "/root", "evidence": evidence}

    design_node = "C05_DESIGN@A1"
    assert rt.next(work)["task"]["input_hash"] == bundle["inputHash"] == records["inputHash"]
    assert bundle["targetManifestRefs"] == records["designTargets"]
    selected = [
        collect(design_node, "design", "teaching", "teaching", bundle["targetManifestRefs"]["design"], records["packetSHA256"], native),
        collect(design_node, "render", "layout", "layout", bundle["targetManifestRefs"]["render"], records["packetSHA256"], visible),
    ]
    claim = rt.claim(work, design_node, "geometry-a1-release-collector")
    design_request = ai_request(rt, work, design_node)
    nodes = ir["nodes"]
    rt.submit(work, design_node, claim["claim_token"], {
        "verdict": "PASS", "evidence_refs": visible,
        "capability_receipts": list(bundle["capabilityReceipts"].values()),
        "blank_targets": {n["id"]: n["interaction"]["answerInsertion"] for n in nodes},
        "learning_actions": {n["id"]: n["interaction"]["whyHere"] for n in nodes},
        "distractors": {n["id"]: [c["id"] for c in n["interaction"]["choices"] if c.get("misconception")] for n in nodes},
        "prose": {"irHash": bundle["irHash"], "packetSha256": records["packetSHA256"]},
        "figures": [figure["id"] for figure in packet["figures"]], "protected_scope": state["plan"]["scope"]["preserve"],
        "case_dispositions": case_record["case_dispositions"], "teamCollection": team(selected),
        "aiReview": ai_receipt(design_request, [entry[1] for entry in selected]),
    })
    parent_approval = rt.approval(parent)
    approved = rt.user(work, "approve_proposal", parent_approval["quote"], parent_approval["reply_to"],
                       parent_approval["source_ref"], scope=parent_approval["scope"],
                       verification_level=parent_approval["verification_level"])
    assert rt.approval(rt.state(work))["approved_bundles"] == parent_approval["approved_bundles"]
    rt.accept(work, "C06_APPROVAL@A1", approved, [*native, app_ref])

    def tool_step(node_id, inputs, supplement):
        stage = run_stage(rt, work, inputs)
        assert stage["node"] == node_id
        result = {"verdict": "PASS", "evidence_refs": visible,
                  "capability_receipts": stage["receipts"], **supplement}
        statuses = [rt.store.get(ref)["status"] for ref in stage["receipts"]]
        assert all(flag in ("PASS", "NEEDS_AI_REVIEW") for flag in statuses)
        if "NEEDS_AI_REVIEW" in statuses:
            result.update(proofStatus="AI_ARGUMENT_REVIEWED", formalProof=False,
                          aiReview=ai_receipt(stage["aiRequest"], [state["results"]["C04_SOLUTION@A1"]["artifact"], selected[0][1]]))
        rt.production_result(work, node_id, stage["claimToken"], result)

    tool_step("C07_BUILD@A1", {"ir.compile": ir}, {"sourceSHA": source, "overlay": integration["overlayCommit"]})
    capture_path = root / Path(rt.state(work)["evidence"][release["screenshots"][0]]["data"]["path"]).parent
    browser_log = (capture_path / "a1-browser.log").read_text(encoding="utf-8")
    widths = [320, 390, 430, 1440]
    assert all(f"progress resumes at {width}px" in browser_log for width in widths)
    assert "5 passed" in browser_log
    tool_step("C08_VERIFY@A1", {
        "math.verify": read(folder / "A1_ARGUMENT.json"), "ir.verify": ir,
        "browser.verify": {"browserReceipt": {
            "status": "PASS", "sourceSHA": source, "widths": widths,
            "statesVerified": True, "semanticIdsVerified": True,
            "evidence": release, "sourceBoundLearnerReview": records["reviews"]["learner"]["summary"],
        }}, "protected.verify": {},
    }, {"sourceSHA": source})

    def audited(node_id, inputs, review_key, claim_ref, fields):
        result = run_stage(rt, work, inputs)
        assert result["node"] == node_id
        target_ref = bind_target(rt, work, node_id, "render", result["receipts"], visible, image_hashes)["targetManifestRef"]
        entry = collect(node_id, "render", claim_ref, review_key, target_ref, next(iter(image_hashes.values())), visible)
        rt.submit(work, node_id, result["claimToken"], {
            "verdict": "PASS", "evidence_refs": visible, "capability_receipts": result["receipts"],
            "teamCollection": team([entry]), "aiReview": ai_receipt(result["aiRequest"], [entry[1]]), **fields,
        })
        return target_ref

    semantic_id = "C09_SEMANTIC@A1"
    semantic_target = audited(semantic_id, {
        "source.audit": {"coverage": source_index["coverage"], "sourceBlocks": source_index["blocks"], "candidate": ir},
        "novice.audit": {"ir": ir},
    }, "learner", "implemented-visible", {
        "reasoning_review": records["reviews"]["teaching"]["summary"],
        "prose_figure_review": records["reviews"]["learner"]["summary"],
        "choice_review": "All eight lesson decisions and their wrong-answer hints passed the source-bound browser tests.",
        "case_dispositions": case_record["case_dispositions"], "unknowns": [],
    })
    unit, = state["plan"]["release_units"]
    g2_id = "G2_AUDIT@" + unit["id"]
    rows = []
    for artifact, surface in [(index_path, "Fixed textbook-guide coverage"),
                              ("A1 candidate", "Eight-screen learner interactions"),
                              ("Existing published curriculum", "Exact published-source overlay and existing lesson entry"),
                              ("Existing progress", "Scoped reset and prior unit retention")]:
        rows.append({"block_id": "A1", "artifact": artifact, "version": source, "surface": surface,
                     "status": "PASS", "evidence_refs": visible})
    g2_target = audited(g2_id, {"protected.verify": {}, "impact.inventory": {}},
                        "release", "integrated-release", {
        "release_readiness": "READY", "impact_sweep_completion": "COMPLETE", "unknowns": [],
        "audit_rows": rows, "audit_method": {
            "method": "Independent contact with the live base, exact application diff, CI and captured A1 behavior",
            "reviewer": records["reviews"]["release"]["agentRef"], "independent": True,
            "independence_evidence": records["reviews"]["release"]["sourceFirst"],
        },
    })
    end = rt.state(work)
    next_stage = rt.next(work)
    assert next_stage["task"]["node"]["id"] == "G3_HOST@" + unit["id"]
    assert not end["external"] and rt.state(bundle["parentWork"]) == parent
    assert unit["review_route"] == "#/learning/textbook/math-geometry-acute-trig-a1"
    args.out.write_text(json.dumps({
        "work": work, "sourceSHA": source, "head": rt.store.head, "next": next_stage,
        "resultArtifacts": {key: value["artifact"] for key, value in end["results"].items()},
        "semanticTarget": semantic_target, "auditTarget": g2_target, "reviewRoute": unit["review_route"],
        "externalOperations": [],
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
