"""Record an exact-candidate learner review and stop the audit if it fails."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import sys

WORK = "W-MATH-GEOMETRY-P005-20261130"
ITEM = Path("work/items") / WORK
HEAD = "8e3115d998388bf941a38cb20ca82b58f694ae66e69c4480e6fe01791df14d52"
NODE = "C09_SEMANTIC@A4-A5"
AUDIT = "G2_AUDIT@acute-trig-14-21"
SOURCE = "c6c5a9eda028e206fe10149e9a48a9a5bc20a2f2"
PACKET = "2665619747a8b7e4a65f52a04744536299c536ec530b5fdec365d8317a1cd399"


def read(path):
    return json.loads(path.read_bytes())


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    parser = argparse.ArgumentParser()
    for name in ("root", "store", "browser", "out"):
        parser.add_argument("--" + name, type=Path, required=True)
    args = parser.parse_args()
    root = args.root.resolve()
    sys.path[:0] = [str(root / "workflow"), str(root)]
    from capabilities import run_stage
    from runtime import Runtime

    file_ref = ITEM / "P005_C09_G2_REPORT.json"
    report_path = root / file_ref
    report = read(report_path)
    assert report["candidate"] == SOURCE and report["semantic"]["verdict"] == "FAIL"
    assert (args.browser / "tested-sha.txt").read_text().strip() == SOURCE
    for filename, digest in report["browser"]["fileHashes"].items():
        assert sha(args.browser / filename) == digest, filename
    packet_path = root / ITEM / "P005_DESIGN_PACKET.json"
    assert sha(packet_path) == PACKET
    ir = read(packet_path)["ir"]

    rt = Runtime(args.store, root)
    prior = rt.store.events()
    assert len(prior) == 536 and rt.store.head == HEAD
    state = rt.state(WORK)
    assert rt.integrity(state) is None and state["candidate_sha"] == SOURCE
    assert rt.next(WORK)["task"]["node"]["id"] == NODE
    approval = report["approval"]
    rt.user(WORK, "continue", approval["answer"], state["plan"]["proposal"]["hash"],
            approval["ref"], release_unit="acute-trig-14-21", event_id="P005-C09-G2-REVIEW-20261130")
    results_ref = rt.evidence(WORK, "file", {
        "path": file_ref.as_posix(), "sha256": sha(report_path),
    }, source_ref=f"https://github.com/rrikunagasige-dot/kyotsu-step-web/blob/{os.environ['GITHUB_SHA']}/{file_ref.as_posix()}",
        verification_level="local_execution")
    browser_refs = [ref for ref, record in state["evidence"].items()
                    if record["kind"] == "check" and record["data"]["source_sha"] == SOURCE
                    and record["source_ref"] == report["browser"]["artifactUrl"]]
    assert len(browser_refs) == 1
    refs = [results_ref, *browser_refs]
    stage = run_stage(rt, WORK, {
        "source.audit": {"coverage": ir["coverage"], "sourceBlocks": ir["sourceBlocks"], "candidate": ir},
        "novice.audit": {"ir": ir},
    })
    assert stage["node"] == NODE
    assert all(rt.store.get(ref)["status"] in ("PASS", "NEEDS_AI_REVIEW") for ref in stage["receipts"])
    pattern = rt.store.get(state["results"]["C03_PATTERN@A4-A5"]["artifact"])
    request = stage["aiRequest"]
    rt.submit(WORK, NODE, stage["claimToken"], {
        "verdict": "FAIL", "sourceSHA": SOURCE, "evidence_refs": refs,
        "capability_receipts": stage["receipts"],
        "reasoning_review": report["semantic"]["math"],
        "prose_figure_review": report["semantic"]["findings"],
        "choice_review": report["semantic"]["questionSequence"],
        "case_dispositions": pattern["case_dispositions"], "unknowns": [],
        "teamCollection": {"submissionActor": "M", "outputRefs": [], "registrationRefs": []},
        "aiReview": {"requestHash": request["requestHash"], "inputHash": request["task"]["input_hash"],
                     "reviewer": report["semantic"]["reviewer"], "evidence": refs},
    })
    results = rt.state(WORK)["results"]
    assert results[NODE]["verdict"] == "FAIL" and AUDIT not in results
    assert rt.store.events()[:len(prior)] == prior
    followup = rt.next(WORK)
    assert followup["status"] == "FAILED" and followup["node"] == NODE
    args.out.write_text(json.dumps({
        "work": WORK, "candidate": SOURCE, "priorHead": HEAD, "head": rt.store.head,
        "eventCount": len(rt.store.events()), "stages": {"C09_SEMANTIC": "FAIL", "G2_AUDIT": "PENDING_C09"},
        "findings": report["semantic"]["findings"], "next": followup,
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
