"""Record the approved guide-only C01 decisions in the production ledger."""

import argparse
import json
from pathlib import Path
import re
import sys


ITEM = "work/items/W-MATH-GEOMETRY-SECTION23-20261130"
PACKET = f"{ITEM}/SOURCE_COVERAGE.json"
WORKFLOW = ".github/workflows/math-geometry-section23-source.yml"
PRIOR = "6d73a3cf9c807b233a280807238ff8b6db93dd1b3323ca5914d1b26fe21c7aba"
RULES = (
    "governance/CONSTITUTION.md",
    "governance/WORK_SYSTEM.md",
    "governance/TEAM_POLICY.json",
    "subjects/mathematics/textbook/SPEC.md",
)
SECTIONS = (
    ("B", 22, 41, 49, 140, 148, 115, 123, "trig-extension-22-29"),
    ("C", 42, 58, 63, 149, 160, 124, 132, "sine-rule-42-45"),
)


def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


def pages(value):
    parts = [int(page) for page in value.split("〜")]
    assert 1 <= len(parts) <= 2 and parts[0] <= parts[-1]
    return set(range(parts[0], parts[-1] + 1))


def make_coverage(section, specification):
    key, start, end, count, guide_from, guide_to, text_from, text_to, _ = specification
    assert list(section["screens"]) == [str(n) for n in range(start, end + 1)]
    assert section["questions"] == count
    blocks, covered, nodes = [], [], []
    for screen, row in section["screens"].items():
        source = f"guide-{key}-{screen}"
        assert row["topic"] and row["ids"]
        assert all(re.fullmatch(key + r"[123]-S\d{2}[A-Z]", item) for item in row["ids"])
        printed = pages(row["guidePrintedPages"])
        assert printed <= set(range(guide_from, guide_to + 1))
        assert pages(row["guidePdfPages"]) == {page + 2 for page in printed}
        assert pages(row["textbookPages"]) <= set(range(text_from, text_to + 1))
        blocks.append({"id": source, "kind": "reference-group", "screen": int(screen),
                       "guidePages": row["guidePrintedPages"], "pdfPages": row["guidePdfPages"],
                       "textbookReference": row["textbookPages"], "basis": row["topic"],
                       "adaptation": row.get("adaptation"), "unnumberedGuideMaterial": row.get("unnumberedGuideMaterial")})
        covered.append({"sourceId": source, "nodeIds": row["ids"],
                        "disposition": "taught", "reason": row["topic"]})
        nodes.extend({"id": item, "assessmentId": item.lower(), "screen": int(screen),
                      "sourceRefs": [source]} for item in row["ids"])
    assert len(nodes) == len({node["id"] for node in nodes}) == count
    return {"blocks": blocks, "coverage": covered, "nodes": nodes}


def register(rt, args, packet, specification, coverage):
    from capabilities import run_stage
    from contracts import manifest, sha
    from requests import pending
    from store import digest

    key, first, last, count, _, _, _, _, entry = specification
    work = f"W-MATH-GEOMETRY-SECTION{2 if key == 'B' else 3}-20261130"
    route = f"/learning/textbook/math-geometry-{entry}"
    node = f"C01_SOURCE@{key}"
    policy = load(args.root / "governance/TEAM_POLICY.json")["default_policy"]
    proposal = digest({"coverage": coverage, "basis": packet["guideSha256"]})
    paths = [PACKET, f"{ITEM}/REGISTER_SOURCE.py", WORKFLOW]
    plan = {
        "work_id": work, "workflow_version": "production/2", "profile": "material",
        "command": "CMD-WORK-002", "subject": "math", "mode": "textbook",
        "source_sha": args.commit, "source_manifest": manifest(args.root, [PACKET]),
        "rules": manifest(args.root, RULES), "agent_team": policy,
        "proposal": {"id": f"SECTION-{key}-GUIDE-SOURCE", "hash": proposal},
        "scope": {"paths": paths, "preserve": [], "prohibit": ["G3_HOST"],
                  "screens": [first, last], "stage": "C01_SOURCE",
                  "authorization": "guide-only-source-review"},
        "blocks": [{"id": key, "sources": [PACKET], "release_unit": entry}],
        "release_units": [{"id": entry, "block_ids": [key], "review_route": route}],
    }
    rt.open(plan)
    for intent, name in (("continue", "source"), ("priority_override", "parallel")):
        approval = packet["approvals"][name]
        rt.user(work, intent, approval["answer"], proposal, approval["ref"],
                release_unit=entry, event_id=f"geometry-{key}-{name}-20261130")
    queue = pending(rt, rt.state(work))
    review_refs = [
        rt.evidence(work, "file", {"path": PACKET, "sha256": sha(args.root / PACKET)},
                    source_ref=f"https://github.com/rrikunagasige-dot/kyotsu-step-web/blob/{args.commit}/{PACKET}",
                    verification_level="local_execution"),
    ]
    for stage in ("S00_RECOVER", "S01_ROUTE"):
        assert rt.next(work)["task"]["node"]["id"] == stage
        rt.execute(work, stage)
    outcome = run_stage(rt, work, {"source.fixed": {}, "source.import": {}, "source.coverage": coverage})
    assert outcome["node"] == node
    assert all(rt.store.get(ref)["status"] in ("PASS", "NEEDS_AI_REVIEW") for ref in outcome["receipts"])
    request = outcome["aiRequest"]
    result = {
        "verdict": "PASS", "evidence_refs": review_refs, "capability_receipts": outcome["receipts"],
        "aiReview": {"requestHash": request["requestHash"], "inputHash": request["task"]["input_hash"],
                     "reviewer": "/root", "evidence": review_refs},
        "source_inventory": coverage["blocks"], "unknowns": [],
        "source_versions": {"guide_sha256": packet["guideSha256"],
                            "index_sha256": sha(args.root / PACKET)},
        "scopeClaim": "指定ガイドに基づく出典と制作補足の対応",
        "unverifiedTextbookItemsOutsideThisDecision": packet["sourceLimitations"][key],
    }
    rt.submit(work, node, outcome["claimToken"], result)
    assert rt.state(work)["results"][node]["verdict"] == "PASS"
    return {"work": work, "stage": node, "verdict": "PASS", "guideBasedQuestions": count,
            "correctionQueueRetained": len(queue), "next": rt.next(work)["task"]["node"]["id"],
            "textbookDirectlyVerified": False}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", type=Path, required=True)
    parser.add_argument("--store", type=Path)
    parser.add_argument("--out", type=Path)
    parser.add_argument("--commit")
    args = parser.parse_args()
    args.root = args.root.resolve()
    packet = load(args.root / PACKET)
    assert packet["status"] == "guide-source-review" and not packet["textbookDirectlyVerified"]
    assert packet["promptDifferences"] == [] and len(packet["reviewReports"]) == 2
    assert packet["guideSha256"] == "4faa8ba266ea36ee8ea37c2e4ba835bbec7c4053279ed89f1d08758c86708499"
    coverages = [make_coverage(packet["sections"][spec[0]], spec) for spec in SECTIONS]
    if args.store is None:
        print("Source packet validated: 37 screens, 112 questions")
        return
    assert args.out and args.commit and re.fullmatch(r"[0-9a-f]{40}", args.commit)
    sys.path[:0] = [str(args.root / "workflow"), str(args.root)]
    from runtime import Runtime

    rt = Runtime(args.store, args.root)
    original = rt.store.events()
    assert rt.store.head == PRIOR and len(original) == 634
    results = [register(rt, args, packet, spec, coverage)
               for spec, coverage in zip(SECTIONS, coverages, strict=True)]
    final = rt.store.events()
    assert final[:len(original)] == original
    summary = {"commit": args.commit, "priorHead": PRIOR, "priorEvents": len(original),
               "head": rt.store.head, "events": len(final), "results": results}
    args.out.write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
