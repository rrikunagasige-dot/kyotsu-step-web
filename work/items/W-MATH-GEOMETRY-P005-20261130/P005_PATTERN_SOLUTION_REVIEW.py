"""Record the P-005 pattern and complete solution analyses."""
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

def checks():
    from fractions import Fraction as F
    from math import asin, degrees
    assert 1 - F(2, 3)**2 == F(5, 9)
    assert (1 - F(2, 3)**2) / F(2, 3)**2 == F(5, 4)
    assert 1 / (1 + F(4, 3)**2) == F(9, 25) and F(3, 5)*F(4, 3) == F(4, 5)
    assert 90 - 75 == 15 and 90 - 86 == 4 and 90 - 52 == 38
    assert 6 / (1/F(1, 5) - 1/F(2, 3)) == F(12, 7)
    ratio = F(582,584)
    assert ratio == F(291,292) and round(float(ratio), 4) == .9966
    differences = [abs(F("0.9966") - F(value)) for value in ("0.9945", "0.9962", "0.9976")]
    assert differences == [F(21, 10000), F(4, 10000), F(10, 10000)]
    assert differences.index(min(differences)) + 84 == round(degrees(asin(ratio))) == 85
    square_sine = 1 - F(1, 3)**2
    assert square_sine == F(8, 9) and square_sine / F(1, 3)**2 == 8 and 1/F(8) == F(1, 8)

def submit(rt, node, caps, semantic, refs):
    stage = run_stage(rt, WORK, caps)
    assert stage["node"] == node
    assert all(rt.store.get(ref)["status"] in ("PASS", "NEEDS_AI_REVIEW") for ref in stage["receipts"])
    review = stage["aiRequest"]
    rt.submit(WORK, node, stage["claimToken"], {"verdict": "PASS", "evidence_refs": refs,
        "capability_receipts": stage["receipts"],
        "aiReview": {"requestHash": review["requestHash"], "inputHash": review["task"]["input_hash"],
                     "reviewer": "/root", "evidence": refs}, **semantic})
    assert rt.state(WORK)["results"][node]["verdict"] == "PASS"
    return stage["receipts"]

def main():
    from store import digest
    parser = argparse.ArgumentParser()
    for arg in ("store", "screen20", "guide", "concept", "out"):
        parser.add_argument("--" + arg, required=True, type=Path)
    args = parser.parse_args()
    assert Runtime(args.store, ROOT).store.head == PRIOR_HEAD
    restore_events(args.screen20, args.store / "events")
    assert Runtime(args.store, ROOT).store.head == REVISED_HEAD
    restore_artifacts(args.guide, args.store)
    assert Runtime(args.store, ROOT).store.head == SOURCE_HEAD
    restore_artifacts(args.concept, args.store)
    rt = Runtime(args.store, ROOT)
    before = rt.store.events()
    before_artifacts = set((args.store / "artifacts").glob("*.json"))
    assert len(before) == 425 and rt.store.head == CONCEPT_HEAD
    state = rt.state(WORK)
    assert state["results"]["C02_CONCEPT@A4-A5"]["verdict"] == "PASS"
    assert state["evidence"][REVISION_EVIDENCE]["data"]["sha256"] == REVISED_SHA
    assert hashlib.sha256((FOLDER / "P005_SCREEN20_REVISED_PROPOSAL.md").read_bytes()).hexdigest() == REVISED_SHA
    checks()

    path = FOLDER / "P005_PATTERN_AND_SOLUTION.md"
    source_url = f'https://github.com/{os.environ["GITHUB_REPOSITORY"]}/blob/{os.environ["GITHUB_SHA"]}/{path.as_posix()}'
    ev = rt.evidence(WORK, "file", {"path": path.as_posix(), "sha256": hashlib.sha256(path.read_bytes()).hexdigest()},
                     source_ref=source_url, verification_level="local_execution", eid="P005-PATTERN-SOLUTION")
    refs = [ev, "P005-CONCEPT-SEQUENCE", "P005-GUIDE-SOURCE-CROSSCHECK", REVISION_EVIDENCE]
    case_bytes = CASE_PATH.read_bytes()
    assert hashlib.sha256(case_bytes).hexdigest() == CASE_FILE_HASH
    corpus = json.loads(case_bytes)
    cases = corpus["cases"]
    corpus_hash = digest(cases)
    assert corpus_hash == "b1e33add46660c201a2d1fc4431f228edc5eaa831baf2a5f9e666da19f088b76"
    context = {"corpusHash": corpus_hash, "modelHash": None,
               "rulesHash": digest(state["plan"]["rules"]), "featureSchema": corpus["schemaVersion"]}
    rt.production_context(WORK, context)
    dimensions = ["prerequisite_missing", "orphan_output", "unmotivated_operation",
                  "broken_derivation", "term_semantics_missing", "math_render_omission"]
    pattern_refs = submit(rt, PATTERN, {"case.retrieve": {"request": {
        "cache": str(args.out.parent / "p005-local-encoder"),
        "encoder": {"local_only": True}, "query": "三角比の前提 辺の役割 公式の導出 正答後の引継ぎ 表の開示",
        "cases": cases, "scope": {"subject": "math", "mode": "textbook", "dimensions": dimensions},
    }}}, {
        "pattern_id": "一問ずつの導出と応用",
        "applicability": ["関係を導く14〜17", "条件・図から比を選ぶ18〜20", "関係を組み合わせる21"],
        "non_applicability": ["入力式7問に選択式の文字列一致を適用しない", "未回答の表の強調を先に出さない", "過去事例を本教材の不具合とみなさない"],
        "unknowns": [],
        "case_dispositions": [
            {"id": "N07-USER-F01", "disposition": "APPLY", "reason": "15Aの三平方と平方表記を15Bより先に説明する。"},
            {"id": "N07-USER-F02", "disposition": "APPLY", "reason": "18Aの二距離を18B、20Aの近似値を20Bへ引き継ぐ。"},
            {"id": "N07-USER-F03", "disposition": "APPLY", "reason": "15Aで斜辺の平方を選ぶ理由と、18Aで水平距離を求める理由を示す。"},
            {"id": "N07-USER-F04", "disposition": "APPLY", "reason": "19の大小の直角三角形を分け、同じ辺BCの役割を引き継ぐ。"},
            {"id": "N07-USER-F05", "disposition": "APPLY", "reason": "17Aで基準角と対辺・底辺の対応を明示する。"},
            {"id": "N07-USER-F06", "disposition": "APPLY", "reason": "18の角弧と正接、20の角弧と表を図・本文・読み上げで照合する。"},
        ],
    }, refs)
    pattern_out = rt.store.get(rt.store.get(pattern_refs[0])["output"])
    assert pattern_out.get("retrievalMode") == "SCOPED_CATALOG"
    case_ids = [hit["id"] for hit in pattern_out["hits"]]
    assert {f"N07-USER-F{i:02}" for i in range(1,7)} <= set(case_ids)

    complete = [
        "正弦と余弦の商を辺の定義に戻して正接を得る。",
        "三平方を斜辺の平方で割り、さらに余弦の平方で割る。",
        "鋭角の正値条件で平方根を選び、残る比を計算する。",
        "補角ではなく余角であり、斜辺を保ったまま対辺と底辺を替える。",
        "AC=5x、DC=3x/2の差を6としてBC=12/7。",
        "角CBD=90°−A。BC=c sin A、CD=c sin A cos A、BD=c sin² A。",
        "291/292の近似値と三行の正弦を比べ、約85°。",
        "sin A=2√2/3、tan A=2√2、余角の余弦も2√2/3、余角の正接は√2/4。",
    ]
    prerequisites = ["直角三角形の三角比", "三平方の定理", "三角形の内角和", "分数の計算", "三角比表"]
    reasons = ["辺の比の定義", "鋭角では余弦が正で割れる", "鋭角では正弦・余弦・正接が正", "AとBの和は90°",
               "A・D・Cが一直線", "大小の直角三角形でBCの役割が変わる", "差の絶対値が最小の行を選ぶ", "余角で辺の役割を交換する"]
    argument = {"kind": "argument", "claim": "相互関係と余角を導き、画面14〜21の7題を解ける。",
                "assumptions": prerequisites, "sourceRefs": refs,
                "steps": [{"statement": s, "basisRefs": [why], "dependsOn": []}
                          for s, why in zip(complete, reasons, strict=True)]}
    submit(rt, SOLUTION, {"math.solve": argument, "math.verify": argument}, {
        "complete_steps": complete, "reasons": reasons, "prerequisites": prerequisites,
        "conclusion": "7題を確認。求める量を図や既知の関係に対応させ、24問へ展開する。",
        "math_evidence": refs, "proofStatus": "AI_ARGUMENT_REVIEWED", "formalProof": False,
    }, refs)
    after = rt.store.events()
    assert after[:len(before)] == before
    nxt = rt.next(WORK)
    (args.out / "events").mkdir(parents=True)
    (args.out / "artifacts").mkdir()
    for event in after[len(before):]:
        name = f"{event['seq']:08d}-{event['id']}.json"
        shutil.copyfile(args.store / "events" / name, args.out / "events" / name)
    for artifact in set((args.store / "artifacts").glob("*.json")) - before_artifacts:
        shutil.copyfile(artifact, args.out / "artifacts" / artifact.name)
    summary = {"work": WORK, "pattern": "PASS", "solution": "PASS", "priorHead": CONCEPT_HEAD,
               "head": rt.store.head, "eventCount": len(after), "candidate": REVISED_SHA,
               "catalogCaseIds": case_ids, "retrieval": pattern_out["retrievalMode"],
               "nextStatus": nxt["status"], "nextNode": nxt.get("task", {}).get("node", {}).get("id")}
    (args.out / "p005-pattern-solution-result.json").write_text(json.dumps(summary, indent=2)+"\n", encoding="utf-8")
    print(json.dumps(summary))

if __name__ == "__main__":
    main()
