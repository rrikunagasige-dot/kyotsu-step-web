"""Extend the approved P-005 ledger with scoped build and operation evidence."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys

WORK = "W-MATH-GEOMETRY-P005-20261130"
ITEM = Path("work/items") / WORK
BASE_HEAD = "d6f7f07f6b86daf8ab97581905ec1bb28e8da48a0c6d1e985c645e34b6689382"
PACKET_HASH = "2665619747a8b7e4a65f52a04744536299c536ec530b5fdec365d8317a1cd399"
USER_REF = "request_user_input_async/call_202ad9120ebe41a1a23721987c0fe295/question/0"
WIDTHS = [320, 390, 430, 1440]
DATA_FILE = "src/data/textbook/math/geometry/acuteTrigA4A5Data.json"
PARTS = (
    "p005-screen20-evidence-46387372815", "p005-guide-source-46388943951",
    "p005-concept-review-46389610645", "p005-pattern-solution-46390584302",
    "p005-design-targets-46393057635", "p005-design-revision-46394705291",
    "p005-design-collection-46395089085", "p005-approval-46396367053",
)


def read(path):
    return json.loads(path.read_bytes())


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def restore(chain, store):
    for part in PARTS:
        folder = chain / part
        event_source = folder / "events" if (folder / "events").is_dir() else folder
        for kind, source in [("events", event_source), ("artifacts", folder / "artifacts")]:
            for path in source.glob("*.json"):
                if kind == "events" and not path.name[:8].isdigit():
                    continue
                target = store / kind / path.name
                assert not target.exists(), target
                shutil.copyfile(path, target)


def render(blocks):
    def render_part(part):
        if part["kind"] == "math":
            return r"\(" + part["latex"] + r"\)"
        return part.get("text", "")
    return "\n".join("".join(render_part(p) for p in block["parts"]) for block in blocks).strip()


def verify_candidate(args, packet, proof):
    app = args.candidate_root
    commit = subprocess.check_output(["git", "-C", str(app), "rev-parse", "HEAD"], text=True).strip()
    assert commit == proof["candidate"]["commit"]
    changed = subprocess.check_output(
        ["git", "-C", str(app), "diff", "--name-only", proof["published"]["commit"], commit], text=True,
    ).splitlines()
    assert changed == proof["changedFiles"]
    assert sha(app / DATA_FILE) == proof["appDataSha256"]
    data = read(app / DATA_FILE)
    for item, row in zip(packet["ir"]["nodes"], data, strict=True):
        interaction = item["interaction"]
        options = interaction.get("choices", [])
        assert item["id"] == row["id"] and interaction["expected"]["value"] == row["answer"]
        assert render(item["before"]) == row["prompt"].strip()
        assert render(item["after"]) == row["explanation"].strip()
        assert [choice["content"] for choice in options] == row.get("choices", [])
        expected_hints = [choice["feedback"] if choice["content"] != row["answer"] else "" for choice in options]
        assert row["hints"] == (expected_hints if options else interaction["hints"])
    assert len(data) == 24 and sum(not row.get("choices") for row in data) == 7
    assert (args.browser / "tested-sha.txt").read_text().strip() == commit
    reports = read(args.browser / "p005-browser-operation-results.json")
    assert [row["width"] for row in reports] == WIDTHS
    for row in reports:
        assert len(row["questions"]) == 24 and len(row["freeInputPaths"]) == 7
        assert row["completion"] and row["unitReset"] and row["earlierGeometryHistory"]
    assert len(read(args.browser / "p005-browser-delayed-attempt-results.json")) == 2
    for filename, digest in proof["browser"]["files"].items():
        assert sha(args.browser / filename) == digest, filename
    assert proof["noAdditionalFailures"] and not proof["candidateOnlyLint"] and not proof["candidateOnlyTestFailures"]
    assert len(proof["identicalTestFailures"]) == 2
    return commit


def main():
    parser = argparse.ArgumentParser()
    for name in ("root", "store", "chain", "browser", "candidate-root", "out"):
        parser.add_argument("--" + name, type=Path, required=True)
    args = parser.parse_args()
    root = args.root.resolve()
    sys.path[:0] = [str(root / "workflow"), str(root)]
    from capabilities import run_stage
    from runtime import Runtime

    packet_path = root / ITEM / "P005_DESIGN_PACKET.json"
    assert sha(packet_path) == PACKET_HASH
    packet = read(packet_path)
    proof_path = ITEM / "P005_CANDIDATE_COMPARISON.json"
    proof = read(root / proof_path)
    commit = verify_candidate(args, packet, proof)

    restore(args.chain, args.store)
    rt = Runtime(args.store, root)
    history = rt.store.events()
    assert len(history) == 513 and rt.store.head == BASE_HEAD
    state = rt.state(WORK)
    assert rt.integrity(state) is None
    assert state["plan"]["proposal"]["hash"] == packet["proposalSha256"]
    assert state["results"]["C06_APPROVAL@A4-A5"]["verdict"] == "PASS"
    assert rt.next(WORK)["task"]["node"]["id"] == "C07_BUILD@A4-A5"
    rt.bind_candidate(WORK, commit, release_units=["acute-trig-14-21"])
    evidence = rt.evidence(WORK, "file", {"path": proof_path.as_posix(), "sha256": sha(root / proof_path)},
        source_ref=f"https://github.com/rrikunagasige-dot/kyotsu-step-web/blob/{os.environ['GITHUB_SHA']}/{proof_path.as_posix()}",
        verification_level="local_execution")
    browser = rt.evidence(WORK, "check", {
        "status": "PASS", "source_sha": commit,
        "checks": ["24順序・本文・選択肢・採点・ヒント・正答説明", "4画面幅の操作と保存", "採点待ちの取消2件"],
    }, source_ref=proof["browser"]["artifactUrl"], verification_level="local_execution")
    refs = [evidence, browser]
    approval_hash = state["plan"]["proposal"]["hash"]
    rt.user(WORK, "priority_override", "追加の失敗がゼロならC07・C08へ進める", approval_hash, USER_REF,
            release_unit="acute-trig-14-21", event_id="P005-BASELINE-AND-C07-C08-20261130")
    rt.user(WORK, "continue", "条件を満たせば修正版で正式登録する", approval_hash,
            "request_user_input_async/call_f0c9f8dd152a4b5d8390cde103902933/question/0",
            release_unit="acute-trig-14-21", event_id="P005-DIAGRAM-CANDIDATE-20261130")
    for issue in proof["separateFindings"]:
        rt.issue(WORK, {**issue, "version": proof["published"]["commit"], "evidence_refs": [evidence]})

    solution = rt.store.get(state["results"]["C04_SOLUTION@A4-A5"]["artifact"])
    math_receipts = [rt.store.get(ref) for ref in solution["capability_receipts"]]
    argument = rt.store.get(next(row["output"] for row in math_receipts if row["capability"] == "math.verify"))["argument"]
    ir = packet["ir"]
    checks = [
        ("C07_BUILD", {"ir.compile": ir}),
        ("C08_VERIFY", {"math.verify": argument, "ir.verify": ir,
            "browser.verify": {"browserReceipt": {"status": "PASS", "sourceSHA": commit, "widths": WIDTHS,
                "statesVerified": True, "semanticIdsVerified": True, "evidence_refs": [browser]}},
            "protected.verify": {}}),
    ]
    for kind, inputs in checks:
        result = run_stage(rt, WORK, inputs)
        assert result["node"] == kind + "@A4-A5"
        verdicts = {rt.store.get(ref)["status"] for ref in result["receipts"]}
        assert verdicts and verdicts <= {"PASS", "NEEDS_AI_REVIEW"}, verdicts
        record = {"verdict": "PASS", "sourceSHA": commit, "evidence_refs": refs, "capability_receipts": result["receipts"]}
        if "NEEDS_AI_REVIEW" in verdicts:
            request = result["aiRequest"]
            record.update(proofStatus="AI_ARGUMENT_REVIEWED", formalProof=False,
                aiReview={"requestHash": request["requestHash"], "inputHash": request["task"]["input_hash"],
                          "reviewer": "/root", "evidence": solution["evidence_refs"]})
        rt.production_result(WORK, result["node"], result["claimToken"], record)
    recorded = rt.state(WORK)["results"]
    assert all(recorded[kind + "@A4-A5"]["verdict"] == "PASS" for kind, _ in checks)
    followup = rt.next(WORK)
    assert followup["task"]["node"]["id"] == "C09_SEMANTIC@A4-A5", followup
    assert rt.store.events()[:len(history)] == history
    args.out.write_text(json.dumps({"work": WORK, "priorHead": BASE_HEAD, "head": rt.store.head,
        "candidate": commit, "verdicts": {kind: "PASS" for kind, _ in checks},
        "eventCount": len(rt.store.events()), "next": followup}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
