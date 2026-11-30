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

DESIGN_HEAD = "b9f138fa46cd7b6f743c62966270a797ec748b4a0817bb5383f19dd17bc6b7da"
PROPOSAL_HASH = "b0be407e52486134286fb8fa47df8f97673802d66753aa70ada5b34f6a273b06"
APPROVAL_NODE = "C06_APPROVAL@A4-A5"
UNIT = "acute-trig-14-21"

def main():
    parser = argparse.ArgumentParser()
    for name in ("store", "screen20", "guide", "concept", "pattern", "targets", "revised", "design", "out"):
        parser.add_argument("--" + name, type=Path, required=True)
    args = parser.parse_args()
    revised = json.loads((args.revised / "p005-design-targets.json").read_bytes())
    collected = json.loads((args.design / "p005-design-review-result.json").read_bytes())
    assert revised["packetSHA256"] == collected["packetSha256"] == PACKET_SHA
    assert collected["verdict"] == "PASS" and collected["nextNode"] == APPROVAL_NODE
    assert collected["head"] == DESIGN_HEAD and collected["proposalSha256"] == PROPOSAL_HASH
    assert Runtime(args.store, ROOT).store.head == PRIOR_HEAD
    restore_events(args.screen20, args.store / "events")
    assert Runtime(args.store, ROOT).store.head == REVISED_HEAD
    for where, expected in [(args.guide, SOURCE_HEAD), (args.concept, CONCEPT_HEAD), (args.pattern, PATTERN_HEAD),
                            (args.targets, PREVIOUS_TARGET_HEAD), (args.revised, revised["head"]), (args.design, DESIGN_HEAD)]:
        restore_artifacts(where, args.store)
        assert Runtime(args.store, ROOT).store.head == expected
    rt = Runtime(args.store, ROOT)
    before, before_artifacts = rt.store.events(), set((args.store / "artifacts").glob("*.json"))
    assert len(before) == 511
    state = rt.state(WORK)
    assert state["results"][NODE]["verdict"] == "PASS"
    assert state["plan"]["proposal"]["hash"] == PROPOSAL_HASH
    next_task = rt.next(WORK)
    assert next_task["status"] == "WAITING" and next_task["task"]["node"]["id"] == APPROVAL_NODE
    user = rt.user(WORK, "approve_proposal", os.environ["P005_APPROVAL_SENTENCE"], PROPOSAL_HASH,
                   "request_user_input_async/call_f8257a17067e4df7a2ca6dfe815e3217/question/0",
                   release_unit=UNIT, event_id="P005-APPROVE-PROPOSAL-B0BE407E")
    rt.accept(WORK, APPROVAL_NODE, user)
    after = rt.store.events()
    assert after[:len(before)] == before
    assert rt.state(WORK)["results"][APPROVAL_NODE]["verdict"] == "PASS"
    nxt = rt.next(WORK)
    assert nxt["status"] == "READY" and nxt["task"]["node"]["id"] == "C07_BUILD@A4-A5"
    (args.out / "events").mkdir(parents=True)
    (args.out / "artifacts").mkdir()
    for event in after[len(before):]:
        name = f"{event['seq']:08d}-{event['id']}.json"
        shutil.copyfile(args.store / "events" / name, args.out / "events" / name)
    for artifact in set((args.store / "artifacts").glob("*.json")) - before_artifacts:
        shutil.copyfile(artifact, args.out / "artifacts" / artifact.name)
    summary = {"work": WORK, "node": APPROVAL_NODE, "verdict": "PASS", "head": rt.store.head,
               "priorHead": DESIGN_HEAD, "eventCount": len(after), "proposalSha256": PROPOSAL_HASH,
               "approvalEvent": user, "nextNode": nxt["task"]["node"]["id"], "nextStatus": nxt["status"]}
    (args.out / "p005-approval-result.json").write_text(json.dumps(summary, indent=2)+"\n", encoding="utf-8")
    print(json.dumps(summary))

if __name__ == "__main__":
    main()
