"""Open the A1 Work and submit the source review against the pinned checkout."""

import argparse
import json
from pathlib import Path
import sys


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", type=Path, required=True)
    parser.add_argument("--store", type=Path, required=True)
    parser.add_argument("--plan", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    sys.path.insert(0, str(args.root / "workflow"))
    from capabilities import run_stage
    from runtime import Runtime

    plan = json.loads(args.plan.read_bytes())
    work = plan["work_id"]
    parent = plan["parent_work"]
    node = "C01_SOURCE@A1"
    index_path, = plan["blocks"][0]["sources"]
    index = json.loads((args.root / index_path).read_bytes())
    rt = Runtime(args.store, args.root)
    assert len(rt.store.events()) == 4
    parent_state = rt.state(parent)
    assert set(parent_state["results"]) == {"S00_RECOVER", "S01_ROUTE"}
    inherited = [value for value in parent_state["users"].values() if value["intent"] == "priority_override"]
    approval, = inherited
    assert approval["release_unit"] == "acute-trig-a1"
    assert approval["proposal_hash"] == index["proposalSha256"] == plan["proposal"]["hash"]
    rt.open(plan)
    rt.user(
        work, approval["intent"], approval["quote"], approval["reply_to"],
        approval["source_ref"], event_id="A1-ORDER-EXACT-SCOPE-20261130",
        release_unit=approval["release_unit"], verification_level=approval["verification_level"],
    )
    for step in ("S00_RECOVER", "S01_ROUTE"):
        assert rt.next(work)["task"]["node"]["id"] == step
        rt.execute(work, step)

    source_url = f"https://github.com/rrikunagasige-dot/kyotsu-step-web/blob/{plan['source_sha']}/{index_path}"
    evidence = rt.evidence(
        work, "file", {"path": index_path, "sha256": plan["source_manifest"][index_path]},
        source_ref=source_url, verification_level="local_execution",
    )
    request = rt.next(work)["task"]
    assert request["node"]["id"] == node
    checks = run_stage(rt, work, {
        "source.fixed": {},
        "source.import": {},
        "source.coverage": {key: index[key] for key in ("blocks", "coverage", "nodes")},
    })
    assert checks["node"] == node and checks["status"] == "NEEDS_REVIEW"
    assert all(rt.store.get(ref)["status"] == "PASS" for ref in checks["receipts"])
    rt.submit(work, node, checks["claimToken"], {
        "verdict": "PASS",
        "source_inventory": index["blocks"],
        "source_versions": {
            "plan_commit": plan["source_sha"],
            "source_index_sha256": plan["source_manifest"][index_path],
            "guide_sha256": index["guideSha256"],
            "proposal_sha256": index["proposalSha256"],
        },
        "unknowns": [],
        "evidence_refs": [evidence],
        "capability_receipts": checks["receipts"],
        "aiReview": {
            "requestHash": checks["aiRequest"]["requestHash"],
            "inputHash": request["input_hash"],
            "reviewer": "/root",
            "evidence": [{
                "ref": evidence,
                "scope": "Specified guide, printed pages 132–133. Textbook page numbers are guide cross-references.",
                "findings": [
                    "The fixed-angle similarity explanation and the three ratio definitions are represented in A1-01 through A1-05.",
                    "Exercise 1(1)–(3) is mapped to A1-06 through A1-08 with the checked right-angle placement, side lengths, and reference angle.",
                    "The slope scenes are original teaching material. The guide is the approved source for this review.",
                ],
            }],
        },
    })
    result = rt.next(work)
    assert result["status"] == "READY" and result["task"]["node"]["id"] == "C02_CONCEPT@A1"
    assert rt.state(parent)["results"] == parent_state["results"]
    args.out.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
