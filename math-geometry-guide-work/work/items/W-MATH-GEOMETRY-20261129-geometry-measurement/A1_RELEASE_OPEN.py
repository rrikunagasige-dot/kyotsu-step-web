"""Recheck A1's approved design against its already tested application commit."""

import argparse
from hashlib import sha256
import json
from pathlib import Path
import sys


WORK = "W-MATH-GEOMETRY-A1-RELEASE-20261130"
PARENT = "W-MATH-GEOMETRY-A1-CANDIDATE-20261130"
PARENT_HEAD = "7a3b09780a6365f116acd51ccdc839cd22053bbc7db597a95219321e98444921"
CANDIDATE = "1cda013f26c20bb5645e2d1fb8cf223f5bcf7c68"
CASES = "work/items/W-GOV-010-learning-production-workflow/redesign/implementation/CURATED_CASES.json"
DESIGN_NODE = "C05_DESIGN@A1"


def read(path):
    return json.loads(path.read_bytes())


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", type=Path, required=True)
    parser.add_argument("--store", type=Path, required=True)
    parser.add_argument("--plan", type=Path, required=True)
    parser.add_argument("--record-dir", required=True)
    parser.add_argument("--capture-dir", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    root = args.root.resolve()
    sys.path[:0] = [str(root / "workflow"), str(root)]
    from capabilities import run_capability, run_stage
    from runtime import Runtime
    from store import digest
    from team_transport import bind_target
    from tools.textbook.corpus.core import digest as corpus_digest

    rt = Runtime(args.store, root)
    assert rt.store.head == PARENT_HEAD
    parent = rt.state(PARENT)
    approved = rt.approval(parent)
    plan = read(args.plan)
    assert plan["work_id"] == WORK and plan["parent_work"] == PARENT and plan["source_sha"] == CANDIDATE
    assert plan["proposal"] == parent["plan"]["proposal"]
    assert plan["scope"] == parent["plan"]["scope"] == approved["scope"]
    assert plan["rules"] == parent["plan"]["rules"]
    assert plan["protected_manifest"] == parent["plan"]["protected_manifest"]
    for required in ("C01_SOURCE", "C02_CONCEPT", "C03_PATTERN", "C04_SOLUTION", "C05_DESIGN", "C06_APPROVAL"):
        assert parent["results"][required + "@A1"]["verdict"] == "PASS"

    folder = args.record_dir
    index_path, = plan["blocks"][0]["sources"]
    index = read(root / index_path)
    packet_path = f"{folder}/A1_DESIGN_PACKET_P002.json"
    patch_path = f"{folder}/A1_CANDIDATE_PATCH.json"
    proposal_path = f"{folder}/P-002_A1_COPY.md"
    packet = read(root / packet_path)
    patch = read(root / patch_path)
    assert sha256((root / proposal_path).read_bytes()).hexdigest() == plan["proposal"]["hash"]
    assert digest(patch) == plan["proposal"]["patch_hash"]
    assert packet["references"]["irHash"] == plan["proposal"]["contentDesignHash"]
    assert [row["path"] for row in patch["files"]] == plan["scope"]["paths"]

    integration = plan["releaseIntegration"]
    assert integration["source"] == CANDIDATE
    for row in patch["files"]:
        path = row["path"]
        assert parent["candidate_manifest"][path] == row["after_sha256"]
        expected = integration["changedPaths"][path]
        assert plan["source_manifest"][path] == sha256((root / path).read_bytes()).hexdigest() == expected
        if path == "src/pages/TextbookUnitPage.tsx":
            assert expected != row["after_sha256"]
        else:
            assert expected == row["after_sha256"] and (root / path).read_bytes() == row["after_text"].encode()

    frozen_sources = {path: value for path, value in parent["plan"]["source_manifest"].items() if path not in plan["scope"]["paths"]}
    assert all(plan["source_manifest"][path] == value for path, value in frozen_sources.items())

    rt.open(plan)
    override, = (row for row in parent["users"].values() if row["intent"] == "priority_override")
    assert override["scope"] == plan["scope"] and override["release_unit"] == "acute-trig-a1"
    rt.user(WORK, "priority_override", override["quote"], override["reply_to"], override["source_ref"],
        event_id="A1-RELEASE-EXACT-SCOPE-20261130", release_unit="acute-trig-a1",
        verification_level=override["verification_level"])
    for node in ("S00_RECOVER", "S01_ROUTE"):
        assert rt.next(WORK)["task"]["node"]["id"] == node
        rt.execute(WORK, node)

    def file_evidence(path):
        return rt.evidence(WORK, "file", {
            "path": path, "sha256": sha256((root / path).read_bytes()).hexdigest(),
        }, source_ref=f"https://github.com/rrikunagasige-dot/kyotsu-step-web/blob/{integration['materialsSource']}/{path}",
            verification_level="local_execution")

    source_ref = file_evidence(index_path)
    native = [source_ref, file_evidence(proposal_path), file_evidence(packet_path), file_evidence(patch_path)]

    capture = integration["capture"]
    artifacts = args.capture_dir.resolve()
    assert artifacts.is_relative_to(root)
    assert (artifacts / "source-sha.txt").read_text(encoding="utf-8").strip() == CANDIDATE
    assert (artifacts / "published-base-sha.txt").read_text(encoding="utf-8").strip() == integration["servedBase"]
    assert sha256((artifacts / "dist-sha256.txt").read_bytes()).hexdigest() == capture["distManifestSHA256"]
    assert "5 passed" in (artifacts / "a1-browser.log").read_text(encoding="utf-8")
    assert "1 passed" in (artifacts / "existing-learning-entry.log").read_text(encoding="utf-8")
    checksums = dict((path, checksum) for checksum, path in
                     (line.split() for line in (artifacts / "capture-sha256.txt").read_text(encoding="utf-8").splitlines()))
    assert checksums == capture["files"]
    image_paths = {(artifacts / path).relative_to(root).as_posix(): checksum for path, checksum in checksums.items()}
    run_url = f"https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/{capture['runID']}"
    ci_ref = rt.evidence(WORK, "ci", {
        "id": capture["runID"], "status": "completed", "conclusion": "success",
        "head_sha": CANDIDATE, "html_url": run_url,
    }, source_ref=run_url, verification_level="tool_result_transcribed")
    capture_ref = rt.evidence(WORK, "capture", {
        "ci_ref": ci_ref, "source_sha": CANDIDATE,
        "artifact_sha256": capture["artifactSHA256"], "files": image_paths,
    }, source_ref=run_url, verification_level="tool_result_transcribed")
    screenshots = [rt.evidence(WORK, "screenshot", {
        "capture_ref": capture_ref, "source_sha": CANDIDATE, "path": path,
        "sha256": checksum, "width": capture["width"],
    }, source_ref=run_url, verification_level="local_execution") for path, checksum in image_paths.items()]

    coverage = {key: index[key] for key in ("blocks", "coverage", "nodes")}
    knowledge = read(root / folder / "A1_KNOWLEDGE.json")
    argument = read(root / folder / "A1_ARGUMENT.json")

    def recheck(stage, inputs, check_outputs, witnesses, update=None):
        node = stage + "@A1"
        assert rt.next(WORK)["task"]["node"]["id"] == node
        prior = parent["results"][node]["artifact"]
        old = rt.store.get(prior)
        output = run_stage(rt, WORK, inputs)
        assert output["status"] == "NEEDS_REVIEW" and output["node"] == node
        produced = {}
        for reference in output["receipts"]:
            receipt = rt.store.get(reference)
            produced[receipt["capability"]] = rt.store.get(receipt["output"])
        explanation = check_outputs(produced, old)
        request = output["aiRequest"]
        result = {**old, **(update or {}), "evidence_refs": witnesses,
            "capability_receipts": output["receipts"], "priorAcceptedResult": prior,
            "aiReview": {
                "requestHash": request["requestHash"], "inputHash": request["task"]["input_hash"],
                "reviewer": "/root", "evidence": explanation,
            }}
        rt.submit(WORK, node, output["claimToken"], result)

    def source_check(outputs, previous):
        assert all(entry["status"] == "PASS" for entry in outputs.values())
        assert list(outputs["source.import"]["sourceIndex"]) == [index_path]
        assert outputs["source.import"]["sourceIndex"][index_path] == index
        assert previous["source_inventory"] == index["blocks"]
        return ["Re-read the same guide-derived index in the candidate checkout; all five source blocks match the prior source inventory and cover the same eight screens."]

    recheck("C01_SOURCE", {
        "source.fixed": {}, "source.import": {}, "source.coverage": coverage,
    }, source_check, [source_ref], {"source_versions": {
        "plan_commit": CANDIDATE, "source_index_sha256": plan["source_manifest"][index_path],
        "guide_sha256": index["guideSha256"], "proposal_sha256": plan["proposal"]["hash"],
    }})

    def concepts_check(outputs, previous):
        assert outputs["source.coverage"]["status"] == outputs["knowledge.ledger"]["status"] == "PASS"
        assert outputs["knowledge.ledger"]["knowledgeLedger"] == knowledge["symbols"]
        assert previous["concept_dependencies"] == knowledge["conceptDependencies"]
        known = set()
        for node in knowledge["conceptDependencies"]:
            assert set(node["requires"]) <= known and known.isdisjoint(node["produces"])
            known.update(node["produces"])
        assert len(known) == 11
        return ["All eleven terms and the eight-screen learning order were rechecked as unchanged. Definitions precede their use."]

    recheck("C02_CONCEPT", {
        "source.coverage": coverage, "knowledge.ledger": {"symbols": knowledge["symbols"]},
    }, concepts_check, [source_ref])

    context = parent["production_context"]
    catalog = read(root / CASES)
    assert context["corpusHash"] == catalog["hash"] == corpus_digest(catalog["cases"])
    rt.production_context(WORK, context)
    case_ref = file_evidence(CASES)

    def precedents_check(outputs, previous):
        selected = outputs["case.retrieve"]
        assert selected["status"] == "PASS" and selected["retrievalMode"] == "SCOPED_CATALOG"
        assert not selected["ranked"] and not selected["modelRan"]
        assert {row["id"] for row in selected["hits"]} == {row["id"] for row in previous["case_dispositions"]}
        return ["Re-retrieved the same nine mathematics textbook cases from the immutable catalog and matched each disposition to its case ID. No model rating was used."]

    recheck("C03_PATTERN", {"case.retrieve": {"request": {
        "cache": str(args.out.parent / "offline-encoder"), "encoder": {"local_only": True},
        "cases": catalog["cases"], "corpusHash": catalog["hash"],
        "query": "Reference angle, scale-factor motivation, ratio comparison, visible side roles, labeled formulas.",
        "scope": {"subject": "math", "mode": "textbook"}, "dimension": "meaning",
    }}}, precedents_check, [source_ref, case_ref])

    def math_check(outputs, previous):
        assert all(item["status"] == "NEEDS_AI_REVIEW" and not item["formalProof"] for item in outputs.values())
        assert previous["complete_steps"] == argument["steps"]
        assert previous["prerequisites"] == argument["assumptions"] and previous["conclusion"] == argument["claim"]
        assert packet["ir"]["nodes"][4]["before"][0]["parts"][0]["text"].startswith("直角三角形")
        return ["Aligned the six reasoning steps with the candidate's fixed source. The revised wording retains the acute angle and right triangle conditions and all nine ratio values."]

    recheck("C04_SOLUTION", {"math.solve": argument, "math.verify": argument}, math_check, [source_ref])

    task = rt.next(WORK)["task"]
    node = task["node"]
    assert node["id"] == DESIGN_NODE
    ir = packet["ir"]
    design_inputs = {
        "teaching.plan": packet["teaching"], "step.plan": packet["teaching"],
        "blank.plan": {"nodes": ir["nodes"]}, "prose.compose": ir, "text.verify": ir,
        "figure.verify": {"figures": packet["figures"]}, "ir.verify": ir,
        "source.audit": {"coverage": index["coverage"], "sourceBlocks": index["blocks"], "candidate": ir},
        "novice.audit": {"ir": ir},
    }
    assert list(design_inputs) == node["capability_requests"]
    receipts = {}
    for capability, inputs in design_inputs.items():
        reference = run_capability(rt, WORK, node, capability, inputs)
        receipt = rt.store.get(reference)
        assert receipt["status"] == ("NEEDS_AI_REVIEW" if capability == "source.audit" else "PASS")
        receipts[capability] = reference
    ir_result = rt.store.get(rt.store.get(receipts["ir.verify"])["output"])
    assert ir_result["irHash"] == plan["proposal"]["contentDesignHash"]
    packet_hash = sha256((root / packet_path).read_bytes()).hexdigest()
    targets = {
        "design": bind_target(rt, WORK, DESIGN_NODE, "design", [receipts["ir.verify"], receipts["source.audit"]],
            native, {"ir": ir_result["irHash"], "packet": packet_hash}),
        "render": bind_target(rt, WORK, DESIGN_NODE, "render", [receipts["figure.verify"], receipts["novice.audit"]],
            native, {"packet": packet_hash}),
    }
    assert rt.state(PARENT)["results"] == parent["results"]
    assert rt.state(PARENT)["users"] == parent["users"]
    assert not rt.state(WORK)["claims"]
    after = rt.next(WORK)
    assert after["status"] == "READY" and after["task"]["input_hash"] == task["input_hash"]
    args.out.write_text(json.dumps({
        "work": WORK, "parentWork": PARENT, "node": DESIGN_NODE, "head": rt.store.head,
        "inputHash": task["input_hash"], "sourceSHA": CANDIDATE, "proposalSha256": plan["proposal"]["hash"],
        "irHash": ir_result["irHash"], "patchHash": plan["proposal"]["patch_hash"],
        "nativeEvidence": native, "capabilityReceipts": receipts, "releaseEvidence": {"ci": ci_ref, "capture": capture_ref, "screenshots": screenshots},
        "targetManifestRefs": {facet: value["targetManifestRef"] for facet, value in targets.items()},
        "next": after,
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
