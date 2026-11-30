"""Register an exact A1 review candidate while preserving the prior ledger."""
import argparse
import hashlib
import io
import json
from pathlib import Path, PurePosixPath
import sys
import tarfile
import zipfile

PNG = bytes.fromhex("89504e470d0a1a0a")
IMAGE_NAMES = {"a1-03-before-320.png", "a1-03-after-320.png"}


def sha(data):
    return hashlib.sha256(data).hexdigest()


def read(path):
    return json.loads(path.read_bytes())


def write_identical(path, data):
    if path.is_file():
        assert path.read_bytes() == data, path
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)


def restore_history(plan, archives, store, digest):
    for idx, archive in enumerate(plan["releaseIntegration"]["historyArchives"]):
        path = archives / f"{archive['id']}.zip"
        assert sha(path.read_bytes()) == archive["sha256"], path
        with zipfile.ZipFile(path) as package:
            if idx == 0:
                inner, = [name for name in package.namelist() if name.endswith(".tar.gz")]
                with tarfile.open(fileobj=io.BytesIO(package.read(inner)), mode="r:gz") as source:
                    for member in source:
                        parts = PurePosixPath(member.name).parts
                        if (member.isfile() and len(parts) == 3 and parts[0] == "store"
                                and parts[1] in {"events", "artifacts"} and parts[-1].endswith(".json")):
                            write_identical(store.joinpath(*parts[1:]), source.extractfile(member).read())
                continue
            for name in package.namelist():
                parts = PurePosixPath(name).parts
                if len(parts) != 2 or not parts[-1].endswith(".json"):
                    continue
                if parts[0] in {"events", "artifacts"}:
                    write_identical(store.joinpath(*parts), package.read(name))
                elif parts[0] == "evidence":
                    data = package.read(name)
                    write_identical(store / "artifacts" / (digest(json.loads(data)) + ".json"), data)


def capture_evidence(plan, path):
    meta = plan["releaseIntegration"]["capture"]
    assert sha(path.read_bytes()) == meta["archiveSha256"]
    with zipfile.ZipFile(path) as archive:
        assert archive.read("source-sha.txt").decode().strip() == plan["source_sha"]
        assert archive.read("published-base-sha.txt").decode().strip() == plan["releaseIntegration"]["servedBase"]
        assert "931 passed" in archive.read("shared-vitest.log").decode()
        assert "6 passed" in archive.read("a1-browser.log").decode()
        assert "4 passed" in archive.read("c01-browser.log").decode()
        assert "4 passed" in archive.read("counting-followons-browser.log").decode()
        listed = {name: h for h, name in
                  (line.split() for line in archive.read("capture-sha256.txt").decode().splitlines())}
        assert listed == meta["images"] and set(listed) == IMAGE_NAMES
        images = {name: archive.read(name) for name in listed}
        assert all(image.startswith(PNG) and sha(image) == listed[name] for name, image in images.items())
        return images



def replay_registration(arc, state, store):
    assert sha(arc.read_bytes()) == state["archiveSha256"]
    with zipfile.ZipFile(arc) as package:
        archive = package.read("a1-2755-ledger-delta.tar.gz")
        expected = package.read("a1-2755-ledger-delta.sha256").decode().split()[0]
        assert sha(archive) == expected
    with tarfile.open(fileobj=io.BytesIO(archive), mode="r:gz") as source:
        for member in source:
            parts = PurePosixPath(member.name).parts
            if (member.isfile() and len(parts) == 2 and parts[0] in {"events", "artifacts"}
                    and parts[1].endswith(".json")):
                write_identical(store.joinpath(*parts), source.extractfile(member).read())


def finish_delta(args, prior_files, output):
    args.out.write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for group in ("events", "artifacts"):
        for path in (args.store / group).glob("*.json"):
            relative = path.relative_to(args.store)
            if relative not in prior_files:
                write_identical(args.delta / relative, path.read_bytes())


def review_sources(rt, plan, previous, args, prior_files):
    from capabilities import run_stage
    from contracts import manifest
    from tools.textbook.corpus.core import digest as corpus_digest

    work = plan["work_id"]
    integration = plan["releaseIntegration"]
    state = integration["resumption"]
    audit = rt.next(work)
    expected = {"A1-SHARED-PUBLISHED-CHAPTER-ORDER", "A1-SHARED-DEDICATED-DECISION-COVERAGE"}
    expected.update(f"N07-USER-F{i:02d}" for i in range(1, 7))
    assert audit["reason"] == "CORRECTION_FIRST"
    assert {issue["id"] for issue in audit["issues"]} == expected
    rt.user(work, "priority_override", state["answer"], plan["proposal"]["hash"], state["reference"],
            release_unit="acute-trig-a1", event_id="A1-2755-PARALLEL-AUDIT-APPROVAL")
    for node in ("S00_RECOVER", "S01_ROUTE"):
        assert rt.next(work)["task"]["node"]["id"] == node
        rt.execute(work, node)

    block, = plan["blocks"]
    index_path, = block["sources"]
    index = read(args.root / index_path)
    coverage = {key: index[key] for key in ("blocks", "coverage", "nodes")}
    source_ref = rt.evidence(work, "file", {"path": index_path, "sha256": manifest(args.root, [index_path])[index_path]},
                             source_ref="https://github.com/rrikunagasige-dot/kyotsu-step-web/blob/5e647d7435e64eacbca75e06040f8af58f44e997/" + index_path,
                             verification_level="local_execution")

    def previous_artifact(stage, capability=None):
        ref = previous["results"][stage + "@A1"]["artifact"]
        record = rt.store.get(ref)
        if capability is None:
            return ref, record
        for key in record["capability_receipts"]:
            item = rt.store.get(key)
            if item["capability"] == capability:
                return rt.store.get(item["output"])
        raise KeyError(capability)

    passed = {}
    def recheck(stage, inputs, evidence, validate, updates=None):
        prior, old = previous_artifact(stage)
        result = run_stage(rt, work, inputs)
        assert result["node"] == stage + "@A1" and old["verdict"] == "PASS"
        outputs = {}
        for ref in result["receipts"]:
            receipt = rt.store.get(ref)
            outputs[receipt["capability"]] = rt.store.get(receipt["output"])
        explanation = validate(outputs, old)
        req = result["aiRequest"]
        rt.submit(work, result["node"], result["claimToken"], {
            **old, **(updates or {}), "evidence_refs": evidence, "priorAcceptedResult": prior,
            "capability_receipts": result["receipts"],
            "aiReview": {"requestHash": req["requestHash"], "inputHash": req["task"]["input_hash"],
                         "reviewer": "/root", "evidence": explanation},
        })
        passed[stage] = rt.state(work)["results"][result["node"]]["verdict"]

    def source_check(outputs, old):
        assert all(row["status"] == "PASS" for row in outputs.values())
        assert outputs["source.import"]["sourceIndex"][index_path] == index
        assert old["source_inventory"] == index["blocks"]
        return ["The fixed guide index and all eight decisions match the accepted source inventory."]

    prior_source = previous_artifact("C01_SOURCE")[1]["source_versions"]
    recheck("C01_SOURCE", {"source.fixed": {}, "source.import": {}, "source.coverage": coverage},
            [source_ref], source_check, {"source_versions": {**prior_source, "plan_commit": plan["source_sha"]}})

    symbols = previous_artifact("C02_CONCEPT", "knowledge.ledger")["knowledgeLedger"]
    def sequence_check(outputs, old):
        assert all(row["status"] == "PASS" for row in outputs.values())
        assert outputs["knowledge.ledger"]["knowledgeLedger"] == symbols and len(symbols) == 11
        known = set()
        for row in old["concept_dependencies"]:
            assert set(row["requires"]) <= known and known.isdisjoint(row["produces"])
            known.update(row["produces"])
        assert len(known) == len(symbols)
        return ["Eleven concept definitions and prerequisites are unchanged on the new candidate."]
    recheck("C02_CONCEPT", {"source.coverage": coverage, "knowledge.ledger": {"symbols": symbols}},
            [source_ref], sequence_check)

    cases_path = "work/items/W-GOV-010-learning-production-workflow/redesign/implementation/CURATED_CASES.json"
    catalog = read(args.root / cases_path)
    context = previous["production_context"]
    assert context["corpusHash"] == catalog["hash"] == corpus_digest(catalog["cases"])
    rt.production_context(work, context)
    cases_evidence = rt.evidence(work, "file", {"path": cases_path, "sha256": manifest(args.root, [cases_path])[cases_path]},
                               source_ref=f"https://github.com/rrikunagasige-dot/kyotsu-step-web/blob/{plan['source_sha']}/{cases_path}",
                               verification_level="local_execution")
    def case_check(outputs, old):
        retrieved = outputs["case.retrieve"]
        assert retrieved["status"] == "PASS" and retrieved["retrievalMode"] == "SCOPED_CATALOG"
        assert not retrieved["ranked"] and not retrieved["modelRan"]
        assert {item["id"] for item in retrieved["hits"]} == {item["id"] for item in old["case_dispositions"]}
        return ["The official scoped catalog returned the same cases and their previous dispositions were checked again."]
    recheck("C03_PATTERN", {"case.retrieve": {"request": {
        "cache": str(args.out.parent / "offline-encoder"), "encoder": {"local_only": True},
        "cases": catalog["cases"], "corpusHash": catalog["hash"],
        "query": "Reference angle, scale-factor motivation, ratio comparison, visible side roles, labeled formulas.",
        "scope": {"subject": "math", "mode": "textbook"}, "dimension": "meaning",
    }}}, [source_ref, cases_evidence], case_check)

    argument = previous_artifact("C04_SOLUTION", "math.solve")["argument"]
    def math_check(outputs, old):
        assert all(item["status"] == "NEEDS_AI_REVIEW" and not item["formalProof"] for item in outputs.values())
        assert all(item["argument"] == argument for item in outputs.values())
        assert old["complete_steps"] == argument["steps"] and old["conclusion"] == argument["claim"]
        return ["The accepted right-triangle similarity argument and all six steps match the current source."]
    recheck("C04_SOLUTION", {"math.solve": argument, "math.verify": argument}, [source_ref], math_check)

    finish_delta(args, prior_files, {"work": work, "candidate": plan["source_sha"],
                 "priorHead": state["head"], "head": rt.store.head, "stages": passed, "next": rt.next(work)})



def prepare_design(rt, plan, args, prior_files):
    from capabilities import run_capability
    from team_transport import bind_target

    work = plan["work_id"]
    node = rt.next(work)["task"]["node"]
    assert node["id"] == "C05_DESIGN@A1"
    record = plan["releaseIntegration"]["designReadiness"]
    relative = "math-geometry-guide-work/work/items/W-MATH-GEOMETRY-20261129-geometry-measurement/A1_DESIGN_PACKET_P002.json"
    src = "https://github.com/rrikunagasige-dot/kyotsu-step-web/blob/5e647d7435e64eacbca75e06040f8af58f44e997/" + relative
    path = args.archives / "a1-design.json"
    assert sha(path.read_bytes()) == record["packetSha256"]
    packet = read(path)
    write_identical(args.root / relative, path.read_bytes())
    packet_ref = rt.evidence(work, "file", {"path": relative, "sha256": record["packetSha256"]},
                             source_ref=src, verification_level="local_execution")
    state = rt.state(work)
    index_path, = node["source_refs"]
    index = read(args.root / index_path)
    ir = packet["ir"]
    assert packet["references"]["irHash"] == plan["proposal"]["contentDesignHash"]
    inputs = {
        "teaching.plan": packet["teaching"], "step.plan": packet["teaching"],
        "blank.plan": {"nodes": ir["nodes"]}, "prose.compose": ir, "text.verify": ir,
        "figure.verify": {"figures": packet["figures"]}, "ir.verify": ir,
        "source.audit": {"coverage": index["coverage"], "sourceBlocks": index["blocks"], "candidate": ir},
        "novice.audit": {"ir": ir},
    }
    assert list(inputs) == node["capability_requests"]
    receipts = {}
    for capability, value in inputs.items():
        reference = run_capability(rt, work, node, capability, value)
        receipt = rt.store.get(reference)
        assert receipt["status"] == ("NEEDS_AI_REVIEW" if capability == "source.audit" else "PASS")
        receipts[capability] = reference
    proof = [packet_ref] + sorted(key for key, evidence in state["evidence"].items()
                                 if evidence["kind"] in ("ci", "capture", "screenshot"))
    identity = {"ir": packet["references"]["irHash"], "packet": record["packetSha256"]}
    targets = {
        "design": bind_target(rt, work, node["id"], "design",
                              [receipts["ir.verify"], receipts["source.audit"]], proof, identity),
        "render": bind_target(rt, work, node["id"], "render",
                              [receipts["figure.verify"], receipts["novice.audit"]], proof, {"packet": record["packetSha256"]}),
    }
    finish_delta(args, prior_files, {
        "work": work, "candidate": plan["source_sha"], "priorHead": record["head"], "head": rt.store.head,
        "node": node["id"], "inputHash": rt.task(work, node["id"])["input_hash"], "nativeEvidence": proof,
        "capabilityReceipts": receipts, "targets": targets, "next": rt.next(work),
    })



def ledger_result(path):
    with zipfile.ZipFile(path) as package:
        payload = package.read("a1-2755-ledger-delta.tar.gz")
    with tarfile.open(fileobj=io.BytesIO(payload), mode="r:gz") as source:
        return json.load(source.extractfile("./registration.json"))


def submit_design(rt, plan, previous, args, prior_files):
    from production import ai_request
    from store import digest
    from team_transport import capture_harness, record_output, reconcile_task, register_task

    work = plan["work_id"]
    integration = plan["releaseIntegration"]
    registration = integration["designRegistration"]
    bundle = ledger_result(args.archives / f"{registration['artifact']}.zip")
    node_id = "C05_DESIGN@A1"
    state = rt.state(work)
    task = rt.task(work, node_id)
    source = plan["source_sha"]
    assert bundle["candidate"] == task["candidate_sha"] == source
    assert bundle["inputHash"] == task["input_hash"]
    assert bundle["head"] == rt.store.head == registration["head"]
    ref = integration["designReadiness"]["packetSha256"]
    proof = bundle["nativeEvidence"]
    path = args.archives / "a1-design.json"
    assert sha(path.read_bytes()) == ref
    dst = args.root / "math-geometry-guide-work/work/items/W-MATH-GEOMETRY-20261129-geometry-measurement/A1_DESIGN_PACKET_P002.json"
    write_identical(dst, path.read_bytes())
    authorizations = registration["approval"]
    rt.user(work, "continue", authorizations["answer"], plan["proposal"]["hash"], authorizations["reference"],
            release_unit="acute-trig-a1", event_id="A1-2755-C05-REVIEW-PUBLIC-RECORD")

    teams = []
    for facet, claim, review_type, role in (
        ("design", "teaching", "source-review", "A"),
        ("render", "layout", "learner-visible-review", "B"),
    ):
        report = registration["reports"][facet]
        assert report["verdict"] == "PASS" and report["candidate"] == source
        actor = report["agent"]
        task_ref = report["taskRef"]
        target_ref = bundle["targets"][facet]["targetManifestRef"]
        target = rt.store.get(target_ref)
        assert target["sourceSHA"] == source and target["inputHash"] == task["input_hash"]
        assert ref in target["artifactHashes"].values()
        active = capture_harness(rt, work, {
            "agentRef": actor, "taskRef": task_ref, "parentRef": "/root", "toolName": "collaboration.spawn_agent",
            "attestationMethod": "transcribed-tool-result", "rawResult": {"task_name": actor},
        })["artifactRef"]
        packet = {
            "baseNodeInputHash": task["input_hash"], "sourceRefs": [*task["node"]["source_refs"], *report["sources"]],
            "sourceSHA": source, "nativeEvidenceRefs": proof,
            "authorHistory": [{"claimRef": claim, "facet": facet, "block": "A1", "semanticContributorRefs": ["/root"]}],
            "contextExposure": {"forkMode": "none", "authorRationaleVisibleAtFirstPass": False},
            "taskInstruction": report["instruction"], "targetManifestRef": target_ref,
        }
        packet["packetHash"] = digest(packet)
        assignment = {"assignmentId": task_ref, "node": node_id, "block": "A1", "facet": facet,
                      "claimRefs": [claim], "performerRef": actor, "role": "reviewer", "roleEpoch": 1,
                      "inputHash": task["input_hash"], "sourceSHA": source, "artifactHashes": target["artifactHashes"],
                      "writeMode": "READ_ONLY_BY_INSTRUCTION_NOT_OS_SANDBOX", "allowedPaths": [], "dependsOnTasks": [],
                      "budget": {"tokenBudget": None}, "independent": True, "targetManifestRef": target_ref}
        registered = register_task(rt, work, assignment, packet, {"agentRef": actor, "taskRef": task_ref,
                     "parentRef": "/root", "logicalRole": role, "attestationMethod": "transcribed-tool-result",
                     "toolResultRef": active})
        reg_ref = registered["registrationRef"]
        first = rt.store.put({"assignmentHash": registered["assignmentHash"], "packetHash": packet["packetHash"],
                              "agentRef": actor, "recordType": "collector-summary", "text": report["firstPass"]})
        decision = {"assignmentHash": registered["assignmentHash"], "packetHash": packet["packetHash"],
                    "performerRef": actor, "kind": "review", "claimRef": claim, "facet": facet,
                    "reviewKind": review_type, "targetHash": ref, "verdict": "PASS", "findings": [],
                    "authorSeparation": True, "sourceFirst": True, "firstPass": True,
                    "firstPassArtifactRef": first, "evidenceRefs": proof,
                    "rationale": report["summary"] + " " + report["limits"]}
        report_ref = capture_harness(rt, work, {"agentRef": actor, "taskRef": task_ref, "channel": "subagent-message",
                     "rawResult": {"recordType": "collector-summary", "text": report["summary"], "limits": report["limits"]},
                     "structuredOutputHash": digest(decision), "attestationMethod": "transcribed-tool-result"})["artifactRef"]
        completed = record_output(rt, work, reg_ref, {**decision, "harnessOutputRef": report_ref})
        close_ref = capture_harness(rt, work, {"agentRef": actor, "taskRef": task_ref,
                    "toolName": "collaboration.list_agents", "observedStatus": "COMPLETED",
                    "rawResult": {"agent_name": actor, "agent_status": "completed"},
                    "attestationMethod": "transcribed-tool-result"})["artifactRef"]
        reconcile_task(rt, work, reg_ref, "COMPLETED", [close_ref])
        teams.append((reg_ref, completed["outputRef"]))

    old = rt.store.get(previous["results"][node_id]["artifact"])
    cases = rt.store.get(state["results"]["C03_PATTERN@A1"]["artifact"])
    claim = rt.claim(work, node_id, "geometry-a1-design-collector")
    request = ai_request(rt, work, node_id)
    rt.submit(work, node_id, claim["claim_token"], {
        **old, "evidence_refs": proof, "capability_receipts": list(bundle["capabilityReceipts"].values()),
        "protected_scope": plan["scope"]["preserve"], "case_dispositions": cases["case_dispositions"],
        "teamCollection": {"submissionActor": "M", "registrationRefs": [v[0] for v in teams],
                           "outputRefs": [v[1] for v in teams]},
        "aiReview": {"requestHash": request["requestHash"], "inputHash": request["task"]["input_hash"],
                     "reviewer": "/root", "evidence": [v[1] for v in teams]},
    })
    assert rt.state(work)["results"][node_id]["verdict"] == "PASS"
    finish_delta(args, prior_files, {"work": work, "candidate": source, "priorHead": registration["head"],
                 "head": rt.store.head, "stages": {node_id: "PASS"}, "next": rt.next(work)})



def verify_implementation(rt, plan, previous, args, prior_files):
    from capabilities import run_stage
    from contracts import manifest

    work = plan["work_id"]
    source = plan["source_sha"]
    integration = plan["releaseIntegration"]
    permit = integration["implementationCheck"]
    assert rt.next(work)["task"]["node"]["id"] == "C06_APPROVAL@A1"
    state = rt.state(work)
    assert state["results"]["C05_DESIGN@A1"]["verdict"] == "PASS"
    proof = sorted(key for key, evidence in state["evidence"].items()
                   if evidence["kind"] in ("ci", "capture", "screenshot"))
    reader = "src/components/textbook/AcuteTrigA1ReadingFlow.tsx"
    proof.append(rt.evidence(work, "file", {"path": reader, "sha256": manifest(args.root, [reader])[reader]},
                            source_ref=f"https://github.com/rrikunagasige-dot/kyotsu-step-web/blob/{source}/{reader}",
                            verification_level="local_execution"))
    event = rt.user(work, "approve_proposal", permit["answer"], plan["proposal"]["hash"], permit["reference"],
                   release_unit="acute-trig-a1", event_id="A1-2755-EXACT-IMPLEMENTATION-APPROVAL")
    rt.accept(work, "C06_APPROVAL@A1", event, proof)

    path = args.archives / "a1-design.json"
    assert sha(path.read_bytes()) == integration["designReadiness"]["packetSha256"]
    ir = read(path)["ir"]
    passed = {"C06_APPROVAL@A1": "PASS"}
    def step(node, inputs):
        result = run_stage(rt, work, inputs)
        assert result["node"] == node
        states = {rt.store.get(ref)["status"] for ref in result["receipts"]}
        assert states and states <= {"PASS", "NEEDS_AI_REVIEW"}
        record = {"verdict": "PASS", "evidence_refs": proof, "sourceSHA": source,
                  "capability_receipts": result["receipts"]}
        if "NEEDS_AI_REVIEW" in states:
            request = result["aiRequest"]
            argument_result = rt.state(work)["results"]["C04_SOLUTION@A1"]["artifact"]
            record.update(proofStatus="AI_ARGUMENT_REVIEWED", formalProof=False,
                          aiReview={"requestHash": request["requestHash"],
                                    "inputHash": request["task"]["input_hash"], "reviewer": "/root",
                                    "evidence": [argument_result]})
        rt.production_result(work, node, result["claimToken"], record)
        passed[node] = rt.state(work)["results"][node]["verdict"]

    step("C07_BUILD@A1", {"ir.compile": ir})
    cap = integration["capture"]
    archive_path = args.archives / f"{cap['artifact']}.zip"
    with zipfile.ZipFile(archive_path) as evidence:
        log = evidence.read("a1-browser.log").decode()
        widths = [320, 390, 430, 1440]
        assert "6 passed" in log
        assert all(f"progress resumes at {width}px" in log for width in widths)
        assert "A1 uses Japanese" in log and "reset preserve" in log

    solved = rt.store.get(state["results"]["C04_SOLUTION@A1"]["artifact"])
    for ref in solved["capability_receipts"]:
        op = rt.store.get(ref)
        if op["capability"] == "math.verify":
            argument = rt.store.get(op["output"])["argument"]
            break
    else:
        raise ValueError("C04 did not record an exact argument")
    step("C08_VERIFY@A1", {
        "math.verify": argument, "ir.verify": ir,
        "browser.verify": {"browserReceipt": {"status": "PASS", "sourceSHA": source, "widths": widths,
                         "statesVerified": True, "semanticIdsVerified": True, "evidence_refs": proof}},
        "protected.verify": {},
    })
    assert set(passed.values()) == {"PASS"}
    finish_delta(args, prior_files, {"work": work, "candidate": source, "priorHead": permit["head"],
                 "head": rt.store.head, "stages": passed, "next": rt.next(work)})



def record_post_build_review(rt, work, node, source, claim, role, proof, target_ref, target_hash, report):
    from store import digest
    from team_transport import capture_harness, record_output, reconcile_task, register_task

    task = rt.task(work, node)
    target = rt.store.get(target_ref)
    actor = report["agent"]
    task_ref = report["taskRef"]
    assert report["verdict"] in {"PASS", "FAIL"} and report["candidate"] == source
    assert target["sourceSHA"] == source and target["inputHash"] == task["input_hash"]
    assert target_hash in target["artifactHashes"].values()
    seen = capture_harness(rt, work, {"agentRef": actor, "taskRef": task_ref, "parentRef": "/root",
        "toolName": "collaboration.spawn_agent", "attestationMethod": "transcribed-tool-result",
        "rawResult": {"task_name": actor}})["artifactRef"]
    packet = {"baseNodeInputHash": task["input_hash"], "sourceSHA": source,
              "sourceRefs": [*task["node"]["source_refs"], *report["sources"]], "nativeEvidenceRefs": proof,
              "authorHistory": [{"claimRef": claim, "facet": "render", "block": task["node"]["block"],
                                 "semanticContributorRefs": ["/root"]}],
              "contextExposure": {"forkMode": "none", "authorRationaleVisibleAtFirstPass": False},
              "taskInstruction": report["instruction"], "targetManifestRef": target_ref}
    packet["packetHash"] = digest(packet)
    assignment = {"assignmentId": task_ref, "node": node, "block": task["node"]["block"],
                  "facet": "render", "claimRefs": [claim], "performerRef": actor, "role": "reviewer",
                  "roleEpoch": 1, "inputHash": task["input_hash"], "sourceSHA": source,
                  "artifactHashes": target["artifactHashes"], "writeMode": "READ_ONLY_BY_INSTRUCTION_NOT_OS_SANDBOX",
                  "allowedPaths": [], "dependsOnTasks": [], "budget": {"tokenBudget": None},
                  "independent": True, "targetManifestRef": target_ref}
    reg = register_task(rt, work, assignment, packet, {"agentRef": actor, "taskRef": task_ref,
        "parentRef": "/root", "attestationMethod": "transcribed-tool-result", "logicalRole": role, "toolResultRef": seen})
    first_ref = rt.store.put({"assignmentHash": reg["assignmentHash"], "packetHash": packet["packetHash"],
                             "agentRef": actor, "recordType": "collector-summary", "text": report["firstPass"]})
    findings = []
    if report["verdict"] == "FAIL":
        findings.append({"findingId": "A1-G2-COUNTING-CHAPTER-ACEF",
                         "claimRef": claim, "facet": "render", "reason": report["summary"],
                         "evidenceRefs": proof, "resolution": "OPEN"})
    decision = {"assignmentHash": reg["assignmentHash"], "packetHash": packet["packetHash"],
                "performerRef": actor, "kind": "review", "claimRef": claim, "facet": "render",
                "reviewKind": "learner-visible-review", "targetHash": target_hash, "verdict": report["verdict"],
                "findings": findings, "authorSeparation": True, "sourceFirst": True, "firstPass": True,
                "firstPassArtifactRef": first_ref, "evidenceRefs": proof,
                "rationale": report["summary"] + " " + report["limits"]}
    transcript = capture_harness(rt, work, {"agentRef": actor, "taskRef": task_ref, "channel": "subagent-message",
        "rawResult": {"recordType": "collector-summary", "text": report["summary"], "limits": report["limits"]},
        "structuredOutputHash": digest(decision), "attestationMethod": "transcribed-tool-result"})["artifactRef"]
    saved = record_output(rt, work, reg["registrationRef"], {**decision, "harnessOutputRef": transcript})
    done = capture_harness(rt, work, {"agentRef": actor, "taskRef": task_ref, "toolName": "collaboration.list_agents",
        "observedStatus": "COMPLETED", "rawResult": {"agent_name": actor, "agent_status": "completed"},
        "attestationMethod": "transcribed-tool-result"})["artifactRef"]
    reconcile_task(rt, work, reg["registrationRef"], "COMPLETED", [done])
    return reg["registrationRef"], saved["outputRef"]


def final_audit(rt, plan, previous, args, prior_files):
    from capabilities import run_stage
    from team_transport import bind_target

    work = plan["work_id"]
    source = plan["source_sha"]
    integration = plan["releaseIntegration"]
    record = integration["finalAudit"]
    active_release = read(args.archives / "live-release.json")
    assert active_release["sourceSHA"] == record["expectedLive"] == active_release["countingChapter"]["sourceSHA"]
    assert active_release["countingChapter"]["previousSourceSHA"] == integration["servedBase"]
    assert active_release["countingChapter"]["lessons"] == 19 and active_release["countingChapter"]["questions"] == 89
    checked = (args.archives / "public-difference.txt").read_text().splitlines()
    assert set(checked) == set(record["newPublishedPaths"]) and len(checked) == 117
    assert active_release["storageKey"] == "kyotsu-step-gate3-math-20261023"
    state = rt.state(work)
    assert state["results"]["C08_VERIFY@A1"]["verdict"] == "PASS"
    index_path, = plan["blocks"][0]["sources"]
    index = read(args.root / index_path)
    packet_path = args.archives / "a1-design.json"
    assert sha(packet_path.read_bytes()) == integration["designReadiness"]["packetSha256"]
    ir = read(packet_path)["ir"]
    permit = record["approval"]
    rt.user(work, "continue", permit["answer"], plan["proposal"]["hash"], permit["reference"],
            release_unit="acute-trig-a1", event_id="A1-2755-FINAL-AUDIT-REGISTRATION")
    proof = sorted(key for key, evidence in state["evidence"].items()
                   if evidence["kind"] in ("ci", "capture", "screenshot"))
    public_check = rt.evidence(work, "check", {"status": "PASS", "source_sha": source, "checks": {
        "currentPublicSource": active_release["sourceSHA"], "reviewedPublicSource": integration["servedBase"],
        "storageKey": active_release["storageKey"], "missingPublicPaths": checked}}, source_ref=
        "https://rrikunagasige-dot.github.io/kyotsu-step-web/release.json", verification_level="local_execution")
    proof.append(public_check)
    image_hashes = {Path(e["data"]["path"]).name: e["data"]["sha256"] for e in state["evidence"].values()
                    if e["kind"] == "screenshot"}
    assert image_hashes == integration["capture"]["images"]
    image_target = image_hashes["a1-03-before-320.png"]
    case_record = rt.store.get(state["results"]["C03_PATTERN@A1"]["artifact"])

    def audited(node, inputs, claim, key, role, fields):
        result = run_stage(rt, work, inputs)
        assert result["node"] == node
        assert all(rt.store.get(re)["status"] in ("PASS", "NEEDS_AI_REVIEW") for re in result["receipts"])
        target = bind_target(rt, work, node, "render", result["receipts"], proof, image_hashes)["targetManifestRef"]
        reg, out = record_post_build_review(rt, work, node, source, claim, role, proof, target, image_target,
                                            record["reports"][key])
        request = result["aiRequest"]
        rt.submit(work, node, result["claimToken"], {
            **fields, "verdict": record["reports"][key]["verdict"], "evidence_refs": proof, "capability_receipts": result["receipts"],
            "teamCollection": {"submissionActor": "M", "registrationRefs": [reg], "outputRefs": [out]},
            "aiReview": {"requestHash": request["requestHash"], "inputHash": request["task"]["input_hash"],
                         "reviewer": "/root", "evidence": [out]},
        })
        return target

    semantic = audited("C09_SEMANTIC@A1", {
        "source.audit": {"coverage": index["coverage"], "sourceBlocks": index["blocks"], "candidate": ir},
        "novice.audit": {"ir": ir}}, "implemented-visible", "semantics", "A", {
        "reasoning_review": integration["designRegistration"]["reports"]["design"]["summary"],
        "prose_figure_review": record["reports"]["semantics"]["summary"],
        "choice_review": "All eight decisions and hints, correction, progress and four viewport widths were verified.",
        "case_dispositions": case_record["case_dispositions"], "unknowns": [],
    })
    rows = [
        {"artifact": index_path, "surface": "Fixed source coverage and material semantics"},
        {"artifact": "Integrated existing curriculum", "surface": "Historical 27557afb source; C03 through C05 retained on that baseline"},
        {"artifact": "A1 application", "surface": "Four widths and two exact images of screen 3"},
        {"artifact": "Existing progress", "surface": "Byte-matched builds and synthetic history transfer"},
        {"artifact": "Cross-unit tests", "surface": "Exact shared test suite and published counting items"},
    ]
    for row in rows:
        row.update(block_id="A1", version=source, status="PASS", evidence_refs=proof)
    rows.append({"artifact": "Current public counting chapter", "block_id": "A1", "version": source,
                 "surface": "117 live-only paths for the 19 published lessons are missing from this candidate",
                 "status": "FAIL", "new_regression": True, "evidence_refs": proof})
    audits = audited("G2_AUDIT@acute-trig-a1", {"protected.verify": {}, "impact.inventory": {}},
        "integrated-release", "integration", "B", {
        "audit_rows": rows, "release_readiness": "BLOCKED", "impact_sweep_completion": "BLOCKED", "unknowns": [],
        "audit_method": {"method": "Independent review of the public baseline, exact source, test evidence and history transfer.",
                         "reviewer": record["reports"]["integration"]["agent"], "independent": True,
                         "independence_evidence": record["reports"]["integration"]["firstPass"]},
    })
    next_task = rt.next(work)
    assert next_task["status"] == "FAILED" and next_task["node"] == "G2_AUDIT@acute-trig-a1"
    assert not rt.state(work)["external"]
    finish_delta(args, prior_files, {"work": work, "candidate": source, "priorHead": record["head"],
        "head": rt.store.head, "stages": {"C09_SEMANTIC@A1": "PASS", "G2_AUDIT@acute-trig-a1": "FAIL"},
        "semanticTarget": semantic, "auditTarget": audits, "next": next_task})


def main():
    cli = argparse.ArgumentParser()
    for key in ("root", "archives", "store", "plan", "out", "delta"):
        cli.add_argument("--" + key, type=Path, required=True)
    cli.add_argument("--verify-only", action="store_true")
    args = cli.parse_args()
    root = args.root.resolve()
    sys.path[:0] = [str(root / "workflow"), str(root)]
    from contracts import manifest
    from runtime import Runtime
    from store import digest

    plan = read(args.plan)
    integration = plan["releaseIntegration"]
    restore_history(plan, args.archives, args.store, digest)
    resume = integration.get("resumption")
    if resume:
        replay_registration(args.archives / f"{resume['artifact']}.zip", resume, args.store)
    ready = integration.get("designReadiness")
    if ready:
        replay_registration(args.archives / f"{ready['artifact']}.zip", ready, args.store)
    registration = integration.get("designRegistration")
    if registration:
        replay_registration(args.archives / f"{registration['artifact']}.zip", registration, args.store)
    implementation = integration.get("implementationCheck")
    if implementation:
        replay_registration(args.archives / f"{implementation['artifact']}.zip", implementation, args.store)
    final = integration.get("finalAudit")
    if final:
        replay_registration(args.archives / f"{final['artifact']}.zip", final, args.store)
    runtime = Runtime(args.store, root)
    boundary = final or implementation or registration or ready or resume
    expected_head = boundary["head"] if boundary else integration["historicalHead"]
    assert runtime.store.head == expected_head
    work = plan["work_id"]
    old_work = plan["parent_work"]
    previous = runtime.state(old_work)
    assert previous["results"]["G2_AUDIT@acute-trig-a1"]["verdict"] == "FAIL"
    opening = next(e for e in runtime.store.events() if e["work"] == old_work and e["kind"] == "opened")
    snapshot = runtime.store.get(opening["payload"]["original_snapshot"])["files_hex"]
    capture = integration["capture"]
    images = capture_evidence(plan, args.archives / f"{capture['artifact']}.zip")
    if args.verify_only:
        print(runtime.store.head, len(runtime.store.events()), len(images))
        return

    for rel in plan["source_manifest"]:
        if rel not in plan["scope"]["paths"]:
            data = bytes.fromhex(snapshot[rel])
            assert sha(data) == plan["source_manifest"][rel]
            write_identical(root / rel, data)
    assert manifest(root, plan["source_manifest"]) == plan["source_manifest"]
    assert manifest(root, plan["protected_manifest"]) == plan["protected_manifest"]
    prior_files = {p.relative_to(args.store) for group in ("events", "artifacts")
                   for p in (args.store / group).glob("*.json")}
    if resume:
        for name, image in images.items():
            write_identical(root / "a1-current-capture" / name, image)
        if final:
            final_audit(runtime, plan, previous, args, prior_files)
        elif implementation:
            verify_implementation(runtime, plan, previous, args, prior_files)
        elif registration:
            submit_design(runtime, plan, previous, args, prior_files)
        elif ready:
            prepare_design(runtime, plan, args, prior_files)
        else:
            review_sources(runtime, plan, previous, args, prior_files)
        return
    runtime.open(plan)

    approval = integration["registrationApproval"]
    runtime.user(work, "continue", approval["answer"], plan["proposal"]["hash"], approval["reference"],
                 release_unit="acute-trig-a1", event_id="A1-2755-FORMAL-REGISTRATION")
    run_url = f"https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/{capture['run']}"
    source = plan["source_sha"]
    ci = runtime.evidence(work, "ci", {"id": capture["run"], "status": "completed",
                                         "conclusion": "success", "head_sha": source, "html_url": run_url},
                          source_ref=run_url)
    folder = Path("a1-current-capture")
    paths = {}
    for name, data in images.items():
        rel = (folder / name).as_posix()
        write_identical(root / rel, data)
        paths[rel] = sha(data)
    cap = runtime.evidence(work, "capture", {"ci_ref": ci, "source_sha": source,
                                               "artifact_sha256": capture["archiveSha256"], "files": paths},
                           source_ref=run_url)
    screens = [runtime.evidence(work, "screenshot", {"capture_ref": cap, "source_sha": source,
                                                    "path": rel, "sha256": h, "width": 320},
                                source_ref=run_url, verification_level="local_execution")
               for rel, h in paths.items()]
    for node in ("S00_RECOVER", "S01_ROUTE"):
        if runtime.next(work).get("task", {}).get("node", {}).get("id") != node:
            break
        runtime.execute(work, node)
    output = {"work": work, "candidate": source, "priorHead": integration["historicalHead"],
              "head": runtime.store.head, "ci": ci, "capture": cap, "screens": screens, "next": runtime.next(work)}
    finish_delta(args, prior_files, output)


if __name__ == "__main__":
    main()
