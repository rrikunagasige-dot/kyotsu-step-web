"""Register the published P-005 materials and submit their scoped source check."""

import argparse
import hashlib
import importlib.util
import json
from pathlib import Path
import sys

WORK = "W-MATH-GEOMETRY-P005-20261130"
BLOCK = "A4-A5"
UNIT = "acute-trig-14-21"
PARENT = "W-MATH-GEOMETRY-A2-A3-20261130"
PARENT_HEAD = "ccd47491ff4a0a1d8b096fffbdd119c6f07650453e47b181081f01dd120300c8"
RECORDS = "64550fb9090ad8013ecd70586090bc0d4383ccd7"
FOLDER = f"work/items/{WORK}"
MATERIALS = [
    "P-005_A4_A5_COPY.md", "P005_DISPLAY_REVIEW.md", "P005_INPUT_REVIEW.md",
    "P005_INPUT_CASES.json", "P005_FORMAL_REVIEW_PACKET.json",
]


def main():
    cli = argparse.ArgumentParser()
    for name in ("root", "store", "out", "preflight"):
        cli.add_argument("--" + name, type=Path, required=True)
    args = cli.parse_args()
    root = args.root.resolve()
    sys.path[:0] = [str(root / "workflow"), str(root)]
    from capabilities import run_stage
    from contracts import manifest
    from runtime import Runtime

    files = root / FOLDER
    index_path = f"{FOLDER}/{MATERIALS[-1]}"
    spec = importlib.util.spec_from_file_location("p005_preflight", args.preflight)
    preflight = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(preflight)
    coverage = preflight.prepare(root / index_path, [files])
    rt = Runtime(args.store, root)
    assert rt.store.head == PARENT_HEAD
    parent = rt.state(PARENT)
    assert parent["results"]["C05_DESIGN@A2-A3"]["verdict"] == "PASS"

    rules = parent["plan"]["rules"]
    assert manifest(root, rules) == rules
    paths = [f"{FOLDER}/{name}" for name in MATERIALS]
    source_manifest = manifest(root, paths)
    proposal = {"id": "P-005", "hash": source_manifest[paths[0]]}
    rt.open({
        "work_id": WORK, "parent_work": PARENT, "profile": "material",
        "command": "CMD-WORK-002", "subject": "math", "mode": "textbook",
        "workflow_version": "production/2", "source_sha": RECORDS,
        "rules": rules, "proposal": proposal,
        "scope": {"paths": paths, "preserve": list(rules)},
        "source_manifest": source_manifest, "protected_manifest": rules,
        "agent_team": json.loads((root / "governance/TEAM_POLICY.json").read_bytes())["default_policy"],
        "blocks": [{"id": BLOCK, "release_unit": UNIT, "sources": [index_path],
                    "output_paths": paths, "change_facets": ["math", "design", "render"]}],
        "release_units": [{"id": UNIT, "block_ids": [BLOCK]}],
        "review_scope": {"start": "C01_SOURCE", "through": "C05_DESIGN"},
    })
    rt.user(WORK, "continue", "画面14〜21を正式な設計審査に進めることを承認",
            proposal["hash"], "request_user_input_async/call_48289234a34e4139945c18a8d8b3a673/question/0",
            release_unit=UNIT, event_id="P005-DESIGN-REVIEW-20261130")
    from requests import pending
    queue = {row["id"] for row in pending(rt, rt.state(WORK))}
    known = {f"N07-USER-F{i:02d}" for i in range(1, 7)}
    assert queue <= known, sorted(queue - known)
    if queue:
        rt.user(WORK, "priority_override",
                "仕事フローで見ればわかるかもしれないけど、作業が他のものをやっている時、並列にやることだってあるはずで、そっちやればいいよ",
                proposal["hash"],
                "request_user_input_async/call_48289234a34e4139945c18a8d8b3a673/question/0",
                release_unit=UNIT, event_id="P005-SOURCE-REGISTRATION-PARALLEL-20261130")
    for node in ("S00_RECOVER", "S01_ROUTE"):
        next_task = rt.next(WORK)
        assert next_task["status"] == "READY", next_task
        assert next_task["task"]["node"]["id"] == node
        rt.execute(WORK, node)

    refs = [rt.evidence(WORK, "file", {"path": path, "sha256": source_manifest[path]},
                        source_ref=f"https://github.com/rrikunagasige-dot/kyotsu-step-web/blob/{RECORDS}/{path}",
                        verification_level="local_execution") for path in paths]
    result = run_stage(rt, WORK, {
        "source.fixed": {}, "source.import": {}, "source.coverage": coverage,
    })
    assert result["node"] == f"C01_SOURCE@{BLOCK}"
    assert all(rt.store.get(ref)["status"] in ("PASS", "NEEDS_AI_REVIEW")
               for ref in result["receipts"])
    request = result["aiRequest"]
    packet = json.loads((root / index_path).read_bytes())
    rt.submit(WORK, result["node"], result["claimToken"], {
        "verdict": "UNVERIFIED", "evidence_refs": refs, "capability_receipts": result["receipts"],
        "aiReview": {"requestHash": request["requestHash"], "inputHash": request["task"]["input_hash"],
                     "reviewer": "/root", "evidence": refs},
        "source_inventory": coverage["blocks"],
        "source_versions": {
            "proposal_sha256": proposal["hash"], "guide_sha256": packet["guideSha256"],
            "source_index_sha256": source_manifest[index_path], "plan_commit": RECORDS,
        },
        "unknowns": ["教科書本体111〜114ページの紙面は直接照合待ち。"],
    })
    args.out.write_text(json.dumps({"work": WORK, "head": rt.store.head, "commit": RECORDS,
                                   "sourceStage": result["node"], "sourceVerdict": "UNVERIFIED",
                                   "guideCoverage": "PASS", "next": rt.next(WORK)},
                                  ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
