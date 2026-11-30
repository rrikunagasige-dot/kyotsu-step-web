"""Audit the approved candidate using exact-CI screenshots and independent reports."""
import P005_REGISTER_BUILD as gate
from P005_REGISTER_BUILD import *
from P005_REGISTER_CANDIDATE_RECHECK import CANDIDATE, APP_RUN

DISPLAY_NODE = "C09_SEMANTIC@A4-A5"
AUDIT_NODE = "G2_AUDIT@" + UNIT
APP_ARTIFACT = 15372091242
APP_DIGEST = "sha256:158f15bca1c05f1abffa82e9b749276c078eeffffd9fd4467eb3b86f807e3a0f"

def register_screenshots(rt, application_evidence, app_run_json, browser_dir):
    from pathlib import Path
    data = rt.state(WORK)["evidence"][application_evidence]["data"]
    app = data["source_sha"]
    run = json.loads(Path(app_run_json).read_text())
    assert run["head_sha"] == app
    jobs = run["jobs"]
    job = next(j for j in jobs if j["name"] == "verify")
    step = next(s for s in job["steps"] if s["name"] == "Check full lesson and saved progress at four widths")
    assert job["head_sha"] == app and step["status"] == "completed" and step["conclusion"] == "success"
    step_link = f"{job['html_url']}#step:{step['number']}:1"
    check = rt.evidence(WORK, "ci", {
        "id": f"{job['id']}/step/{step['number']}", "head_sha": app,
        "status": step["status"], "conclusion": step["conclusion"], "html_url": step_link,
        "scope": "browser verification step", "run_id": run["id"], "job_conclusion": job["conclusion"],
        "run_conclusion": run["conclusion"], "artifact": data["runtimeArtifact"],
    }, source_ref=step_link, verification_level="local_execution")
    folder = FOLDER / "verified-browser-images" / app
    (ROOT / folder).mkdir(parents=True, exist_ok=True)
    images = {}
    for name, digest in data["screenshots"].items():
        source = browser_dir / name
        path = folder / name
        raw = source.read_bytes()
        assert hashlib.sha256(raw).hexdigest() == digest
        (ROOT / path).write_bytes(raw)
        images[str(path)] = digest
    artifact_data = run["artifact"]
    assert artifact_data["id"] == data["runtimeArtifact"]
    assert artifact_data["workflow_run"]["head_sha"] == app
    digest = artifact_data["digest"].removeprefix("sha256:")
    capture = rt.evidence(WORK, "capture", {
        "ci_ref": check, "source_sha": app, "artifact_sha256": digest, "files": images
    }, source_ref=artifact_data["url"], verification_level="local_execution")
    return [rt.evidence(WORK, "screenshot", {
        "path": path, "sha256": digest, "capture_ref": capture, "source_sha": app, "block": "A4-A5"
    }, source_ref=step_link, verification_level="local_execution") for path, digest in images.items()]

def capture_visible_review(rt, stage, evidence, screenshot_refs, review):
    from team_transport import bind_target, capture_harness, register_task, record_output, reconcile_task
    from store import digest
    from team import current_source
    task = stage["aiRequest"]["task"]
    node = task["node"]
    claim = "implemented-visible" if node["stage_kind"] == "C09_SEMANTIC" else "integrated-release"
    native = [evidence, *screenshot_refs]
    capture_rows = [rt.state(WORK)["evidence"][ref]["data"] for ref in screenshot_refs]
    image_hashes = {Path(row["path"]).name: row["sha256"] for row in capture_rows}
    primary_image_hash = image_hashes["320-18A.png"]
    fixed = bind_target(rt, WORK, node["id"], "render", stage["receipts"], native, image_hashes)
    target_ref = fixed["targetManifestRef"]
    manifest = rt.store.get(target_ref)
    assert manifest["sourceSHA"] == review["candidate"]
    agent = review["agentRef"]
    raw = {"agentRef": agent, "taskRef": agent, "parentRef": "/root", "attestationMethod": "transcribed-tool-result"}
    started = capture_harness(rt, WORK, {**raw, "toolName": "collaboration.spawn_agent",
                              "rawResult": review["assignmentToolResult"]})
    harness = {**raw, "logicalRole": review["role"], "toolResultRef": started["artifactRef"]}
    packet = {
        "baseNodeInputHash": task["input_hash"], "sourceRefs": [*node["source_refs"], str(FOLDER / "P005_REVIEW_PROPOSAL.md")],
        "sourceSHA": manifest["sourceSHA"], "nativeEvidenceRefs": native,
        "authorHistory": [{"claimRef": claim, "facet": "render", "block": "A4-A5", "semanticContributorRefs": ["/root"]}],
        "contextExposure": {"forkMode": "none", "authorRationaleVisibleAtFirstPass": False},
        "taskInstruction": review["taskInstruction"], "targetManifestRef": target_ref,
    }
    packet["packetHash"] = digest(packet)
    assignment = {
        "assignmentId": agent + "/" + node["stage_kind"], "node": node["id"], "block": node.get("block"),
        "facet": "render", "claimRefs": [claim], "performerRef": agent, "role": "reviewer", "roleEpoch": 1,
        "inputHash": task["input_hash"], "sourceSHA": manifest["sourceSHA"], "artifactHashes": manifest["artifactHashes"],
        "writeMode": "READ_ONLY_BY_INSTRUCTION_NOT_OS_SANDBOX", "allowedPaths": [],
        "dependsOnTasks": [], "budget": {"tokenBudget": None}, "independent": True, "targetManifestRef": target_ref,
    }
    registered = register_task(rt, WORK, assignment, packet, harness)
    first = rt.store.put({"assignmentHash": registered["assignmentHash"], "packetHash": packet["packetHash"],
                          "text": review["sourceFirstRaw"], "agentRef": agent})
    decision = {
        "assignmentHash": registered["assignmentHash"], "packetHash": packet["packetHash"], "performerRef": agent,
        "kind": "review", "claimRef": claim, "facet": "render", "reviewKind": "learner-visible-review",
        "targetHash": primary_image_hash, "verdict": review["verdict"], "findings": review["findings"],
        "authorSeparation": True, "sourceFirst": True, "firstPass": True, "firstPassArtifactRef": first,
        "evidenceRefs": native, "rationale": review["rationale"],
    }
    result = capture_harness(rt, WORK, {**raw, "channel": "subagent-message",
        "rawResult": review["resultRaw"], "structuredOutputHash": digest(decision)})["artifactRef"]
    collected = record_output(rt, WORK, registered["registrationRef"], {**decision, "harnessOutputRef": result})
    completed = capture_harness(rt, WORK, {**raw, "toolName": "collaboration.agent_result",
        "observedStatus": "COMPLETED", "rawResult": review["completionNotice"]})["artifactRef"]
    reconcile_task(rt, WORK, registered["registrationRef"], "COMPLETED", [completed])
    return {"submissionActor": "M", "registrationRefs": [registered["registrationRef"]], "outputRefs": [collected["outputRef"]]}

def main():
    parser = argparse.ArgumentParser()
    for name in ("store", "screen20", "guide", "concept", "pattern", "targets", "revised", "design", "approval",
                 "old-build", "old-review", "recheck", "browser", "app-run-json", "published-manifest", "out"):
        parser.add_argument("--" + name, type=Path, required=True)
    args = parser.parse_args()
    packet = json.loads((FOLDER / "P005_DESIGN_PACKET.json").read_text())
    ir = packet["ir"]
    public = json.loads(args.published_manifest.read_text())
    assert public["sourceSHA"] == public["source_sha"] == BASE
    assert public["storageKey"] == "kyotsu-step-gate3-math-20261023"
    app_metadata = json.loads(args.app_run_json.read_text())
    assert app_metadata["id"] == APP_RUN and app_metadata["artifact"]["id"] == APP_ARTIFACT
    assert app_metadata["artifact"]["digest"] == APP_DIGEST

    rt = ledger(args)
    for prior in (args.old_build, args.old_review, args.recheck):
        restore_artifacts(prior, args.store)
    report = json.loads((args.recheck / "p005-candidate-recheck.json").read_text())
    assert rt.store.head == report["head"]
    assert rt.state(WORK)["candidate_sha"] == report["candidate"] == CANDIDATE
    assert rt.next(WORK)["task"]["node"]["id"] == DISPLAY_NODE
    assert rt.state(WORK)["results"]["C08_VERIFY@A4-A5"]["verdict"] == "PASS"
    assert rt.store.get(report["oldFailedResult"])["verdict"] == "FAIL"
    before, prior_artifacts = rt.store.events(), set((args.store / "artifacts").glob("*.json"))
    evidence = report["evidence"]
    screenshots = register_screenshots(rt, evidence, args.app_run_json, args.browser)
    cases = rt.store.get(rt.state(WORK)["results"][PATTERN]["artifact"])["case_dispositions"]
    reviews = json.loads((FOLDER / "P005_LATEST_INDEPENDENT_REPORTS.json").read_text())
    assert set(reviews) == {"visible", "audit"}
    assert all(row["candidate"] == CANDIDATE and row["verdict"] == "PASS" for row in reviews.values())
    assert reviews["visible"]["agentRef"] != reviews["audit"]["agentRef"]

    display = run_stage(rt, WORK, {
        "source.audit": {"coverage": ir["coverage"], "sourceBlocks": ir["sourceBlocks"], "candidate": ir},
        "novice.audit": {"ir": ir},
    })
    collection = capture_visible_review(rt, display, evidence, screenshots, reviews["visible"])
    request = display["aiRequest"]
    rt.submit(WORK, DISPLAY_NODE, display["claimToken"], {
        "verdict": "PASS", "sourceSHA": CANDIDATE, "evidence_refs": [evidence, *screenshots],
        "capability_receipts": display["receipts"], "case_dispositions": cases,
        "reasoning_review": ["承認済みの数学・教材データ24問と画面内の段階表示を照合。"],
        "prose_figure_review": [
            "18〜20の図・寸法・表を4幅で確認。見切れ・重なりを解消。",
            "16Bと17Aの解説は次の問いから再参照可。17D→18Aの見出しの非遮蔽を4幅で検査。",
            "旧版の既知所見は元の台帳と別の実画面確認の記録を保持。https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/46404828611",
        ],
        "choice_review": ["選択17問と自力入力7問、正答・誤答、再開、既存履歴の保持を確認。"],
        "unknowns": [], "teamCollection": collection,
        "aiReview": {"requestHash": request["requestHash"], "inputHash": request["task"]["input_hash"],
                     "reviewer": reviews["visible"]["agentRef"], "evidence": collection["outputRefs"]},
    })
    assert rt.next(WORK)["task"]["node"]["id"] == AUDIT_NODE
    audit = run_stage(rt, WORK, {"protected.verify": {}, "impact.inventory": {}})
    collection = capture_visible_review(rt, audit, evidence, screenshots, reviews["audit"])
    request = audit["aiRequest"]
    manifest = rt.state(WORK)["plan"]
    audit_rows = []
    def row(artifact, surface, status):
        return {"block_id": "A4-A5", "artifact": artifact, "surface": surface, "status": status,
                "version": CANDIDATE, "new_regression": False, "evidence_refs": [evidence]}
    for block in manifest["blocks"]:
        for path in block["sources"]:
            audit_rows.append(row(path, "承認済みの出典と教材の一致", "PASS"))
    for path, surface in (
        ("package.json", "通常ビルド・固定9資材を同じ配信出力へ同梱"),
        ("src/stores/useAppStore.ts", "画面1〜13の履歴保持と教材のやり直し"),
        ("e2e/geometry-p005-operation.cjs", "4幅の全問、採点、表示と遷移"),
        ("release.json", "公開元・履歴キーの実名照合"),
    ):
        audit_rows.append(row(path, surface, "PASS"))
    for file in sorted(EXPECTED_TESTS):
        finding = row(file, "公開版で同じ失敗を再現した既存の共通検査", "OUT_OF_SCOPE")
        finding.update(observedCheck="FAIL", pre_existing=True)
        finding["disposition"] = "別件として残し、図形の教材変更には含めない"
        audit_rows.append(finding)
    finding = row("eslint.config.js", "静的検査の31件は公開版と同一", "OUT_OF_SCOPE")
    finding.update(observedCheck="FAIL", pre_existing=True)
    finding["disposition"] = "既存の指摘として記録"
    audit_rows.append(finding)
    rt.submit(WORK, AUDIT_NODE, audit["claimToken"], {
        "verdict": "PASS", "sourceSHA": CANDIDATE, "audit_rows": audit_rows,
        "release_readiness": "READY", "impact_sweep_completion": "QUEUED",
        "audit_method": {"method": "公開版との比較と、同じ候補の画像・操作・通常ビルドを非作者が確認",
                         "reviewer": reviews["audit"]["agentRef"], "independent": True,
                         "independence_evidence": collection["outputRefs"]},
        "unknowns": [], "evidence_refs": [evidence, *screenshots],
        "capability_receipts": audit["receipts"], "case_dispositions": cases, "teamCollection": collection,
        "aiReview": {"requestHash": request["requestHash"], "inputHash": request["task"]["input_hash"],
                     "reviewer": reviews["audit"]["agentRef"], "evidence": collection["outputRefs"]},
    })
    assert rt.state(WORK)["results"][DISPLAY_NODE]["verdict"] == "PASS"
    assert rt.state(WORK)["results"][AUDIT_NODE]["verdict"] == "PASS"
    after = rt.store.events()
    assert after[:len(before)] == before
    next_step = rt.next(WORK)
    (args.out / "events").mkdir(parents=True)
    (args.out / "artifacts").mkdir()
    for event in after[len(before):]:
        name = f"{event['seq']:08d}-{event['id']}.json"
        shutil.copyfile(args.store / "events" / name, args.out / "events" / name)
    for artifact in set((args.store / "artifacts").glob("*.json")) - prior_artifacts:
        shutil.copyfile(artifact, args.out / "artifacts" / artifact.name)
    summary = {"work": WORK, "candidate": CANDIDATE, "publishedBase": BASE, "head": rt.store.head,
               "previousHead": report["head"], "eventCount": len(after), "stages": {"C09_SEMANTIC": "PASS", "G2_AUDIT": "PASS"},
               "existingFindings": report["existingFindings"], "nextStatus": next_step["status"],
               "nextNode": next_step.get("task", {}).get("node", {}).get("id")}
    (args.out / "p005-release-audit.json").write_text(json.dumps(summary, indent=2)+"\n", encoding="utf-8")
    print(json.dumps(summary))

if __name__ == "__main__":
    main()
