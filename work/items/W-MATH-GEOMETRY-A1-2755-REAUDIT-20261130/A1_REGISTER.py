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
    runtime = Runtime(args.store, root)
    assert runtime.store.head == (resume["head"] if resume else integration["historicalHead"])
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
