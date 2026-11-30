"""Record the concept sequence for P-005."""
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
NODE = "C02_CONCEPT@A4-A5"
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

def main():
    parser = argparse.ArgumentParser()
    for arg in ("store", "screen20", "guide", "out"):
        parser.add_argument("--" + arg, required=True, type=Path)
    args = parser.parse_args()

    rt = Runtime(args.store, ROOT)
    assert rt.store.head == PRIOR_HEAD
    restore_events(args.screen20, args.store / "events")
    assert rt.store.head == REVISED_HEAD
    restore_events(args.guide / "events", args.store / "events")
    for path in (args.guide / "artifacts").glob("*.json"):
        dest = args.store / "artifacts" / path.name
        assert not dest.exists()
        shutil.copyfile(path, dest)
    rt = Runtime(args.store, ROOT)
    before = rt.store.events()
    assert len(before) == 419 and rt.store.head == SOURCE_HEAD
    before_artifacts = set((args.store / "artifacts").glob("*.json"))
    assert rt.state(WORK)["results"]["C01_SOURCE@A4-A5"]["verdict"] == "PASS"
    assert rt.state(WORK)["evidence"][REVISION_EVIDENCE]["data"]["sha256"] == REVISED_SHA

    path = FOLDER / "P005_CONCEPT_SEQUENCE.json"
    concept_bytes = path.read_bytes()
    concept = json.loads(concept_bytes)
    assert concept["proposalSha256"] == REVISED_SHA
    revised = (FOLDER / "P005_SCREEN20_REVISED_PROPOSAL.md").read_bytes()
    assert hashlib.sha256(revised).hexdigest() == REVISED_SHA
    ids = re.findall(r"^\*\*(\d+[A-E])\*\*", revised.decode("utf-8"), re.M)
    assert len(ids) == 24 and list(concept["depends"]) == ids
    seen = set(concept["origins"])
    symbols = [{"id": key, "definitionRef": definition, "scope": "第1節・既習と導入"}
               for key, definition in concept["origins"].items()]
    for key in ids:
        dependencies = concept["depends"][key]
        assert dependencies and len(dependencies) == len(set(dependencies))
        assert key not in seen and set(dependencies) <= seen, (key, dependencies, seen)
        seen.add(key)
        symbols.append({"id": key, "definitionRef": f"改訂台本 {key}", "scope": "画面14〜21"})
    from P005_SOURCE_PREFLIGHT import prepare
    coverage = prepare(FOLDER / "P005_FORMAL_REVIEW_PACKET.json", [FOLDER])
    assert [row["id"] for row in coverage["nodes"]] == ids
    source_url = f'https://github.com/{os.environ["GITHUB_REPOSITORY"]}/blob/{os.environ["GITHUB_SHA"]}/{path.as_posix()}'
    evidence = rt.evidence(WORK, "file", {"path": path.as_posix(), "sha256": hashlib.sha256(concept_bytes).hexdigest()},
                           source_ref=source_url, verification_level="local_execution", eid="P005-CONCEPT-SEQUENCE")
    refs = [evidence, REVISION_EVIDENCE, "P005-GUIDE-SOURCE-CROSSCHECK"]
    result = run_stage(rt, WORK, {"source.coverage": coverage, "knowledge.ledger": {"symbols": symbols}})
    assert result["node"] == NODE
    assert all(rt.store.get(ref)["status"] in ("PASS", "NEEDS_AI_REVIEW") for ref in result["receipts"])
    request = result["aiRequest"]
    rt.submit(WORK, NODE, result["claimToken"], {
        "verdict": "PASS", "evidence_refs": refs, "capability_receipts": result["receipts"],
        "aiReview": {"requestHash": request["requestHash"], "inputHash": request["task"]["input_hash"],
                     "reviewer": "/root", "evidence": refs},
        "learning_goal": concept["learningGoal"],
        "concept_dependencies": concept["depends"],
        "organization_reason": concept["organizationReason"],
    })
    after = rt.store.events()
    assert after[:len(before)] == before and rt.state(WORK)["results"][NODE]["verdict"] == "PASS"
    next_task = rt.next(WORK)
    (args.out / "events").mkdir(parents=True)
    (args.out / "artifacts").mkdir()
    for event in after[len(before):]:
        name = f"{event['seq']:08d}-{event['id']}.json"
        shutil.copyfile(args.store / "events" / name, args.out / "events" / name)
    for artifact in set((args.store / "artifacts").glob("*.json")) - before_artifacts:
        shutil.copyfile(artifact, args.out / "artifacts" / artifact.name)
    summary = {"work": WORK, "node": NODE, "result": "PASS", "questionCount": len(ids),
               "priorHead": SOURCE_HEAD, "head": rt.store.head, "eventCount": len(after),
               "candidate": REVISED_SHA, "nextStatus": next_task["status"],
               "nextNode": next_task.get("task", {}).get("node", {}).get("id")}
    (args.out / "p005-concept-result.json").write_text(json.dumps(summary, indent=2)+"\n", encoding="utf-8")
    print(json.dumps(summary))

if __name__ == "__main__":
    main()
