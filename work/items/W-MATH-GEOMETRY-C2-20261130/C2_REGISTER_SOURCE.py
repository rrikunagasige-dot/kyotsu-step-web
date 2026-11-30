"""Register the approved cosine-rule source and record the next native gate."""
import argparse
import json
import math
import os
import sys
from pathlib import Path

ROOT = Path.cwd()
sys.path.insert(0, str(ROOT / "work/items/W-MATH-GEOMETRY-P005-20261130"))
import P005_HOST_RECORD as host
from contracts import manifest, sha
from store import digest

WORK = "W-MATH-GEOMETRY-C2-20261130"
SCOPE = Path("work/items") / WORK
PACKET = SCOPE / "C2_SOURCE_AND_VERIFICATION.json"
DRAFT = SCOPE / "C2_DRAFT_COSINE_RULE.md"
PROPOSAL = "C2-46-50"
SOURCE_NODE = "C01_SOURCE@C2"
PARENT_HEAD = "614759d36ca7bbb65e12b254bb65d9af12a5d2bb99e07209263cf44075ce5b8e"

def verify_packet(packet):
    assert packet["guidePrintedPages"] == [151, 152, 153, 154, 155]
    assert not packet["textbookPagesDirectlyChecked"]
    assert sha(ROOT / DRAFT) == packet["draftSha256"]
    assert [r["screen"] for r in packet["blocks"]] == [46, 47, 48, 49, 50]
    ids = [r["id"] for r in packet["nodes"]]
    assert len(ids) == len(set(ids)) == 22
    assert all(q.startswith("C2-") for q in ids)
    assert [r["width"] for r in packet["operation"]] == [320, 390, 430, 1440]
    assert all(r["questionsVerified"] == 22 and r["incorrectOptionsVerified"] == 44 for r in packet["operation"])
    for image, digest_hex in packet["figures"].items():
        assert sha(ROOT / SCOPE / image) == digest_hex
    for name, (x, y, c) in packet["coordinates"].items():
        b = math.hypot(x, y)
        squared_distance = (x-c)**2 + y**2
        assert math.isclose(squared_distance, b*b+c*c-2*b*c*(x/b))
        if name == "footAfterB":
            assert x > c and squared_distance == 17
        elif name == "footAtB":
            assert x == c and squared_distance == 16

def main():
    parser = argparse.ArgumentParser()
    for name in ("store", "inputs", "authorization", "hosted", "out"):
        parser.add_argument("--" + name, type=Path, required=True)
    args = parser.parse_args()
    rt = host.restore(args)
    host.restore_artifacts(args.authorization, args.store)
    host.restore_artifacts(args.hosted, args.store)
    assert rt.store.head == PARENT_HEAD
    assert rt.next(host.WORK)["task"]["node"]["id"] == "G3_FINAL@acute-trig-14-21"
    packet = json.loads((ROOT / PACKET).read_text(encoding="utf-8"))
    verify_packet(packet)
    materials = [str(PACKET), str(DRAFT), str(SCOPE / "C2_SOURCE_SCOPE.md")]
    materials.extend(str(SCOPE / image) for image in sorted(packet["figures"]))
    policies = rt.state(host.WORK)["plan"]["rules"]
    assert not set(policies).intersection(materials)
    team = json.loads((ROOT / "governance/TEAM_POLICY.json").read_text())["default_policy"]
    commit = os.environ["GITHUB_SHA"]
    plan = {
        "work_id": WORK, "profile": "material", "command": "CMD-WORK-002",
        "workflow_version": "production/2", "subject": "math", "mode": "textbook", "parent_work": host.WORK,
        "source_sha": commit, "source_manifest": manifest(ROOT, materials),
        "rules": policies, "protected_manifest": manifest(ROOT, sorted(policies)), "agent_team": team,
        "proposal": {"id": PROPOSAL, "hash": packet["draftSha256"], "contentDesignHash": digest(packet["nodes"])},
        "scope": {"paths": materials, "preserve": sorted(policies)},
        "blocks": [{"id": "C2", "sources": [str(PACKET), str(DRAFT)], "output_paths": materials,
                    "depends_on_blocks": [], "fact_dependencies": [], "change_facets": ["math","design","render"],
                    "release_unit": "cosine-rule-46-50"}],
        "release_units": [{"id": "cosine-rule-46-50", "block_ids": ["C2"],
                           "review_route": "/learning/textbook/math-geometry-cosine-rule-46-50"}],
    }
    before, artifacts = rt.store.events(), set((args.store / "artifacts").glob("*.json"))
    rt.open(plan)
    evidence = [rt.evidence(WORK, "file", {"path": path, "sha256": sha(ROOT / path)},
        source_ref=f"https://github.com/rrikunagasige-dot/kyotsu-step-web/blob/{commit}/{path}",
        verification_level="local_execution") for path in materials]
    for _ in range(2):
        n = rt.next(WORK)
        if n["status"] == "READY" and n["task"]["node"]["id"] in ("S00_RECOVER", "S01_ROUTE"):
            rt.execute(WORK, n["task"]["node"]["id"])
    n = rt.next(WORK)
    source_result = "PENDING"
    if n["status"] == "READY" and n["task"]["node"]["id"] == SOURCE_NODE:
        coverage = {key: packet[key] for key in ("blocks","coverage","nodes")}
        stage = host.run_stage(rt, WORK, {"source.fixed": {}, "source.import": {}, "source.coverage": coverage})
        request = stage["aiRequest"]
        rt.submit(WORK, SOURCE_NODE, stage["claimToken"], {
            "verdict": "PASS", "source_inventory": coverage["blocks"],
            "source_versions": {"edition": "数Ⅰ711", "draft": packet["draftSha256"], "guidePrintedPages": [151,152,153,154,155],
                                "textbookBodyDirectlyChecked": False},
            "unknowns": [], "outsideScope": ["教科書本文127〜130ページの原文と原図の直接照合は未実施"],
            "evidence_refs": evidence, "capability_receipts": stage["receipts"],
            "aiReview": {"requestHash": request["requestHash"], "inputHash": request["task"]["input_hash"],
                         "reviewer": "/root", "evidence": evidence},
        })
        source_result = "PASS"
    n = rt.next(WORK)
    count = host.copy_delta(rt, before, artifacts, args.out)
    result = {"work": WORK, "sourceCommit": commit, "draftSha256": packet["draftSha256"],
              "eventCount": count, "head": rt.store.head, "questionCount": 22, "source": source_result,
              "nextStatus": n["status"], "nextNode": n.get("task",{}).get("node",{}).get("id"), "reason": n.get("reason"),
              "pendingCaseIds": [issue["id"] for issue in n.get("issues", [])]}
    (args.out / "c2-registration.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps(result, ensure_ascii=False))

if __name__ == "__main__":
    main()
