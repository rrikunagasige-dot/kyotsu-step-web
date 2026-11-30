"""Resume P-005 source review using evidence from the selected guide."""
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
NODE = "C01_SOURCE@A4-A5"
FOLDER = Path("work/items") / WORK
PRIOR_HEAD = "ebc13f2ec1a126ed5d58c0b02faa260e7b1df8932dfbc54d4fd79b3d69532bc5"
REVISED_HEAD = "bc0d3da731665fe8d57f2693b3d222ac2e6c1c31fdd398b24f09ee7489faf357"
REVISED_SHA = "2a812a5ea666e5272b0ed8669abd7286984e6087ed153098ddb4dd03060fef04"
GUIDE_SHA = "4faa8ba266ea36ee8ea37c2e4ba835bbec7c4053279ed89f1d08758c86708499"
REVISION_EVIDENCE = "P005-SCREEN20-REVISED-PROPOSAL"

def main():
    parser = argparse.ArgumentParser()
    for arg in ("store", "screen20", "out"):
        parser.add_argument("--" + arg, required=True, type=Path)
    args = parser.parse_args()

    rt = Runtime(args.store, ROOT)
    assert rt.store.head == PRIOR_HEAD
    revision = json.loads((args.screen20 / "p005-screen20-evidence.json").read_bytes())
    assert revision["previousHead"] == PRIOR_HEAD and revision["head"] == REVISED_HEAD
    assert revision["previousEventCount"] == 410 and revision["eventCount"] == 412
    for source in sorted(args.screen20.glob("00000[0-9][0-9][0-9]-evidence-*.json")):
        target = args.store / "events" / source.name
        assert not target.exists()
        shutil.copyfile(source, target)
    rt = Runtime(args.store, ROOT)
    events_before = rt.store.events()
    assert rt.store.head == REVISED_HEAD and len(events_before) == 412
    before_artifacts = set((args.store / "artifacts").glob("*.json"))
    state = rt.state(WORK)
    old_result = state["results"][NODE]
    assert old_result["verdict"] == "UNVERIFIED"
    assert state["evidence"][REVISION_EVIDENCE]["data"]["sha256"] == REVISED_SHA
    evidence_path = FOLDER / "P005_GUIDE_SOURCE_EVIDENCE.md"
    revised = (FOLDER / "P005_SCREEN20_REVISED_PROPOSAL.md").read_bytes()
    digest = hashlib.sha256(revised).hexdigest()
    assert digest == REVISED_SHA
    ids = re.findall(r"^\*\*(\d+[A-E])\*\*", revised.decode("utf-8"), re.M)
    assert ids == revision["questionIds"]
    source_ref = f'https://github.com/{os.environ["GITHUB_REPOSITORY"]}/blob/{os.environ["GITHUB_SHA"]}/{evidence_path.as_posix()}'
    evidence = rt.evidence(WORK, "file",
        {"path": evidence_path.as_posix(), "sha256": hashlib.sha256(evidence_path.read_bytes()).hexdigest()},
        source_ref=source_ref, verification_level="local_execution", eid="P005-GUIDE-SOURCE-CROSSCHECK")
    rt.reopen(WORK, NODE, "指定ガイドを制作資料とする範囲で出典を再審査する。", [evidence, REVISION_EVIDENCE])

    from P005_SOURCE_PREFLIGHT import prepare
    cover = prepare(FOLDER / "P005_FORMAL_REVIEW_PACKET.json", [FOLDER])
    assert [node["id"] for node in cover["nodes"]] == ids
    prepared = run_stage(rt, WORK, {"source.fixed": {}, "source.import": {}, "source.coverage": cover})
    assert prepared["node"] == NODE
    receipts = prepared["receipts"]
    assert all(rt.store.get(ref)["status"] in ("PASS", "NEEDS_AI_REVIEW") for ref in receipts)
    refs = [evidence, REVISION_EVIDENCE]
    request = prepared["aiRequest"]
    outside = ["教科書本体の例・例題の掲載位置", "教科書本体の導出本文", "教科書本体とガイドの原図の差"]
    rt.submit(WORK, NODE, prepared["claimToken"], {
        "verdict": "PASS",
        "evidence_refs": refs,
        "capability_receipts": receipts,
        "aiReview": {"requestHash": request["requestHash"], "inputHash": request["task"]["input_hash"],
                     "reviewer": "/root", "evidence": refs},
        "source_inventory": cover["blocks"],
        "source_versions": {"guide_sha256": GUIDE_SHA, "revision_sha256": REVISED_SHA,
                            "guide_printed_pages": [136, 137, 138, 139],
                            "scope": "添付ガイドにより直接照合した範囲", "unverified_outside_scope": outside},
        "unknowns": [],
    })
    after = rt.store.events()
    assert after[:len(events_before)] == events_before
    assert rt.state(WORK)["results"][NODE]["verdict"] == "PASS"
    nxt = rt.next(WORK)
    out_events = args.out / "events"
    out_artifacts = args.out / "artifacts"
    out_events.mkdir(parents=True)
    out_artifacts.mkdir()
    for event in after[len(events_before):]:
        name = f"{event['seq']:08d}-{event['id']}.json"
        shutil.copyfile(args.store / "events" / name, out_events / name)
    for artifact in set((args.store / "artifacts").glob("*.json")) - before_artifacts:
        shutil.copyfile(artifact, out_artifacts / artifact.name)
    summary = {"work": WORK, "priorHead": REVISED_HEAD, "head": rt.store.head,
               "previousEventCount": len(events_before), "eventCount": len(after),
               "priorResult": old_result["verdict"], "result": "PASS", "source": "指定教科書ガイド",
               "notVerifiedOutsideScope": outside, "candidate": REVISED_SHA,
               "nextStatus": nxt["status"], "nextNode": nxt.get("task", {}).get("node", {}).get("id")}
    (args.out / "p005-guide-source-result.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
    print(json.dumps(summary, ensure_ascii=False))

if __name__ == "__main__":
    main()
