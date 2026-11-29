"""Submit the source-bound concept, precedent, and argument reviews for A1."""

import argparse
from hashlib import sha256
import json
from pathlib import Path
import sys


WORK = "W-MATH-GEOMETRY-A1-20261130"
CASES = "work/items/W-GOV-010-learning-production-workflow/redesign/implementation"


def read(path):
    return json.loads(path.read_bytes())


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", type=Path, required=True)
    parser.add_argument("--store", type=Path, required=True)
    parser.add_argument("--knowledge", type=Path, required=True)
    parser.add_argument("--argument", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    args.root = args.root.resolve()
    sys.path[:0] = [str(args.root / "workflow"), str(args.root)]
    from capabilities import run_stage
    from runtime import Runtime
    from tools.textbook.corpus.core import digest as corpus_digest

    rt = Runtime(args.store, args.root)
    assert rt.store.head == "1525b0e1757ed7fbf817736a9356d34757904cb04785ac574b24c3696ad00321"
    state = rt.state(WORK)
    assert state["results"]["C01_SOURCE@A1"]["verdict"] == "PASS"
    index_path, = state["plan"]["blocks"][0]["sources"]
    index = read(args.root / index_path)
    source_result = rt.store.get(state["results"]["C01_SOURCE@A1"]["artifact"])
    source_evidence, = source_result["evidence_refs"]
    knowledge = read(args.knowledge)
    argument = read(args.argument)
    graph = knowledge["conceptDependencies"]
    definitions = {row["id"]: row["definitionRef"] for row in knowledge["symbols"]}
    available = set()
    for number, row in enumerate(graph, 1):
        assert row["node"] == f"A1-{number:02}"
        assert set(row["requires"]) <= available
        assert available.isdisjoint(row["produces"])
        assert all(definitions[term] == row["node"] for term in row["produces"])
        available.update(row["produces"])
    assert available == definitions.keys() and len(available) == 11

    def run(node, inputs, decision, evidence, analysis):
        assert rt.next(WORK)["task"]["node"]["id"] == node
        receipts = run_stage(rt, WORK, inputs)
        assert receipts["node"] == node and receipts["status"] == "NEEDS_REVIEW"
        outputs = [rt.store.get(rt.store.get(ref)["output"]) for ref in receipts["receipts"]]
        assert all(row["status"] in ("PASS", "NEEDS_AI_REVIEW") for row in outputs)
        request = receipts["aiRequest"]
        if callable(decision):
            decision = decision(outputs)
        rt.submit(WORK, node, receipts["claimToken"], {
            **decision, "verdict": "PASS", "evidence_refs": evidence,
            "capability_receipts": receipts["receipts"],
            "aiReview": {
                "requestHash": request["requestHash"], "inputHash": request["task"]["input_hash"],
                "reviewer": "/root", "evidence": analysis,
            },
        })
        checkpoint = rt.next(WORK)
        (args.out.parent / f"after-{node.split('@')[0]}.json").write_text(
            json.dumps(checkpoint, ensure_ascii=False, indent=2) + "\n", encoding="utf-8",
        )

    run("C02_CONCEPT@A1", {
        "source.coverage": {key: index[key] for key in ("blocks", "coverage", "nodes")},
        "knowledge.ledger": {"symbols": knowledge["symbols"]},
    }, {
        "learning_goal": knowledge["learningGoal"], "concept_dependencies": graph,
        "organization_reason": knowledge["organizationReason"],
    }, [source_evidence], [
        "Guide pp.132–133 and A1: establish reference angle, corresponding sides and scale before naming the ratios.",
        "All eleven defined terms are introduced before a later stage requires them. The three ratios are defined on screen 5 and used on screens 6–8.",
    ])

    catalog_path = f"{CASES}/CURATED_CASES.json"
    catalog = read(args.root / catalog_path)
    model = read(args.root / CASES / "MODEL_OFFLINE.json")
    assert catalog["hash"] == corpus_digest(catalog["cases"])
    assert model["status"] == "OFFLINE_ONLY" and model["advisoryEligible"] is False
    rules_hash = sha256((args.root / "subjects/mathematics/textbook/SPEC.md").read_bytes()).hexdigest()
    rt.production_context(WORK, {
        "corpusHash": catalog["hash"], "modelHash": model["modelHash"],
        "rulesHash": rules_hash, "featureSchema": model["featureSchema"],
    })
    source_sha = state["plan"]["source_sha"]
    case_evidence = rt.evidence(WORK, "file", {
        "path": catalog_path, "sha256": sha256((args.root / catalog_path).read_bytes()).hexdigest(),
    }, source_ref=f"https://github.com/rrikunagasige-dot/kyotsu-step-web/blob/{source_sha}/{catalog_path}",
        verification_level="local_execution")
    dispositions = {
        "N07-USER-F01": "Keep each prior fact visible before using it. Apply to the scale at A1-03 and the definitions at A1-05.",
        "N07-USER-F02": "Keep 6 m attached to DE and its derivation. Apply to feedback at A1-03.",
        "N07-USER-F03": "Explain why the same multiplier is used before the calculation. Apply to A1-03 and A1-04.",
        "N07-USER-F04": "Keep both transformations in the same reasoning sequence. Apply to the ratio comparison at A1-04.",
        "N07-USER-F05": "Identify side roles before giving their names and immediately apply the ratios. Apply to A1-05–08.",
        "N07-USER-F06": "Check the three labeled mathematical expressions and radicals at every target width.",
    }
    layout_dispositions = {
        "n07-layout-relation": "Use this case in the four-width inspection to keep each ratio label and its value together.",
        "n07-layout-positive": "The approval is specific to the N07 layout; it does not approve the A1 screen.",
        "first-title-layout-positive": "The approval covers the first title's layout. A1 still needs its own learner-visible inspection.",
    }

    def precedent(outputs):
        result, = outputs
        assert result["retrievalMode"] == "SCOPED_CATALOG" and not result["ranked"] and not result["modelRan"]
        reasons = {**dispositions, **layout_dispositions}
        assert set(reasons) == {row["id"] for row in result["hits"]}
        decisions = [
            {"id": id, "reason": reason, "disposition": "OUT_OF_SCOPE" if id.endswith("-positive") else "APPLY"}
            for id, reason in reasons.items()
        ]
        return {
            "pattern_id": "A1-source-first-definition-then-rotated-examples",
            "applicability": dispositions,
            "non_applicability": "The N07 algebra operations, graph layout, and correctness decisions are specific to their source problems. The case catalog informs the learner checks and does not adjudicate A1.",
            "unknowns": [],
            "case_dispositions": decisions,
        }

    run("C03_PATTERN@A1", {"case.retrieve": {"request": {
        "cache": str(args.out.parent / "offline-encoder"),
        "encoder": {"local_only": True}, "corpusHash": catalog["hash"], "cases": catalog["cases"],
        "query": "Reference angle, scale-factor motivation, ratio comparison, visible side roles, labeled formulas.",
        "scope": {"subject": "math", "mode": "textbook"}, "dimension": "meaning",
    }}}, precedent, [source_evidence, case_evidence], [
        "The fixed public catalog was read in its own subject and mode; six prior findings were carried over as specific inspection points.",
        "Prior algebra content and model scores do not determine the trigonometry design.",
    ])

    run("C04_SOLUTION@A1", {"math.solve": argument, "math.verify": argument}, {
        "complete_steps": argument["steps"], "reasons": [step["basisRefs"] for step in argument["steps"]],
        "prerequisites": argument["assumptions"], "conclusion": argument["claim"],
        "math_evidence": [
            "Two equal angles give similarity. The side pairs are AB↔AD, BC↔DE, AC↔AE.",
            "The positive common scale cancels in each of a/c, b/c, a/b.",
            "For every example BC is opposite A, AC is adjacent, and AB is opposite the right angle at C. The nine ratios follow by substitution.",
        ],
        "proofStatus": "AI_ARGUMENT_REVIEWED", "formalProof": False,
    }, [source_evidence], [
        "Independent local exact arithmetic checked three scale cancellations, three right angles, and nine example values against the ratio choice answers.",
        "The reasoning follows the source and the stated assumptions. The formal math service returns an argument for meaning review.",
    ])
    result = rt.next(WORK)
    assert result["status"] == "READY" and result["task"]["node"]["id"] == "C05_DESIGN@A1"
    args.out.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
