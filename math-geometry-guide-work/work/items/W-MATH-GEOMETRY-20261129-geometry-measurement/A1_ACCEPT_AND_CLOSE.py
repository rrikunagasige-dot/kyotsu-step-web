"""Register the user's direct live A1 acceptance and close the A1 release Work."""
import argparse
import json
from pathlib import Path
import sys

WORK = "W-MATH-GEOMETRY-A1-RELEASE-20261130"
UNIT = "acute-trig-a1"
SOURCE = "1cda013f26c20bb5645e2d1fb8cf223f5bcf7c68"
URL = "https://rrikunagasige-dot.github.io/kyotsu-step-web/#/learning/textbook/math-geometry-acute-trig-a1"
ACCEPTANCE = "操作して確認し、この版の受入と台帳登録を承認する"
ANSWER_REF = "request_user_input_async/call_5dc7877de88c451d99dabc5100ada2e5/question/0"


def read(path):
    return json.loads(path.read_bytes())


def main():
    cli = argparse.ArgumentParser()
    for name in ("root", "store", "hosted", "current-manifest", "out"):
        cli.add_argument("--" + name, type=Path, required=True)
    args = cli.parse_args()
    root = args.root.resolve()
    sys.path[:0] = [str(root / "workflow"), str(root)]
    from capabilities import run_stage
    from runtime import Runtime

    rt = Runtime(args.store, root)
    proof = read(args.hosted)
    current = read(args.current_manifest)
    assert current["sourceSHA"] == current["source_sha"] == SOURCE
    assert current["a1"]["route"] == "#" + URL.split("#", 1)[1]
    assert proof["work"] == WORK and proof["sourceSHA"] == SOURCE and proof["url"] == URL
    assert rt.store.head == proof["head"] and proof["releaseUnit"] == UNIT
    state = rt.state(WORK)
    app = proof["appEvidence"]
    assert state["candidate_sha"] == SOURCE and state["evidence"][app]["data"]["url"] == URL
    accept_node = "G3_FINAL@" + UNIT
    assert rt.next(WORK)["task"]["node"]["id"] == accept_node
    event = rt.user(WORK, "accept_app", ACCEPTANCE, app, ANSWER_REF,
                    release_unit=UNIT, event_id="A1-LIVE-APP-ACCEPTED-20261130")
    rt.accept(WORK, accept_node, event, [app])

    browser = "https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/46285889953"
    release = "https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/46287824434"
    design = state["results"]["C05_DESIGN@A1"]["artifact"]
    audit = state["results"]["G2_AUDIT@" + UNIT]["artifact"]
    cases = [
        {"id": "A1-EXPLICIT-POST-ANSWER-STATES", "disposition": "EXISTING_RULE", "quality": "UNKNOWN",
         "links": [design, browser], "reason": "Test the separation between initial figure, answer-specific hint and correct-answer explanation."},
        {"id": "A1-REFERENCE-ANGLE-FIGURE-ROTATION", "disposition": "PATTERN_CANDIDATE", "quality": "UNKNOWN",
         "links": [design, browser], "reason": "Vary orientation while keeping the reference vertex and right-angle labels explicit."},
        {"id": "A1-EXACT-SOURCE-PUBLICATION", "disposition": "TEST", "quality": "UNKNOWN",
         "links": [audit, release], "reason": "Compare against the actual served source and require exact-source images and hosted browser checks."},
    ]
    finalized = [
        {"caseId": case["id"], "regressionRef": case["links"][-1],
         "ruleDisposition": case["disposition"], "datasetDisposition": "NOT_TRAINABLE",
         "notes": case["reason"]}
        for case in cases
    ]
    step = run_stage(rt, WORK, {"case.finalize": {"caseUpdates": finalized}, "ml.train": {}})
    assert step["node"] == "L01_LEARNING@" + UNIT
    outputs = {}
    for ref in step["receipts"]:
        receipt = rt.store.get(ref)
        outputs[receipt["capability"]] = rt.store.get(receipt["output"])
    assert all(output["status"] == "PASS" for output in outputs.values())
    model = outputs["ml.train"]
    assert model["modelDisposition"] == "NOT_TRAINABLE" and model["trainingRun"] is False
    catalog = outputs["case.finalize"]["catalogArtifact"]
    request = step["aiRequest"]
    rt.submit(WORK, step["node"], step["claimToken"], {
        "verdict": "PASS", "evidence_refs": [app], "capability_receipts": step["receipts"],
        "case_updates": cases, "rule_links": ["subjects/mathematics/textbook/SPEC.md", "governance/WORK_SYSTEM.md"],
        "regression_links": [browser, release], "unresolved": [], "modelDisposition": "NOT_TRAINABLE",
        "deduplication": {"catalogArtifact": catalog, "caseIds": [case["id"] for case in cases]},
        "aiReview": {"requestHash": request["requestHash"], "inputHash": request["task"]["input_hash"],
                     "reviewer": "/root", "evidence": [catalog, design, audit]},
    })
    assert rt.next(WORK)["task"]["node"]["id"] == "Z01_CLOSE"
    rt.execute(WORK, "Z01_CLOSE")
    end = rt.state(WORK)
    assert rt.next(WORK)["status"] == "DONE"
    args.out.write_text(json.dumps({
        "work": WORK, "sourceSHA": SOURCE, "url": URL, "head": rt.store.head,
        "acceptance": event, "appEvidence": app, "caseCatalog": catalog,
        "closed": end["closed"], "status": "DONE",
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
