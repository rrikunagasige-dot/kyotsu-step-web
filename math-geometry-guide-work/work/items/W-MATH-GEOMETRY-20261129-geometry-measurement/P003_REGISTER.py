"""Register approved P-003 and check sources, learning order, and mathematics."""
import argparse
from hashlib import sha256
import json
import math
from pathlib import Path
import sys

WORK = "W-MATH-GEOMETRY-A2-A3-20261130"
PARENT = "W-MATH-GEOMETRY-A1-RELEASE-20261130"
PARENT_HEAD = "7980c477e54a512a4c9d0c3f08efac7a4137a469ad25aebb116a49890e2a6018"
SOURCE = "1cda013f26c20bb5645e2d1fb8cf223f5bcf7c68"
UNIT = "acute-trig-9-13"
BLOCK = "A2-A3"
CASES = "work/items/W-GOV-010-learning-production-workflow/redesign/implementation/CURATED_CASES.json"


def read(path):
    return json.loads(path.read_bytes())


def main():
    cli = argparse.ArgumentParser()
    for name in ("root", "store", "out"):
        cli.add_argument("--" + name, type=Path, required=True)
    cli.add_argument("--record-dir", required=True)
    cli.add_argument("--records-ref", required=True)
    args = cli.parse_args()
    root = args.root.resolve()
    sys.path[:0] = [str(root / "workflow"), str(root)]
    from capabilities import run_stage
    from contracts import manifest
    from runtime import Runtime
    from tools.textbook.corpus.core import digest as corpus_digest

    rt = Runtime(args.store, root)
    assert rt.store.head == PARENT_HEAD
    parent = rt.state(PARENT)
    assert parent["closed"] and parent["candidate_sha"] == SOURCE
    assert parent["results"]["G3_FINAL@acute-trig-a1"]["verdict"] == "PASS"
    folder = args.record_dir
    paths = [f"{folder}/P-003_A2_A3_COPY.md", f"{folder}/P003_SOURCE_COVERAGE.json"]
    proposal_path, index_path = paths
    index = read(root / index_path)
    assert sha256((root / proposal_path).read_bytes()).hexdigest() == index["proposalSha256"]
    assert len(index["nodes"]) == 13 and {row["screen"] for row in index["nodes"]} == {9, 10, 11, 12, 13}
    assert all(len(set(n["choices"])) == 3 and n["choices"].count(n["answer"]) == 1 for n in index["nodes"])
    rules = parent["plan"]["rules"]
    retained = {key: parent["candidate_manifest"][key] for key in parent["plan"]["scope"]["paths"]}
    protected = {**manifest(root, rules), **manifest(root, retained)}
    assert protected == {**rules, **retained}
    wanted = {"id": "P-003", "hash": index["proposalSha256"]}
    plan = {
        "work_id": WORK, "parent_work": PARENT, "profile": "material", "command": "CMD-WORK-002",
        "subject": "math", "mode": "textbook", "workflow_version": "production/2",
        "source_sha": SOURCE, "rules": rules, "proposal": wanted,
        "scope": {"paths": paths, "preserve": list(protected)},
        "source_manifest": manifest(root, paths), "protected_manifest": protected,
        "agent_team": read(root / "governance/TEAM_POLICY.json")["default_policy"],
        "blocks": [{"id": BLOCK, "release_unit": UNIT, "sources": [index_path],
                    "output_paths": paths, "change_facets": ["math", "design", "render"]}],
        "release_units": [{"id": UNIT, "block_ids": [BLOCK]}],
        "review_scope": {"start": "C01_SOURCE", "through": "C05_DESIGN"},
    }
    rt.open(plan)
    rt.user(WORK, "continue", "画面9〜13の制作案を承認する", wanted["hash"],
            "request_user_input_async/call_734d3c6e14ca45d3a482c7a38ca5ae9d/question/0",
            release_unit=UNIT, event_id="P003-FORMAL-DESIGN-REVIEW-20261130")
    rt.user(WORK, "priority_override", "4ファイルの掲載と並行審査を承認する", wanted["hash"],
            "request_user_input_async/call_8d4c06a548e144f688859f7a189b556e/question/0",
            release_unit=UNIT, event_id="P003-DESIGN-ONLY-PARALLEL-AUTHORIZATION-20261130")
    for node in ("S00_RECOVER", "S01_ROUTE"):
        assert rt.next(WORK)["task"]["node"]["id"] == node
        rt.execute(WORK, node)
    proofs = []
    for path in paths:
        proofs.append(rt.evidence(WORK, "file", {"path": path, "sha256": plan["source_manifest"][path]},
                                  source_ref=f"https://github.com/rrikunagasige-dot/kyotsu-step-web/blob/{args.records_ref}/{path}",
                                  verification_level="local_execution"))
    coverage = {key: index[key] for key in ("blocks", "coverage", "nodes")}

    def submit(stage, inputs, fields, evidence):
        result = run_stage(rt, WORK, inputs)
        assert result["node"] == stage + "@" + BLOCK
        assert all(rt.store.get(ref)["status"] in ("PASS", "NEEDS_AI_REVIEW") for ref in result["receipts"])
        request = result["aiRequest"]
        rt.submit(WORK, result["node"], result["claimToken"], {
            "verdict": "PASS", "evidence_refs": evidence, "capability_receipts": result["receipts"],
            "aiReview": {"requestHash": request["requestHash"], "inputHash": request["task"]["input_hash"],
                         "reviewer": "/root", "evidence": evidence}, **fields,
        })

    submit("C01_SOURCE", {"source.fixed": {}, "source.import": {}, "source.coverage": coverage}, {
        "source_inventory": index["blocks"], "source_versions": {
            "plan_commit": SOURCE, "proposal_sha256": index["proposalSha256"],
            "guide_sha256": index["guideSha256"], "source_index_sha256": plan["source_manifest"][index_path],
        }, "unknowns": [],
    }, proofs)

    learning = [
        {"screen": 9, "requires": ["right-triangle-ratios", "pythagorean-theorem"], "produces": ["special-angle-ratios"]},
        {"screen": 10, "requires": ["right-triangle-ratios", "decimal-approximation"], "produces": ["table-direct", "table-inverse"]},
        {"screen": 11, "requires": ["table-direct", "right-triangle-ratios"], "produces": ["horizontal-distance"]},
        {"screen": 12, "requires": ["table-direct", "horizontal-distance", "parallel-angle-equality"], "produces": ["depression-angle", "elevation-angle"]},
        {"screen": 13, "requires": ["table-inverse", "right-triangle-ratios"], "produces": ["percent-grade"]},
    ]
    definitions = {
        "right-triangle-ratios": "A1", "pythagorean-theorem": "prior", "decimal-approximation": "prior",
        "parallel-angle-equality": "prior", "special-angle-ratios": "09", "table-direct": "10",
        "table-inverse": "10", "horizontal-distance": "11", "depression-angle": "12",
        "elevation-angle": "12", "percent-grade": "13",
    }
    known = {key for key, value in definitions.items() if value in ("A1", "prior")}
    for record in learning:
        assert set(record["requires"]) <= known and known.isdisjoint(record["produces"])
        known.update(record["produces"])
    assert known == set(definitions)
    symbols = [{"id": key, "scope": BLOCK, "definitionRef": f"{proposal_path}#{value}"}
               for key, value in definitions.items()]
    submit("C02_CONCEPT", {"source.coverage": coverage, "knowledge.ledger": {"symbols": symbols}}, {
        "learning_goal": "Derive special-angle ratios, read tables in both directions, and select ratios for measurement.",
        "concept_dependencies": learning,
        "organization_reason": "Extend the known side roles, then require choosing and interpreting ratios in actual problems.",
    }, proofs)

    context = parent["production_context"]
    catalog = read(root / CASES)
    assert context["corpusHash"] == catalog["hash"] == corpus_digest(catalog["cases"])
    rt.production_context(WORK, context)
    case_ref = rt.evidence(WORK, "file", {"path": CASES, "sha256": manifest(root, [CASES])[CASES]},
                           source_ref=f"https://github.com/rrikunagasige-dot/kyotsu-step-web/blob/{SOURCE}/{CASES}",
                           verification_level="local_execution")
    previous_pattern = rt.store.get(parent["results"]["C03_PATTERN@A1"]["artifact"])
    retrieval = run_stage(rt, WORK, {"case.retrieve": {"request": {
        "cache": str(args.out.parent / "offline-encoder"), "encoder": {"local_only": True},
        "cases": catalog["cases"], "corpusHash": catalog["hash"],
        "query": "Known side roles, one learner decision, phase-specific visual reveal, exercise feedback.",
        "scope": {"subject": "math", "mode": "textbook"}, "dimension": "meaning",
    }}})
    receipt, = retrieval["receipts"]
    selection = rt.store.get(rt.store.get(receipt)["output"])
    reasons = {
      "N07-USER-F01": "Screen 9 keeps side lengths available before computing the ratio; screens 10 and 13 show the relevant table before each decision.",
      "N07-USER-F02": "Screen 11 connects 98 m with the horizontal segment; screen 12 connects 60.2 m with CA and its equation.",
      "N07-USER-F03": "Screen 12 establishes why the ground angle is 14° before substituting it into the tangent equation.",
      "N07-USER-F04": "Screen 13 keeps the 0.20 ratio visible while comparing the neighboring table entries.",
      "N07-USER-F05": "Screens 9 and 11–13 use side roles relative to the reference angle before selecting the ratio.",
      "N07-USER-F06": "Inspect table columns and angle-dependent ratio labels at 320, 390, 430 and 1440 px during implementation.",
      "n07-layout-relation": "Maintain the angle, column title and value relationship in the table even at narrow widths.",
      "n07-layout-positive": "The prior judgment is about N07; P-003 requires its own design and later browser evidence.",
      "first-title-layout-positive": "The prior judgment is about another title; A2–A3 need their own learner-visible evidence."
    }
    assert set(reasons) == {row["id"] for row in previous_pattern["case_dispositions"]}
    dispositions = [{**row, "reason": reasons[row["id"]]} for row in previous_pattern["case_dispositions"]]
    assert selection["status"] == "PASS" and selection["retrievalMode"] == "SCOPED_CATALOG"
    assert not selection["ranked"] and not selection["modelRan"]
    assert {hit["id"] for hit in selection["hits"]} == {row["id"] for row in dispositions}
    request = retrieval["aiRequest"]
    rt.submit(WORK, "C03_PATTERN@" + BLOCK, retrieval["claimToken"], {
        "verdict": "PASS", "pattern_id": "known-side-roles-then-table-and-measurement",
        "applicability": ["One visible decision per stage", "Use the underlying side roles and show reasoning after answering"],
        "non_applicability": ["Keep comparison tables and measurement geometry specific to this lesson"],
        "unknowns": [], "case_dispositions": dispositions, "evidence_refs": [*proofs, case_ref],
        "capability_receipts": retrieval["receipts"], "aiReview": {
            "requestHash": request["requestHash"], "inputHash": request["task"]["input_hash"],
            "reviewer": "/root", "evidence": [case_ref, proofs[0]],
        },
    })

    basis = {row["id"] for row in index["blocks"]}
    solutions = [
        ("special-angles", "Compute heights and hypotenuse by Pythagoras, then take the ratios with respect to each angle."),
        ("table-question-2", "Read the exact displayed row/column intersection to get 0.9397, 0.8910 and 1.1918."),
        ("table-question-3", "Minimize the absolute difference using the rounded table entries to get 23°, 58° and 8°."),
        ("measurement-question-4", "Adjacent=100 cos10°, about 98.48 m, hence 98 m."),
        ("depression-question-5", "By parallel horizontal lines the ground angle is 14°; 15/tan14°=15 tan76°, about 60.2 m."),
        ("grade-question-6", "The rise divided by horizontal run is 0.20; the nearest listed tangent is for 11°."),
    ]
    assert {key for key, _ in solutions} == basis
    trig = lambda fn, deg: fn(math.radians(deg))
    assert [round(trig(fn, deg), 4) for fn, deg in [(math.cos,20),(math.sin,63),(math.tan,50)]] == [.9397,.8910,1.1918]
    closest = lambda fn, x, angles: min(angles, key=lambda deg: abs(x - round(trig(fn, deg), 4)))
    assert closest(math.sin,.39,[22,23,24]) == 23
    assert closest(math.cos,.53,[57,58,59]) == 58
    assert closest(math.tan,.14,[7,8,9]) == 8
    assert closest(math.tan,.20,[10,11,12]) == 11
    assert round(100*trig(math.cos,10)) == 98
    assert round(15/trig(math.tan,14), 1) == 60.2 and math.isclose(1/trig(math.tan,14), trig(math.tan,76))
    steps = [{"id": str(i), "statement": text, "basisRefs": [key], "dependsOn": []}
             for i, (key, text) in enumerate(solutions, 1)]
    argument = {"kind": "argument", "claim": "P-003 ratio, lookup, and measurement results",
                "assumptions": ["right triangles, acute reference angles, and stated rounding"],
                "sourceRefs": sorted(basis), "steps": steps}
    submit("C04_SOLUTION", {"math.solve": argument, "math.verify": argument}, {
        "complete_steps": steps, "reasons": [text for _, text in solutions],
        "prerequisites": argument["assumptions"], "conclusion": argument["claim"],
        "math_evidence": proofs, "proofStatus": "AI_ARGUMENT_REVIEWED", "formalProof": False,
    }, proofs)
    result = rt.next(WORK)
    assert result["status"] == "READY" and result["task"]["node"]["id"] == "C05_DESIGN@" + BLOCK
    assert rt.state(PARENT) == parent
    args.out.write_text(json.dumps({
        "work": WORK, "source": SOURCE, "head": rt.store.head, "parentWork": PARENT,
        "screens": [9, 10, 11, 12, 13], "decisionCount": len(index["nodes"]), "next": result,
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
