"""Refresh P-005 design receipts and bind the review target."""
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

PATTERN_HEAD = "565cac335f4ceb030e4c53877c2cf61d143006bb6635c645b328d0427247b37b"
PACKET_SHA = "66b61f1034ef2ba57c9061b88e3841014a8c6039544f46caef74643e84933ec9"
NODE = "C05_DESIGN@A4-A5"

def follow_up(rt, node, inputs, prior, keys):
    refs = prior["evidence_refs"]
    submit(rt, node, inputs, {key: prior[key] for key in keys}, refs)

def refresh(rt, artifact, coverage, scratch):
    case_bytes = CASE_PATH.read_bytes()
    assert hashlib.sha256(case_bytes).hexdigest() == CASE_FILE_HASH
    corpus = json.loads(case_bytes)
    cases = corpus["cases"]
    assert rt.state(WORK)["production_context"]["corpusHash"] == "b1e33add46660c201a2d1fc4431f228edc5eaa831baf2a5f9e666da19f088b76"
    concept = json.loads((FOLDER / "P005_CONCEPT_SEQUENCE.json").read_bytes())
    symbols = [{"id": key, "definitionRef": definition, "scope": "第1節・既習と導入"}
               for key, definition in concept["origins"].items()]
    symbols += [{"id": key, "definitionRef": f"改訂台本 {key}", "scope": "画面14〜21"} for key in concept["depends"]]
    old_math = [rt.store.get(ref) for ref in artifact[SOLUTION]["capability_receipts"]]
    old_argument = rt.store.get(next(r["output"] for r in old_math if r["capability"] == "math.solve"))["argument"]
    checks()
    configurations = [
        ("C01_SOURCE@A4-A5", {"source.fixed": {}, "source.import": {}, "source.coverage": coverage},
         ["source_inventory", "source_versions", "unknowns"]),
        ("C02_CONCEPT@A4-A5", {"source.coverage": coverage, "knowledge.ledger": {"symbols": symbols}},
         ["learning_goal", "concept_dependencies", "organization_reason"]),
        (PATTERN, {"case.retrieve": {"request": {
            "cache": str(scratch / "p005-local-encoder"), "encoder": {"local_only": True},
            "query": "三角比の前提 辺の役割 公式の導出 正答後の引継ぎ 表の開示",
            "cases": cases, "scope": {"subject": "math", "mode": "textbook", "dimensions": [
                "prerequisite_missing", "orphan_output", "unmotivated_operation", "broken_derivation",
                "term_semantics_missing", "math_render_omission"]},
         }}}, ["pattern_id", "applicability", "non_applicability", "unknowns", "case_dispositions"]),
        (SOLUTION, {"math.solve": old_argument, "math.verify": old_argument},
         ["complete_steps", "reasons", "prerequisites", "conclusion", "math_evidence", "proofStatus", "formalProof"]),
    ]
    for node in ("S00_RECOVER", "S01_ROUTE"):
        if rt.next(WORK).get("task", {}).get("node", {}).get("id") == node:
            rt.execute(WORK, node)
    for node, inputs, keys in configurations:
        follow_up(rt, node, inputs, artifact[node], keys)

def main():
    from capabilities import run_capability
    from copy import deepcopy
    from team_transport import bind_target
    from P005_SOURCE_PREFLIGHT import prepare

    parser = argparse.ArgumentParser()
    for arg in ("store", "screen20", "guide", "concept", "pattern", "out"):
        parser.add_argument("--" + arg, required=True, type=Path)
    args = parser.parse_args()
    assert Runtime(args.store, ROOT).store.head == PRIOR_HEAD
    restore_events(args.screen20, args.store / "events")
    assert Runtime(args.store, ROOT).store.head == REVISED_HEAD
    for where, expected in [(args.guide, SOURCE_HEAD), (args.concept, CONCEPT_HEAD), (args.pattern, PATTERN_HEAD)]:
        restore_artifacts(where, args.store)
        assert Runtime(args.store, ROOT).store.head == expected
    rt = Runtime(args.store, ROOT)
    before = rt.store.events()
    before_artifacts = set((args.store / "artifacts").glob("*.json"))
    assert rt.store.head == PATTERN_HEAD and len(before) == 437
    state = rt.state(WORK)
    previous = {node: rt.store.get(row["artifact"]) for node, row in state["results"].items() if node.startswith("C0")}
    coverage = prepare(FOLDER / "P005_FORMAL_REVIEW_PACKET.json", [FOLDER])
    refresh(rt, previous, coverage, args.out.parent)
    assert rt.next(WORK)["task"]["node"]["id"] == NODE
    state = rt.state(WORK)
    old_result_refs = {node: row["artifact"] for node, row in state["results"].items()}

    proposal = FOLDER / "P005_REVIEW_PROPOSAL.md"
    packet_file = FOLDER / "P005_DESIGN_PACKET.json"
    hashes = {path.as_posix(): hashlib.sha256(path.read_bytes()).hexdigest() for path in (proposal, packet_file)}
    assert hashes[packet_file.as_posix()] == PACKET_SHA
    packet = json.loads(packet_file.read_bytes())
    assert hashes[proposal.as_posix()] == packet["proposalSha256"]
    assert packet["baseProposalSha256"] == REVISED_SHA
    assert [n["id"] for n in packet["ir"]["nodes"]] == [n["id"] for n in coverage["nodes"]]
    assert sum(n["interaction"].get("input") is not None for n in packet["ir"]["nodes"]) == 7
    assert packet["table"]["showAt"] == "20B-entry" and packet["table"]["showDifferencesAndEmphasisAt"] == "20B-correct"

    plan = deepcopy(state["plan"])
    plan["proposal"] = {**plan["proposal"], "hash": packet["proposalSha256"],
                        "contentDesignHash": packet["irHash"], "reviewPacketSHA256": PACKET_SHA}
    plan["approval_bundles"][0].update(proposal_hash=packet["proposalSha256"], content_hash=packet["irHash"])
    rt.revise(WORK, plan)
    task = rt.next(WORK)["task"]
    assert task["node"]["id"] == NODE

    source_url = f'https://github.com/{os.environ["GITHUB_REPOSITORY"]}/blob/{os.environ["GITHUB_SHA"]}'
    refs = [rt.evidence(WORK, "file", {"path": path, "sha256": value}, source_ref=f"{source_url}/{path}",
               verification_level="local_execution") for path, value in hashes.items()]
    refs += ["P005-GUIDE-SOURCE-CROSSCHECK", "P005-CONCEPT-SEQUENCE", "P005-PATTERN-SOLUTION"]
    ir = packet["ir"]
    learning = {"solution": [{"id": n["id"], "goal": n["goal"], "inputFacts": n["requires"], "outputFacts": n["produces"],
                  "operation": n["operation"], "basisRefs": n["sourceRefs"], "nextUseIds": n["operation"]["nextUseIds"],
                  "repeated": False, "knownRule": False} for n in ir["nodes"]],
                "knowledge": ir["initialFacts"]}
    inputs = {
        "teaching.plan": learning, "step.plan": learning, "blank.plan": {"nodes": ir["nodes"]},
        "prose.compose": ir, "text.verify": ir, "figure.verify": {"figures": packet["figures"]}, "ir.verify": ir,
        "source.audit": {"coverage": coverage["coverage"], "sourceBlocks": coverage["blocks"], "candidate": ir},
        "novice.audit": {"ir": ir},
    }
    assert list(inputs) == task["node"]["capability_requests"]
    receipts = {name: run_capability(rt, WORK, task["node"], name, payload) for name, payload in inputs.items()}
    assert all(rt.store.get(ref)["status"] in ("PASS", "NEEDS_AI_REVIEW") for ref in receipts.values())
    assert rt.store.get(rt.store.get(receipts["ir.verify"])["output"])["irHash"] == packet["irHash"]

    targets = {
        "design": bind_target(rt, WORK, NODE, "design", [receipts["ir.verify"], receipts["source.audit"]],
                        refs, {"ir": packet["irHash"], "copy": packet["proposalSha256"], "packet": PACKET_SHA}),
        "render": bind_target(rt, WORK, NODE, "render", [receipts["figure.verify"], receipts["novice.audit"]],
                        refs, {"display": PACKET_SHA, "packet": PACKET_SHA}),
    }
    assert {node: row["artifact"] for node, row in rt.state(WORK)["results"].items()} == old_result_refs
    after = rt.store.events()
    assert after[:len(before)] == before
    assert not rt.state(WORK)["claims"]
    out_events, out_artifacts = args.out / "events", args.out / "artifacts"
    out_events.mkdir(parents=True)
    out_artifacts.mkdir()
    for event in after[len(before):]:
        name = f"{event['seq']:08d}-{event['id']}.json"
        shutil.copyfile(args.store / "events" / name, out_events / name)
    for artifact in set((args.store / "artifacts").glob("*.json")) - before_artifacts:
        shutil.copyfile(artifact, out_artifacts / artifact.name)
    summary = {"work": WORK, "node": NODE, "head": rt.store.head, "priorHead": PATTERN_HEAD,
               "previousEventCount": len(before), "eventCount": len(after), "packetSHA256": PACKET_SHA,
               "inputHash": task["input_hash"], "sourceSHA": task["source_sha"], "hashes": hashes,
               "nativeEvidence": refs, "receipts": receipts,
               "targetManifestRefs": {facet: v["targetManifestRef"] for facet, v in targets.items()}}
    (args.out / "p005-design-targets.json").write_text(json.dumps(summary, indent=2)+"\n", encoding="utf-8")
    print(json.dumps(summary))

if __name__ == "__main__":
    main()
