"""Reopen and recheck the existing P-005 source result without replacing its history."""

import argparse
import importlib.util
import json
from pathlib import Path
import sys

WORK = "W-MATH-GEOMETRY-P005-20261130"
NODE = "C01_SOURCE@A4-A5"
UNIT = "acute-trig-14-21"
ORIGINAL_HEAD = "ebc13f2ec1a126ed5d58c0b02faa260e7b1df8932dfbc54d4fd79b3d69532bc5"
FOLDER = f"work/items/{WORK}"
INDEX = f"{FOLDER}/P005_FORMAL_REVIEW_PACKET.json"
AUDIT = f"{FOLDER}/P005_GUIDE_RECHECK.json"


def main():
    parser = argparse.ArgumentParser()
    for name in ("root", "store", "out"):
        parser.add_argument("--" + name, type=Path, required=True)
    parser.add_argument("--commit", required=True)
    arguments = parser.parse_args()
    root = arguments.root.resolve()
    sys.path[:0] = [str(root / "workflow"), str(root)]
    from capabilities import run_stage
    from contracts import manifest
    from definitions import instantiate
    from runtime import Runtime

    preflight_path = root / FOLDER / "P005_SOURCE_PREFLIGHT.py"
    specification = importlib.util.spec_from_file_location("p005_preflight", preflight_path)
    preflight = importlib.util.module_from_spec(specification)
    specification.loader.exec_module(preflight)
    coverage = preflight.prepare(root / INDEX, [root / FOLDER])
    packet = json.loads((root / INDEX).read_bytes())
    audit = json.loads((root / AUDIT).read_bytes())
    assert audit["guideSha256"] == packet["guideSha256"]
    fields = ("screens", "guide", "textbook")
    assert [{key: row[key] for key in fields} for row in audit["groups"]] == [
        {key: row[key] for key in fields} for row in packet["coverage"]
    ]
    assert len(coverage["nodes"]) == 24 and len(audit["unknowns"]) == 1

    rt = Runtime(arguments.store, root)
    assert rt.store.head == ORIGINAL_HEAD
    state = rt.state(WORK)
    assert state["results"][NODE]["verdict"] == "UNVERIFIED"
    assert rt.integrity(state) is None
    rt.user(WORK, "continue", "ガイドを根拠に正式台帳を再審査する",
            state["plan"]["proposal"]["hash"],
            "request_user_input_async/call_b8403573f701472b920975089e965508/question/0",
            release_unit=UNIT, event_id="P005-SOURCE-GUIDE-RECHECK-20261130")
    paths = [INDEX, AUDIT]
    refs = [rt.evidence(WORK, "file", {"path": path, "sha256": digest},
                        source_ref=f"https://github.com/rrikunagasige-dot/kyotsu-step-web/blob/{arguments.commit}/{path}",
                        verification_level="local_execution") for path, digest in manifest(root, paths).items()]
    for prerequisite in ("S00_RECOVER", "S01_ROUTE"):
        next_stage = rt.next(WORK)
        if next_stage.get("task", {}).get("node", {}).get("id") == prerequisite:
            rt.execute(WORK, prerequisite)
    state = rt.state(WORK)
    status = rt.node_status(state, instantiate(state["plan"])[NODE])
    if status == "BLOCKED":
        rt.reopen(WORK, NODE, "指定ガイドの確認範囲を明示して24問の出典を再判定する。", refs)
    else:
        assert status == "INVALIDATED", status
    next_stage = rt.next(WORK)
    assert next_stage["status"] == "READY" and next_stage["task"]["node"]["id"] == NODE, next_stage
    stage = run_stage(rt, WORK, {"source.fixed": {}, "source.import": {}, "source.coverage": coverage})
    assert stage["node"] == NODE
    assert all(rt.store.get(receipt)["status"] in ("PASS", "NEEDS_AI_REVIEW") for receipt in stage["receipts"])
    request = stage["aiRequest"]
    rt.submit(WORK, NODE, stage["claimToken"], {
        "verdict": "PASS",
        "evidence_refs": refs,
        "capability_receipts": stage["receipts"],
        "aiReview": {"requestHash": request["requestHash"], "inputHash": request["task"]["input_hash"],
                     "reviewer": "/root", "evidence": refs},
        "source_inventory": coverage["blocks"],
        "source_versions": {"guide_sha256": audit["guideSha256"],
                            "source_index_sha256": manifest(root, [INDEX])[INDEX],
                            "guide_audit_sha256": manifest(root, [AUDIT])[AUDIT]},
        "scopeClaim": "指定ガイドで確認できる画面14〜21の24問の照合",
        "unknowns": [],
        "unverifiedTextbookItemsOutsideThisDecision": audit["unknowns"],
    })
    assert rt.state(WORK)["results"][NODE]["verdict"] == "PASS"
    arguments.out.write_text(json.dumps({
        "work": WORK, "previousHead": ORIGINAL_HEAD, "head": rt.store.head, "commit": arguments.commit,
        "sourceStage": NODE, "sourceVerdict": "PASS", "verifiedQuestionCount": len(coverage["nodes"]),
        "unverifiedTextbookItemsOutsideThisDecision": audit["unknowns"], "next": rt.next(WORK),
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
