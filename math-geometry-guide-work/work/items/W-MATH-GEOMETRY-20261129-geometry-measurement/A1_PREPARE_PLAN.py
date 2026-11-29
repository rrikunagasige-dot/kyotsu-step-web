"""Prepare the A1 production plan from an already pinned source checkout."""

import argparse
from copy import deepcopy
import json
from pathlib import Path
import subprocess
import sys


WORK = "W-MATH-GEOMETRY-A1-20261130"
PARENT = "W-MATH-GEOMETRY-20261129"
RECORDS = "math-geometry-guide-work/work/items/W-MATH-GEOMETRY-20261129-geometry-measurement"
INDEX = f"{RECORDS}/A1_SOURCE_COVERAGE.json"
PROPOSAL = f"{RECORDS}/PROPOSAL.md"
PROPOSAL_SHA256 = "d4df229fd6c2c122be21c9cbab8d4699ecadf1d54c4ee47d27fabf9157800770"
INDEX_SHA256 = "1032b28f1a63137d652cb9d2491569254c198eb2bb3b5d2e1ef571a60ce3eef2"
APP_PATHS = [
    "src/pages/LearningSetupPage.tsx",
    "src/pages/TextbookUnitPage.tsx",
    "src/data/textbook/math/mathCatalog.ts",
    "src/data/textbook/math/index.ts",
    "src/data/textbook/math/geometry/acuteTrigA1Lesson.ts",
    "src/components/textbook/AcuteTrigA1ReadingFlow.tsx",
    "src/components/textbook/acute-trig-a1-reading.css",
    "e2e/acute-trig-a1.spec.ts",
]


def prepare(root, original, source_sha):
    sys.path.insert(0, str(root / "workflow"))
    from contracts import manifest, plan_check
    from graphs import instantiate, normalized

    sources = manifest(root, [PROPOSAL, INDEX, *APP_PATHS])
    if sources[PROPOSAL] != PROPOSAL_SHA256 or sources[INDEX] != INDEX_SHA256:
        raise ValueError("The source index or approved P-001 changed")
    rules = manifest(root, original["rules"])
    preserved = {PROPOSAL: sources[PROPOSAL], INDEX: sources[INDEX], **rules}
    plan = {
        **deepcopy(original),
        "work_id": WORK,
        "parent_work": PARENT,
        "source_sha": source_sha,
        "source_manifest": sources,
        "rules": rules,
        "scope": {
            "paths": APP_PATHS,
            "preserve": list(preserved),
        },
        "protected_manifest": preserved,
    }
    plan["blocks"][0]["sources"] = [INDEX]
    plan_check(plan)
    plan = normalized(plan)
    stages = instantiate(plan)
    assert stages["C01_SOURCE@A1"]["source_refs"] == [INDEX]
    assert stages["C05_DESIGN@A1"]["team_requirements"]
    assert plan["release_units"] == [{"id": "acute-trig-a1", "block_ids": ["A1"]}]
    return plan


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", type=Path, required=True)
    parser.add_argument("--original", type=Path, required=True)
    parser.add_argument("--expected-head", required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    root = args.root.resolve()
    head = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=root, text=True).strip()
    if head != args.expected_head:
        raise ValueError("The source checkout is not at the expected commit")
    original = json.loads(args.original.read_bytes())
    plan = prepare(root, original, head)
    for name, wanted in {**plan["source_manifest"], **plan["rules"]}.items():
        recorded = subprocess.check_output(["git", "show", f"{head}:{name}"], cwd=root)
        from hashlib import sha256
        if sha256(recorded).hexdigest() != wanted:
            raise ValueError(f"Working tree bytes differ from the pinned commit: {name}")
    args.out.write_text(json.dumps(plan, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
