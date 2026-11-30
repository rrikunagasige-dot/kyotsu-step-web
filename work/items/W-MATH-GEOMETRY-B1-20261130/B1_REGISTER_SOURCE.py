"""Open the approved first part of the trigonometry extension and record guide coverage."""
import importlib.util
import os
import subprocess
from pathlib import Path

MODULE_PATH = Path.cwd() / "work/items/W-MATH-GEOMETRY-P005-20261130"
import sys
sys.path.insert(0, str(MODULE_PATH))
from P005_HOST_RECORD import *
from contracts import manifest, sha

PARENT = WORK
NEW_WORK = "W-MATH-GEOMETRY-B1-20261130"
FOLDER_B1 = Path("work/items") / NEW_WORK
PACKET = str(FOLDER_B1 / "B1_SOURCE_AND_QUESTIONS.json")
DRAFT = str(FOLDER_B1 / "B1_DRAFT_SEMICIRCLE.md")
ROOT_CANDIDATE = "b0c2321165284bc08022d8e788bd88884d182105"
SOURCE_NODE = "C01_SOURCE@B1"
QUESTION_REF = "request_user_input_async/call_f369286d593241cbbe1dfc128f15cc82/question/0"
PUBLISHED_SOURCE = CANDIDATE
SOURCE_PATH = "src/data/textbook/math/geometry/b1SemicircleStudyData.json"
CANDIDATE_PATHS = [".github/workflows/geometry-b1-candidate.yml","e2e/geometry-b1-operation.cjs","src/components/textbook/AcuteTrigA4A5ReadingFlow.tsx","src/components/textbook/B1SemicircleFigure.tsx","src/components/textbook/B1SemicircleReadingFlow.tsx","src/data/textbook/math/geometry/b1SemicircleStudyData.json","src/data/textbook/math/geometry/b1SemicircleStudyLesson.ts","src/data/textbook/math/index.ts","src/data/textbook/math/mathCatalog.ts","src/pages/TextbookUnitPage.tsx","src/stores/useAppStore.ts","work/items/W-MATH-GEOMETRY-B1-20261130/B1_DRAFT_SEMICIRCLE.md","work/items/W-MATH-GEOMETRY-B1-20261130/B1_SOURCE_AND_QUESTIONS.json"]

def collect_guide_data(packet, candidate):
    app = json.loads((candidate / SOURCE_PATH).read_text())
    questions = packet["questions"]
    assert packet["guidePrintedPages"] == [140, 141]
    assert packet["textbookPagesDirectlyChecked"] is False
    assert len(app) == len(questions) == 20
    for row, question in zip(app, questions, strict=True):
        assert row["id"] == question["question"] and row["screen"] == question["chapterScreen"]
        assert len(row["choices"]) == len(question["options"]) == 3
        assert row["choices"].index(row["answer"]) == question["correct"] - 1
        assert all(bool(row["hints"][wrong["position"]-1]) for wrong in question["incorrectOptions"])
    groups, coverage, nodes = [], [], []
    for group in packet["coverage"]:
        screen = group["chapterScreen"]
        source_ref = f"guide-screen-{screen}"
        ids = [question["question"] for question in questions if question["chapterScreen"] == screen]
        assert ids
        groups.append({"id": source_ref, "kind": "reference-group", "guidePages": group["guide"],
                       "textbookPages": group["textbook"], "basis": group["topic"]})
        coverage.append({"sourceId": source_ref, "nodeIds": ids, "disposition": "taught", "reason": group["topic"]})
        nodes.extend({"id": key, "sourceRefs": [source_ref]} for key in ids)
    assert [row["id"] for row in nodes] == [q["question"] for q in questions]
    return {"blocks": groups, "coverage": coverage, "nodes": nodes}


def main():
    parser = argparse.ArgumentParser()
    for name in ("store", "inputs", "authorization", "hosted", "app", "out"):
        parser.add_argument("--" + name, type=Path, required=True)
    parser.add_argument("--existing", type=Path)
    args = parser.parse_args()
    rt = restore(args)
    restore_artifacts(args.authorization, args.store)
    restore_artifacts(args.hosted, args.store)
    assert rt.store.head == "614759d36ca7bbb65e12b254bb65d9af12a5d2bb99e07209263cf44075ce5b8e"
    parent = rt.state(PARENT)
    assert rt.next(PARENT)["task"]["node"]["id"] == "G3_FINAL@acute-trig-14-21"
    observed = subprocess.check_output(["git", "-C", str(args.app), "rev-parse", "HEAD"], text=True).strip()
    assert observed == ROOT_CANDIDATE
    delta = subprocess.check_output(["git", "-C", str(args.app), "diff", "--name-only", PUBLISHED_SOURCE, ROOT_CANDIDATE], text=True)
    assert set(delta.splitlines()) == set(CANDIDATE_PATHS)
    for relative in (PACKET, DRAFT):
        path = ROOT / relative
        path.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(args.app / relative, path)
    packet = json.loads((ROOT / PACKET).read_text())
    assert sha(ROOT / DRAFT) == packet["draftSha256"]
    coverage = collect_guide_data(packet, args.app)
    policies = parent["plan"]["rules"]
    assert manifest(ROOT, policies) == manifest(args.app, policies)
    protected = sorted(policies)
    policy = json.loads((ROOT / "governance/TEAM_POLICY.json").read_text())["default_policy"]
    plan = {
        "work_id": NEW_WORK, "profile": "material", "command": "CMD-WORK-002",
        "workflow_version": "production/2", "subject": "math", "mode": "textbook", "parent_work": PARENT,
        "source_sha": ROOT_CANDIDATE, "source_manifest": manifest(ROOT, [PACKET]),
        "rules": policies, "protected_manifest": manifest(ROOT, protected), "agent_team": policy,
        "proposal": {"id": "B1-22-29", "hash": packet["draftSha256"], "contentDesignHash": digest(packet["questions"])},
        "scope": {"paths": CANDIDATE_PATHS, "preserve": protected},
        "blocks": [{"id": "B1", "sources": [PACKET], "output_paths": [SOURCE_PATH],
                    "depends_on_blocks": [], "fact_dependencies": [], "change_facets": ["math","design","render"],
                    "release_unit": "trig-extension-22-29"}],
        "release_units": [{"id": "trig-extension-22-29", "block_ids": ["B1"],
                           "review_route": "/learning/textbook/math-geometry-trig-extension-22-29"}],
    }
    before, prior_artifacts = rt.store.events(), set((args.store / "artifacts").glob("*.json"))
    if args.existing is None:
        rt.open(plan)
    else:
        restore_artifacts(args.existing, args.store)
        rt = Runtime(args.store, ROOT)
        assert rt.state(NEW_WORK)["plan"]["source_sha"] == ROOT_CANDIDATE
        n = rt.next(NEW_WORK)
        assert n["status"] == "BLOCKED" and n["reason"] == "CORRECTION_FIRST"
        queue = [{key: issue.get(key) for key in ("id", "work", "version", "origin")} for issue in n["issues"]]
        args.out.mkdir(parents=True)
        (args.out / "b1-pending.json").write_text(json.dumps({"work": NEW_WORK, "head": rt.store.head, "pending": queue}, ensure_ascii=False, indent=2)+"\n")
        print(json.dumps({"work": NEW_WORK, "head": rt.store.head, "pending": queue}, ensure_ascii=False))
        return
    evidence = [rt.evidence(NEW_WORK, "file", {"path": relative, "sha256": sha(ROOT/relative)},
                source_ref=f"https://github.com/rrikunagasige-dot/kyotsu-step-web/blob/{ROOT_CANDIDATE}/{relative}",
                verification_level="local_execution") for relative in (PACKET, DRAFT)]
    source_result = "PENDING"
    for _ in range(2):
        n = rt.next(NEW_WORK)
        if n["status"] == "READY" and n["task"]["node"]["id"] in ("S00_RECOVER", "S01_ROUTE"):
            rt.execute(NEW_WORK, n["task"]["node"]["id"])
    n = rt.next(NEW_WORK)
    if n["status"] == "READY" and n["task"]["node"]["id"] == SOURCE_NODE:
        stage = run_stage(rt, NEW_WORK, {"source.fixed": {}, "source.import": {}, "source.coverage": coverage})
        request = stage["aiRequest"]
        rt.submit(NEW_WORK, SOURCE_NODE, stage["claimToken"], {
            "verdict": "PASS", "source_inventory": coverage["blocks"],
            "source_versions": {"edition": "数Ⅰ711", "draft": packet["draftSha256"], "guidePrintedPages": [140, 141],
                                "textbookBodyDirectlyChecked": False, "registrationAuthorization": QUESTION_REF},
            "unknowns": [], "outsideScope": ["教科書本文115〜118ページの原文と原図の直接照合は未実施"],
            "evidence_refs": evidence, "capability_receipts": stage["receipts"],
            "aiReview": {"requestHash": request["requestHash"], "inputHash": request["task"]["input_hash"],
                         "reviewer": "/root", "evidence": evidence},
        })
        source_result = "PASS"
    following = rt.next(NEW_WORK)
    after = copy_delta(rt, before, prior_artifacts, args.out)
    result = {"work": NEW_WORK, "parent": PARENT, "candidate": ROOT_CANDIDATE, "publishedBase": PUBLISHED_SOURCE,
              "head": rt.store.head, "eventCount": after, "source": source_result, "questionCount": 20,
              "nextStatus": following["status"], "nextNode": following.get("task", {}).get("node", {}).get("id"),
              "reason": following.get("reason")}
    (args.out / "b1-registration.json").write_text(json.dumps(result, ensure_ascii=False, indent=2)+"\n")
    print(json.dumps(result, ensure_ascii=False))

if __name__ == "__main__":
    main()
