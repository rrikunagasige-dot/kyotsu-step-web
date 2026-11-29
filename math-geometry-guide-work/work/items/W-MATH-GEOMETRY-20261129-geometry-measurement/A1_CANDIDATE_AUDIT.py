"""Record the A1 learner-path audit and the candidate's distribution hold."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import sys


def read(path):
    return json.loads(path.read_bytes())


def main():
    cli = argparse.ArgumentParser()
    for name in ("root", "store", "proof", "record", "out"):
        cli.add_argument("--" + name, type=Path, required=True)
    args = cli.parse_args()
    root = args.root.resolve()
    sys.path.insert(0, str(root / "workflow"))
    from capabilities import run_stage
    from runtime import Runtime

    proof = read(args.proof)
    record = read(args.record)
    work = proof["work"]
    rt = Runtime(args.store, root)
    assert rt.store.head == proof["head"] == record["inputHead"]
    state = rt.state(work)
    source = state["candidate_sha"]
    assert source == proof["candidate"] == record["sourceSHA"]
    assert rt.next(work)["task"]["input_hash"] == record["semanticInputHash"]
    before = rt.state(proof["parentWork"])

    block, = state["plan"]["blocks"]
    index_path, = block["sources"]
    index = read(root / index_path)
    design_path = root / Path(index_path).with_name("A1_DESIGN_PACKET_P002.json")
    ir = read(design_path)["ir"]
    assert sha256(design_path.read_bytes()).hexdigest() == record["packetSHA256"]
    assert [node["id"] for node in ir["nodes"]] == record["learnerChecks"]["screens"]
    application = proof["applicationEvidence"]
    browser = proof["browserEvidence"]
    screens = record["learnerChecks"]
    assert screens["widths"] == state["evidence"][browser]["data"]["checks"]["widths"]
    assert len(proof["outputRefs"]) == 2
    semantic = rt.evidence(work, "check", {
        "status": "PASS", "source_sha": source, "checks": screens,
    }, source_ref=record["browserRun"], verification_level="tool_result_transcribed")
    source_refs = rt.store.get(state["results"]["C01_SOURCE@A1"]["artifact"])["evidence_refs"]
    witnesses = [*source_refs, application, browser, semantic]

    def finish(expected, inputs, evidence, fields):
        run = run_stage(rt, work, inputs)
        request = run["aiRequest"]
        assert run["node"] == expected
        assert all(
            rt.store.get(ref)["status"] in ("PASS", "NEEDS_AI_REVIEW")
            for ref in run["receipts"]
        )
        rt.submit(work, expected, run["claimToken"], {
            **fields, "evidence_refs": evidence, "capability_receipts": run["receipts"],
            "aiReview": {
                "requestHash": request["requestHash"],
                "inputHash": request["task"]["input_hash"],
                "reviewer": "/root", "evidence": [*evidence, *proof["outputRefs"]],
            },
        })


    fit = record["distributionFit"]
    reviews = record["independent"]
    assert reviews["learnerVisible"]["verdict"] == "PASS"
    assert reviews["releaseIntegration"]["verdict"] == "FAIL"
    assert fit["liveSourceSHA"] != source
    assert fit["sharedPage"] in state["plan"]["scope"]["paths"]
    live = rt.evidence(work, "check", {
        "status": "PASS", "source_sha": source,
        "checks": {**fit, "independentIntegration": reviews["releaseIntegration"]},
    }, source_ref=fit["manifestURL"], verification_level="tool_result_transcribed")
    prior_cases = rt.store.get(state["results"]["C03_PATTERN@A1"]["artifact"])
    finish("C09_SEMANTIC@A1", {
        "source.audit": {"coverage": index["coverage"], "sourceBlocks": index["blocks"], "candidate": ir},
        "novice.audit": {"ir": ir},
    }, [*witnesses, live], {
        "verdict": "UNVERIFIED", "reasoning_review": screens["reasoning"],
        "prose_figure_review": screens["display"], "choice_review": screens["answers"],
        "case_dispositions": prior_cases["case_dispositions"], "unknowns": [reviews["hold"]],
        "limitations": screens["limitations"], "independentSummary": reviews["learnerVisible"],
        "teamCollection": {"submissionActor": "M", "registrationRefs": [], "outputRefs": []},
    })
    end = rt.state(work)
    assert end["results"]["C09_SEMANTIC@A1"]["verdict"] == "UNVERIFIED"
    unit, = end["plan"]["release_units"]
    assert "G2_AUDIT@" + unit["id"] not in end["results"]
    assert rt.state(proof["parentWork"]) == before
    args.out.write_text(json.dumps({
        "head": rt.store.head, "work": work, "candidate": source,
        "semantic": end["results"]["C09_SEMANTIC@A1"],
        "integrationFindingEvidence": live, "next": rt.next(work),
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
