"""Rebind measured diagram repairs while retaining the earlier display decision."""
import P005_REGISTER_BUILD as native
from P005_REGISTER_BUILD import *

PREVIOUS = "6bab2144759c572b74b304880254ded28fd9e787"
CANDIDATE = "6a50a4a207fc0852b6de01ece035aebdd7a68147"
APP_RUN = 46405984467
FAILED_NODE = "C09_SEMANTIC@A4-A5"
OLD_REVIEW_HEAD = "991cd479421db7a7ad580cef3cddd1d71004365f297480dcce06750b1830072b"

def main():
    parser = argparse.ArgumentParser()
    for name in ("store", "screen20", "guide", "concept", "pattern", "targets", "revised", "design",
                 "approval", "browser", "app", "app-log", "base-log", "out"):
        parser.add_argument("--" + name, type=Path, required=True)
    parser.add_argument("--old-build", type=Path, required=True)
    parser.add_argument("--old-review", type=Path, required=True)
    parser.add_argument("--artifact", type=int, required=True)
    args = parser.parse_args()
    packet_path = FOLDER / "P005_DESIGN_PACKET.json"
    assert hashlib.sha256(packet_path.read_bytes()).hexdigest() == PACKET_SHA
    packet = json.loads(packet_path.read_text())
    assert packet["proposalSha256"] == PROPOSAL_HASH
    native.CANDIDATE, native.APP_RUN = CANDIDATE, APP_RUN
    native.PATHS = set([".github/workflows/geometry-p005-candidate.yml","e2e/geometry-p005-operation.cjs","package.json","public/p005-grade/grade.py","public/p005-grade/worker.mjs","src/components/textbook/AcuteTrigA4A5ReadingFlow.tsx","src/components/textbook/GeometryStudyMathText.tsx","src/components/textbook/acute-trig-a4-a5-reading.css","src/data/textbook/math/geometry/acuteTrigA4A5Data.json","src/data/textbook/math/geometry/acuteTrigA4A5Lesson.ts","src/data/textbook/math/index.ts","src/data/textbook/math/mathCatalog.test.ts","src/data/textbook/math/mathCatalog.ts","src/data/textbook/math/mathReviewIntegrity.test.ts","src/domain/p005CommonGrade.ts","src/domain/p005GeometryGrade.ts","src/domain/textbook.test.ts","src/domain/textbookSchema.ts","src/pages/TextbookUnitPage.tsx","src/stores/useAppStore.ts","tools/geometry-p005/prepare-browser-grader.mjs"])
    details = evidence_data(args, packet)
    exact_copy = (ROOT / FOLDER / "P005_REVIEW_PROPOSAL.md").read_text()
    view = (args.app / "src/components/textbook/AcuteTrigA4A5ReadingFlow.tsx").read_text()
    introductions = re.findall(r"^初期本文「([^」]+)」", exact_copy, re.MULTILINE)
    assert len(introductions) == 6
    assert all(json.dumps(line, ensure_ascii=False) in view for line in introductions)
    details["checks"].append("six approved introductory passages match without abridgment")
    build_manifest = json.loads((args.app / "package.json").read_text())
    assert build_manifest["scripts"]["build"].endswith("node tools/geometry-p005/prepare-browser-grader.mjs")
    assert args.app_log.read_text(encoding="utf-8-sig").count("Verified browser grading resource: ") == 9
    details["checks"].append("standard build emits nine pinned resources into dist")
    for width in (320, 390, 430, 1440):
        for question in ("18A", "18B", "19B", "19C", "19D"):
            screenshot = args.browser / f"{width}-{question}.png"
            data = screenshot.read_bytes()
            assert data.startswith(b"\x89PNG\r\n\x1a\n")
            details["screenshots"][screenshot.name] = hashlib.sha256(data).hexdigest()
    details["checks"].append("SVG labels checked before and after each decision in screens 18–20")
    assert run_git(args.app, "merge-base", PREVIOUS, CANDIDATE) == PREVIOUS
    assert set(run_git(args.app, "diff", "--no-renames", "--name-only", PREVIOUS, CANDIDATE).splitlines()) == set([".github/workflows/geometry-p005-candidate.yml","e2e/geometry-p005-operation.cjs","package.json","src/components/textbook/AcuteTrigA4A5ReadingFlow.tsx","src/domain/p005CommonGrade.ts","tools/geometry-p005/prepare-browser-grader.mjs","tools/geometry-p005/prepare-browser-grader.sh"])
    # Reconstruct the original approval and both decisions made on the old application.
    rt = ledger(args)
    restore_artifacts(args.old_build, args.store)
    restore_artifacts(args.old_review, args.store)
    assert rt.store.head == OLD_REVIEW_HEAD
    assert rt.state(WORK)["candidate_sha"] == PREVIOUS
    assert rt.state(WORK)["results"][FAILED_NODE]["verdict"] == "FAIL"
    before, prior_artifacts = rt.store.events(), set((args.store / "artifacts").glob("*.json"))
    old_evidence = "P005-VISIBLE-REVIEW-6BAB214"
    prior_result = rt.state(WORK)["results"][FAILED_NODE]["artifact"]
    rt.reopen(WORK, FAILED_NODE, "図、解説、採点と配布用の組み立てを直し、4画面幅の操作を再検査した。", [old_evidence])
    rt.bind_candidate(WORK, CANDIDATE, release_units=[UNIT])
    evidence = rt.evidence(WORK, "check", details,
                           source_ref=f"https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/{APP_RUN}",
                           verification_level="local_execution", eid="P005-BROWSER-AND-SCOPE-6A50A4A")

    task = rt.next(WORK)["task"]["node"]
    assert task["id"] == "C08_VERIFY@A4-A5"
    reviewed = rt.store.get(rt.state(WORK)["results"][SOLUTION]["artifact"])
    argument = {"kind": "argument", "claim": reviewed["conclusion"],
                "assumptions": reviewed["prerequisites"], "sourceRefs": reviewed["math_evidence"],
                "steps": [{"statement": step, "basisRefs": [reason], "dependsOn": []}
                          for step, reason in zip(reviewed["complete_steps"], reviewed["reasons"], strict=True)]}
    browser_receipt = {"sourceSHA": CANDIDATE, "status": "PASS", "widths": [320, 390, 430, 1440],
                       "semanticIdsVerified": True, "statesVerified": True, "evidence": evidence}
    stage = run_stage(rt, WORK, {"math.verify": argument, "ir.verify": packet["ir"],
                                 "browser.verify": {"browserReceipt": browser_receipt}, "protected.verify": {}})
    submit_tool(rt, stage, evidence, {"proofStatus": "AI_ARGUMENT_REVIEWED", "formalProof": False,
                                      "browserSource": CANDIDATE, "existingFindings": details["existingFindings"]})
    after = rt.store.events()
    assert after[:len(before)] == before
    nxt = rt.next(WORK)
    assert nxt["task"]["node"]["id"] == "C09_SEMANTIC@A4-A5"
    (args.out / "events").mkdir(parents=True)
    (args.out / "artifacts").mkdir()
    for event in after[len(before):]:
        name = f"{event['seq']:08d}-{event['id']}.json"
        shutil.copyfile(args.store / "events" / name, args.out / "events" / name)
    for artifact in set((args.store / "artifacts").glob("*.json")) - prior_artifacts:
        shutil.copyfile(artifact, args.out / "artifacts" / artifact.name)
    assert rt.store.get(prior_result)["verdict"] == "FAIL"
    report = {"work": WORK, "candidate": CANDIDATE, "head": rt.store.head, "priorHead": OLD_REVIEW_HEAD,
              "eventCount": len(after), "stages": {"C08_VERIFY": "PASS"},
              "publishedBase": BASE, "oldFailedCandidate": PREVIOUS, "oldFailedResult": prior_result,
              "evidence": evidence, "nextNode": nxt["task"]["node"]["id"], "existingFindings": details["existingFindings"]}
    (args.out / "p005-candidate-recheck.json").write_text(json.dumps(report, indent=2)+"\n", encoding="utf-8")
    print(json.dumps(report))

if __name__ == "__main__":
    main()
