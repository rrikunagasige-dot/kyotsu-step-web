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

PATTERN_HEAD = "565cac335f4ceb030e4c53877c2cf61d143006bb6635c645b328d0427247b37b"
PACKET_SHA = "2665619747a8b7e4a65f52a04744536299c536ec530b5fdec365d8317a1cd399"
PREVIOUS_TARGET_HEAD = "61a5760ab71985171ee20e8830ee328c219306034c99d105c6ad64548e140263"
NODE = "C05_DESIGN@A4-A5"

DESIGN_HEAD = "b9f138fa46cd7b6f743c62966270a797ec748b4a0817bb5383f19dd17bc6b7da"
PROPOSAL_HASH = "b0be407e52486134286fb8fa47df8f97673802d66753aa70ada5b34f6a273b06"
APPROVAL_NODE = "C06_APPROVAL@A4-A5"
UNIT = "acute-trig-14-21"

APPROVED_HEAD = "d6f7f07f6b86daf8ab97581905ec1bb28e8da48a0c6d1e985c645e34b6689382"
BASE = "b32509c0a37c78d7b0f27c0341fa783840a859a7"
CANDIDATE = "6bab2144759c572b74b304880254ded28fd9e787"
APP_RUN = 46400184949
SOURCE = "src/data/textbook/math/geometry/acuteTrigA4A5Data.json"
PATHS = set([".github/workflows/geometry-p005-candidate.yml","e2e/geometry-p005-operation.cjs","public/p005-grade/grade.py","public/p005-grade/worker.mjs","src/components/textbook/AcuteTrigA4A5ReadingFlow.tsx","src/components/textbook/GeometryStudyMathText.tsx","src/components/textbook/acute-trig-a4-a5-reading.css","src/data/textbook/math/geometry/acuteTrigA4A5Data.json","src/data/textbook/math/geometry/acuteTrigA4A5Lesson.ts","src/data/textbook/math/index.ts","src/data/textbook/math/mathCatalog.test.ts","src/data/textbook/math/mathCatalog.ts","src/data/textbook/math/mathReviewIntegrity.test.ts","src/domain/p005CommonGrade.ts","src/domain/p005GeometryGrade.ts","src/domain/textbook.test.ts","src/domain/textbookSchema.ts","src/pages/TextbookUnitPage.tsx","src/stores/useAppStore.ts","tools/geometry-p005/prepare-browser-grader.sh"])
EXPECTED_TESTS = {"src/data/physicsTaxonomy.test.ts", "src/domain/questionSchema.test.ts"}

def run_git(root, *args):
    import subprocess
    return subprocess.check_output(["git", "-C", str(root), *args], text=True).strip()


def ledger(args):
    assert Runtime(args.store, ROOT).store.head == PRIOR_HEAD
    restore_events(args.screen20, args.store / "events")
    assert Runtime(args.store, ROOT).store.head == REVISED_HEAD
    revised = json.loads((args.revised / "p005-design-targets.json").read_text())
    for folder, expected in (
        (args.guide, SOURCE_HEAD), (args.concept, CONCEPT_HEAD), (args.pattern, PATTERN_HEAD),
        (args.targets, PREVIOUS_TARGET_HEAD), (args.revised, revised["head"]),
        (args.design, DESIGN_HEAD), (args.approval, APPROVED_HEAD),
    ):
        restore_artifacts(folder, args.store)
        assert Runtime(args.store, ROOT).store.head == expected
    rt = Runtime(args.store, ROOT)
    assert len(rt.store.events()) == 513
    assert rt.state(WORK)["results"][APPROVAL_NODE]["verdict"] == "PASS"
    assert rt.next(WORK)["task"]["node"]["id"] == "C07_BUILD@A4-A5"
    return rt


def checked_data(app, packet):
    decisions = json.loads((app / SOURCE).read_text())
    assert len(decisions) == len(packet["ir"]["nodes"]) == 24
    assert sum("mode" in row for row in decisions) == 7

    def render(blocks):
        return "".join(("\\(" + part["latex"] + "\\)") if part["kind"] == "math"
                       else part.get("text", "") for block in blocks for part in block["parts"])

    for row, node in zip(decisions, packet["ir"]["nodes"], strict=True):
        interaction = node["interaction"]
        choices = interaction["choices"]
        assert row["id"] == node["id"] and row["title"] == node["goal"]
        assert row["prompt"] == render(node["before"]) and row["explanation"] == render(node["after"])
        assert row["answer"] == interaction["expected"]["value"]
        assert row.get("choices", []) == [choice["content"] for choice in choices]
        if interaction.get("input"):
            assert row["mode"] == interaction["input"]["format"] and row["hints"] == interaction["hints"]
        else:
            assert "mode" not in row and row["hints"] == [choice.get("misconception", "") for choice in choices]
    return [row["id"] for row in decisions]


def log_diagnostics(path):
    text = re.sub(r"\x1b\[[0-9;]*m", "", path.read_text(encoding="utf-8-sig"))
    lint, diagnostic_path = [], ""
    for line in text.splitlines():
        line = re.sub(r"^\d{4}-\d\d-\d\dT[\d:.]+Z ", "", line)
        source = re.fullmatch(r"/home/runner/work/[^/]+/[^/]+/(.+)", line)
        if source:
            diagnostic_path = source[1]
        diagnostic = re.match(r"##\[(?:error|warning)\]\s+\d+:\d+\s+(error|warning)\s+(.+?)\s{2,}([\w@/-]+)\s*$", line)
        if diagnostic:
            lint.append((diagnostic_path, *diagnostic.groups()))
    failures = set(re.findall(r"❯ (src/[^ :]+\.test\.tsx?):\d+:\d+", text))
    assertions = set(re.findall(r"##\[error\](AssertionError:[^\r\n]+)", text))
    assert re.search(r"\b950 passed\s*\(952\)", text)
    assert len(lint) == 31 and failures == EXPECTED_TESTS and len(assertions) == 2
    return sorted(lint), assertions


def evidence_data(args, packet):
    assert run_git(args.app, "rev-parse", "HEAD") == CANDIDATE
    assert run_git(args.app, "merge-base", BASE, CANDIDATE) == BASE
    actual_paths = set(run_git(args.app, "diff", "--name-only", BASE, CANDIDATE).splitlines())
    assert actual_paths == PATHS
    file_hashes = {path: hashlib.sha256((args.app / path).read_bytes()).hexdigest() for path in sorted(actual_paths)}
    assert (args.browser / "tested-sha.txt").read_text().strip() == CANDIDATE
    ids = checked_data(args.app, packet)
    operations = json.loads((args.browser / "p005-browser-operation-results.json").read_text())
    assert [row["width"] for row in operations] == [320, 390, 430, 1440]
    for row in operations:
        assert row["questions"] == ids and len(row["freeInputPaths"]) == 7
        assert row["completion"] and row["unitReset"] and row["earlierGeometryHistory"]
        assert row["browserGrading"] and row["graderRequests"] == 0 and row["fallbackAssets"] >= 7
    cancellations = json.loads((args.browser / "p005-browser-delayed-attempt-results.json").read_text())
    assert {row["action"] for row in cancellations if row["pendingAnswerCancelled"]} == {"reset", "navigation"}
    assert log_diagnostics(args.app_log) == log_diagnostics(args.base_log)
    captures = {}
    for width in (320, 390, 430, 1440):
        for question in ("14A", "17A", "19A", "20A", "20B", "21D"):
            screenshot = args.browser / f"{width}-{question}.png"
            data = screenshot.read_bytes()
            assert data.startswith(b"\x89PNG\r\n\x1a\n")
            captures[screenshot.name] = hashlib.sha256(data).hexdigest()
    return {
        "status": "PASS", "source_sha": CANDIDATE, "publishedBase": BASE,
        "appRun": APP_RUN, "approvedIrHash": packet["irHash"], "runtimeArtifact": args.artifact,
        "checks": ["approved data and scoped diff", "four-width walkthrough", "prior progress and restart",
                   "same-origin lazy browser grading", "cancellation on reset and navigation",
                   "compare all reported diagnostics against published commit"],
        "coverage": operations, "appFiles": file_hashes, "screenshots": captures,
        "existingFindings": {"disposition": "separate", "unitFailures": sorted(EXPECTED_TESTS), "staticDiagnostics": 31},
    }


def submit_tool(rt, stage, evidence, details):
    from production import ai_request
    request = ai_request(rt, WORK, stage["node"])
    failures = [rt.store.get(ref) for ref in stage["receipts"]
                if rt.store.get(ref)["status"] not in ("PASS", "NEEDS_AI_REVIEW")]
    assert not failures, failures
    result = {"verdict": "PASS", "evidence_refs": [evidence], "capability_receipts": stage["receipts"],
              "sourceSHA": CANDIDATE, "unknowns": [],
              "aiReview": {"requestHash": request["requestHash"], "inputHash": request["task"]["input_hash"],
                           "reviewer": "/root", "evidence": [evidence]}, **details}
    return rt.production_result(WORK, stage["node"], stage["claimToken"], result)


def main():
    parser = argparse.ArgumentParser()
    for name in ("store", "screen20", "guide", "concept", "pattern", "targets", "revised", "design",
                 "approval", "browser", "app", "app-log", "base-log", "out"):
        parser.add_argument("--" + name, type=Path, required=True)
    parser.add_argument("--artifact", type=int, required=True)
    args = parser.parse_args()
    packet_path = FOLDER / "P005_DESIGN_PACKET.json"
    assert hashlib.sha256(packet_path.read_bytes()).hexdigest() == PACKET_SHA
    packet = json.loads(packet_path.read_text())
    assert packet["proposalSha256"] == PROPOSAL_HASH
    details = evidence_data(args, packet)
    rt = ledger(args)
    before, prior_artifacts = rt.store.events(), set((args.store / "artifacts").glob("*.json"))
    # The design store tracks its immutable design files. The separate application checkout
    # and actual Git delta verified above identify the implementation commit being bound here.
    rt.bind_candidate(WORK, CANDIDATE, release_units=[UNIT])
    evidence = rt.evidence(WORK, "check", details,
                           source_ref=f"https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/{APP_RUN}",
                           verification_level="local_execution", eid="P005-BROWSER-AND-SCOPE-6BAB214")
    task = rt.next(WORK)["task"]["node"]
    assert task["id"] == "C07_BUILD@A4-A5" and task["capability_requests"] == ["ir.compile"]
    stage = run_stage(rt, WORK, {"ir.compile": packet["ir"]})
    submit_tool(rt, stage, evidence, {"approvedIrHash": packet["irHash"], "applicationScope": details["appFiles"]})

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
    report = {"work": WORK, "candidate": CANDIDATE, "head": rt.store.head, "priorHead": APPROVED_HEAD,
              "eventCount": len(after), "stages": {"C07_BUILD": "PASS", "C08_VERIFY": "PASS"},
              "evidence": evidence, "nextNode": nxt["task"]["node"]["id"], "existingFindings": details["existingFindings"]}
    (args.out / "p005-build-and-verification.json").write_text(json.dumps(report, indent=2)+"\n", encoding="utf-8")
    print(json.dumps(report))

if __name__ == "__main__":
    main()
