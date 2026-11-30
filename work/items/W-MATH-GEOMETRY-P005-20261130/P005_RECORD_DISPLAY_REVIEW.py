"""Register the non-author's observed defects against the exact implementation."""
from P005_REGISTER_BUILD import *

NODE = "C09_SEMANTIC@A4-A5"
REPORT_PATH = FOLDER / "P005_DISPLAY_FINDINGS_6BAB214.json"

def main():
    parser = argparse.ArgumentParser()
    for name in ("store", "screen20", "guide", "concept", "pattern", "targets", "revised", "design", "approval", "build", "out"):
        parser.add_argument("--" + name, type=Path, required=True)
    args = parser.parse_args()
    rt = ledger(args)
    registration = json.loads((args.build / "p005-build-and-verification.json").read_text())
    restore_artifacts(args.build, args.store)
    assert rt.store.head == registration["head"]
    assert rt.state(WORK)["candidate_sha"] == registration["candidate"] == CANDIDATE
    assert registration["stages"] == {"C07_BUILD": "PASS", "C08_VERIFY": "PASS"}
    assert rt.next(WORK)["task"]["node"]["id"] == NODE
    before, prior_artifacts = rt.store.events(), set((args.store / "artifacts").glob("*.json"))
    report_file = ROOT / REPORT_PATH
    review = json.loads(report_file.read_text())
    assert review["sourceSHA"] == CANDIDATE
    native = registration["evidence"]
    stored = rt.state(WORK)["evidence"][native]["data"]
    assert stored["runtimeArtifact"] == review["imageArtifact"]
    for finding in review["findings"]:
        assert set(finding["captures"]) <= set(stored["screenshots"])
    review_ref = rt.evidence(WORK, "file", {"path": str(REPORT_PATH), "sha256": hashlib.sha256(report_file.read_bytes()).hexdigest()},
                             source_ref=review["source"], verification_level="local_execution",
                             eid="P005-VISIBLE-REVIEW-6BAB214")
    ir = json.loads((FOLDER / "P005_DESIGN_PACKET.json").read_text())["ir"]
    stage = run_stage(rt, WORK, {
        "source.audit": {"coverage": ir["coverage"], "sourceBlocks": ir["sourceBlocks"], "candidate": ir},
        "novice.audit": {"ir": ir},
    })
    req = stage["aiRequest"]
    prior_cases = rt.store.get(rt.state(WORK)["results"][PATTERN]["artifact"])["case_dispositions"]
    result = {
        "verdict": "FAIL", "sourceSHA": CANDIDATE, "evidence_refs": [native, review_ref],
        "capability_receipts": stage["receipts"],
        "reasoning_review": ["承認済み24問の解法・採点と一致。"],
        "prose_figure_review": review["findings"], "choice_review": ["承認済み選択肢順と自力入力7問に一致。"],
        "case_dispositions": prior_cases,
        "unknowns": [], "teamCollection": {"submissionActor": "M", "outputRefs": [], "registrationRefs": []},
        "aiReview": {"requestHash": req["requestHash"], "inputHash": req["task"]["input_hash"],
                     "reviewer": review["reviewer"], "evidence": [review_ref]},
    }
    rt.submit(WORK, NODE, stage["claimToken"], result)
    assert rt.state(WORK)["results"][NODE]["verdict"] == "FAIL"
    after = rt.store.events()
    assert after[:len(before)] == before
    (args.out / "events").mkdir(parents=True)
    (args.out / "artifacts").mkdir()
    for event in after[len(before):]:
        name = f"{event['seq']:08d}-{event['id']}.json"
        shutil.copyfile(args.store / "events" / name, args.out / "events" / name)
    for artifact in set((args.store / "artifacts").glob("*.json")) - prior_artifacts:
        shutil.copyfile(artifact, args.out / "artifacts" / artifact.name)
    out = {"work": WORK, "candidate": CANDIDATE, "stage": NODE, "verdict": "FAIL", "head": rt.store.head,
           "priorHead": registration["head"], "eventCount": len(after), "reviewEvidence": review_ref, "findings": review["findings"]}
    (args.out / "p005-display-review.json").write_text(json.dumps(out, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
    print(json.dumps(out, ensure_ascii=False))

if __name__ == "__main__":
    main()
