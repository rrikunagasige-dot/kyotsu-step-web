"""Register the exact geometry display correction and reconcile its source review."""
import argparse
import hashlib
import io
import json
import math
from pathlib import Path, PurePosixPath
import re
import sys
import tarfile
import zipfile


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


def restore(path, info, store):
    assert sha(path.read_bytes()) == info["sha256"]
    with zipfile.ZipFile(path) as package:
        archive = package.read("math-geometry-p004-review.tar.gz")
        assert sha(archive) == package.read("math-geometry-p004-review.sha256").decode().split()[0]
    with tarfile.open(fileobj=io.BytesIO(archive), mode="r:gz") as file:
        report = json.load(file.extractfile("p004-review.json"))
        assert report["verdict"] == "PASS" and report["head"] == info["head"]
        for member in file:
            parts = PurePosixPath(member.name).parts
            if member.isfile() and len(parts) == 3 and parts[0] == "store" and parts[1] in {"events", "artifacts"}:
                assert re.fullmatch(r"[A-Za-z0-9_-]+\.json", parts[2]), member.name
                write_identical(store.joinpath(*parts[1:]), file.extractfile(member).read())


def capture(path, info):
    assert sha(path.read_bytes()) == info["zipSha256"]
    with zipfile.ZipFile(path) as package:
        assert package.read("source-sha.txt").decode().strip() == info["candidate"]
        assert package.read("baseline-sha.txt").decode().strip() == info["parent"]
        shared = re.sub(chr(27) + r"\[[0-9;]*m", "", package.read("shared-vitest.log").decode())
        browser = package.read("browser.log").decode()
        assert re.findall(r"\b(\d+) passed\b", shared)[-1] == str(info["shared"])
        assert re.findall(r"\b(\d+) passed\b", browser)[-1] == str(info["browser"])
        assert re.findall(r"\b(\d+) skipped\b", browser)[-1] == str(info["skippedBrowser"])
        manifest = package.read("dist-sha256.txt")
        assert len(manifest.splitlines()) == info["distFiles"] and sha(manifest) == info["distSHA256"]

        images = {}
        reading = package.read("screen9-reading.json")
        assert sha(reading) == info["readingSha256"]
        labels = json.loads(reading)
        assert "30°を基準にすると、対辺は横の辺で長さ1、底辺は縦の辺で長さ√3" in labels["30"]
        assert "60°を基準にすると、対辺は縦の辺で長さ√3、底辺は横の辺で長さ1" in labels["60"]
        for row in package.read("screen9-12-sha256.txt").decode().splitlines():
            digest, name = row.split()
            if name == "screen9-reading.json":
                assert digest == sha(reading)
            else:
                assert name in info["images"] and sha(package.read(name)) == digest
                images[name] = digest
        assert images == info["images"] and len(images) == 3


def restore_registration(path, info, store):
    assert sha(path.read_bytes()) == info["archiveSha256"]
    name = "a2-combined-ledger-delta"
    with zipfile.ZipFile(path) as package:
        archive = package.read(name + ".tar.gz")
        assert sha(archive) == package.read(name + ".sha256").decode().split()[0]
    with tarfile.open(fileobj=io.BytesIO(archive), mode="r:gz") as file:
        report = json.load(file.extractfile("./registration.json"))
        assert report["head"] == info["head"]
        for member in file:
            parts = PurePosixPath(member.name).parts
            if member.isfile() and len(parts) == 2 and parts[0] in {"events", "artifacts"}:
                assert re.fullmatch(r"[A-Za-z0-9_-]+\.json", parts[1]), member.name
                write_identical(store.joinpath(*parts), file.extractfile(member).read())


def verify_measurement():
    def ratio(fn, deg):
        return fn(math.radians(deg))

    assert [round(ratio(fn, deg), 4) for fn, deg in
            ((math.cos, 20), (math.sin, 63), (math.tan, 50))] == [.9397, .8910, 1.1918]
    for fn, target, degree in ((math.sin, .39, 23), (math.cos, .53, 58),
                               (math.tan, .14, 8), (math.tan, .20, 11)):
        angles = range(degree - 1, degree + 2)
        assert min(angles, key=lambda deg: abs(target - round(ratio(fn, deg), 4))) == degree
    assert round(100 * ratio(math.cos, 10)) == 98
    assert round(15 / ratio(math.tan, 14), 1) == 60.2
    assert math.isclose(1 / ratio(math.tan, 14), ratio(math.tan, 76))
    assert math.isclose(math.sqrt(3) ** 2 + 1, 4) and math.isclose(math.sqrt(2) ** 2, 2)


def rereview(rt, plan, previous, root, out):
    from capabilities import run_stage
    from contracts import manifest
    from tools.textbook.corpus.core import digest as corpus_digest

    work = plan["work_id"]
    approval = plan["releaseIntegration"]["resumption"]
    block, = plan["blocks"]
    suffix = "@" + block["id"]
    audit = rt.next(work)
    assert audit["reason"] == "CORRECTION_FIRST"
    assert {row["id"] for row in audit["issues"]} == {f"N07-USER-F{i:02d}" for i in range(1, 7)}
    rt.user(work, "priority_override", approval["answer"], plan["proposal"]["hash"],
            approval["reference"], release_unit=block["release_unit"],
            event_id="A2-SCREEN9-PARALLEL-REREVIEW-20261130")
    for node in ("S00_RECOVER", "S01_ROUTE"):
        assert rt.next(work)["task"]["node"]["id"] == node
        rt.execute(work, node)

    index_path, = block["sources"]
    index = read(root / index_path)
    coverage = {key: index[key] for key in ("blocks", "coverage", "nodes")}
    assert len(index["nodes"]) == 13
    proof_ref = rt.evidence(work, "file", {"path": index_path, "sha256": manifest(root, [index_path])[index_path]},
                            source_ref="https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/46290464800",
                            verification_level="local_execution")

    def prior(stage):
        ref = previous["results"][stage + suffix]["artifact"]
        record = rt.store.get(ref)
        assert record["verdict"] == "PASS"
        return ref, record

    def capability(stage, name):
        for ref in prior(stage)[1]["capability_receipts"]:
            receipt = rt.store.get(ref)
            if receipt["capability"] == name:
                return rt.store.get(receipt["output"])
        raise KeyError(name)

    passed = {}

    def submit(stage, inputs, validate, updates=None, extra=()):
        previous_ref, old = prior(stage)
        run = run_stage(rt, work, inputs)
        assert run["node"] == stage + suffix
        receipts = [rt.store.get(ref) for ref in run["receipts"]]
        outputs = {item["capability"]: rt.store.get(item["output"]) for item in receipts}
        failures = {key: row for key, row in outputs.items()
                    if row["status"] not in ("PASS", "NEEDS_AI_REVIEW")}
        assert not failures, {key: {field: row.get(field) for field in ("status", "reason", "stderr")}
                              for key, row in failures.items()}
        findings = validate(outputs, old)
        request = run["aiRequest"]
        rt.submit(work, run["node"], run["claimToken"], {
            **old, **(updates or {}), "evidence_refs": [proof_ref, *extra], "priorAcceptedResult": previous_ref,
            "capability_receipts": run["receipts"],
            "aiReview": {"requestHash": request["requestHash"], "inputHash": request["task"]["input_hash"],
                         "reviewer": "/root", "evidence": findings},
        })
        passed[stage] = rt.state(work)["results"][run["node"]]["verdict"]
        assert passed[stage] == "PASS"

    def check_source(outputs, old):
        assert all(row["status"] == "PASS" for row in outputs.values())
        assert outputs["source.import"]["sourceIndex"][index_path] == index
        assert old["source_inventory"] == index["blocks"]
        return ["The fixed guide index matches the six approved source entries and thirteen decisions."]

    source_versions = prior("C01_SOURCE")[1]["source_versions"]
    submit("C01_SOURCE", {"source.fixed": {}, "source.import": {}, "source.coverage": coverage},
           check_source, {"source_versions": {**source_versions, "plan_commit": plan["source_sha"]}})

    symbols = capability("C02_CONCEPT", "knowledge.ledger")["knowledgeLedger"]

    def check_learning(outputs, old):
        assert all(row["status"] == "PASS" for row in outputs.values())
        assert outputs["knowledge.ledger"]["knowledgeLedger"] == symbols and len(symbols) == 11
        known = {"right-triangle-ratios", "pythagorean-theorem", "decimal-approximation", "parallel-angle-equality"}
        path = old["concept_dependencies"]
        assert [row["screen"] for row in path] == list(range(9, 14))
        for row in path:
            assert set(row["requires"]) <= known and known.isdisjoint(row["produces"])
            known.update(row["produces"])
        assert known == {row["id"] for row in symbols}
        return ["Four existing concepts support seven new concepts across screens 9 through 13."]

    submit("C02_CONCEPT", {"source.coverage": coverage, "knowledge.ledger": {"symbols": symbols}}, check_learning)

    catalog_path = "work/items/W-GOV-010-learning-production-workflow/redesign/implementation/CURATED_CASES.json"
    catalog = read(root / catalog_path)
    context = previous["production_context"]
    assert context["corpusHash"] == catalog["hash"] == corpus_digest(catalog["cases"])
    rt.production_context(work, context)
    case_ref = rt.evidence(work, "file", {"path": catalog_path, "sha256": manifest(root, [catalog_path])[catalog_path]},
                          source_ref=f"https://github.com/rrikunagasige-dot/kyotsu-step-web/blob/{plan['source_sha']}/{catalog_path}",
                          verification_level="local_execution")

    def check_cases(outputs, old):
        result = outputs["case.retrieve"]
        assert result["status"] == "PASS" and result["retrievalMode"] == "SCOPED_CATALOG"
        assert not result["ranked"] and not result["modelRan"]
        assert len(result["hits"]) == 9
        assert {row["id"] for row in result["hits"]} == {row["id"] for row in old["case_dispositions"]}
        return ["Nine scoped cases correspond to the accepted decisions for ratio roles, tables, and measurement figures."]

    submit("C03_PATTERN", {"case.retrieve": {"request": {
        "cache": str(out.parent / "offline-encoder"), "encoder": {"local_only": True},
        "cases": catalog["cases"], "corpusHash": catalog["hash"],
        "query": "Known side roles, one learner decision, phase-specific visual reveal, exercise feedback.",
        "scope": {"subject": "math", "mode": "textbook"}, "dimension": "meaning",
    }}}, check_cases, extra=(case_ref,))

    argument = capability("C04_SOLUTION", "math.solve")["argument"]

    def check_math(outputs, old):
        assert all(row["status"] == "NEEDS_AI_REVIEW" and not row["formalProof"] for row in outputs.values())
        assert all(row["argument"] == argument for row in outputs.values())
        assert old["complete_steps"] == argument["steps"] and len(argument["steps"]) == 6
        assert old["conclusion"] == argument["claim"] and argument["sourceRefs"] == sorted(row["id"] for row in index["blocks"])
        verify_measurement()
        return ["Recomputed the special triangles, three inverse lookups, slope lookup, and distances of 98 m and 60.2 m. Both depression-angle calculations agree."]

    submit("C04_SOLUTION", {"math.solve": argument, "math.verify": argument}, check_math,
           {"math_evidence": [proof_ref]})
    return passed



def main():
    cli = argparse.ArgumentParser()
    for name in ("root", "store", "plan", "previous", "registered", "accepted", "display", "out", "delta"):
        cli.add_argument("--" + name, type=Path, required=True)
    cli.add_argument("--verify-only", action="store_true")
    cli.add_argument("--evidence", type=Path)
    cli.add_argument("--history-only", action="store_true")
    cli.add_argument("--newer", type=Path, required=True)
    args = cli.parse_args()
    root = args.root.resolve()
    sys.path[:0] = [str(root / "workflow"), str(root)]
    from contracts import manifest
    from runtime import Runtime

    plan = read(args.plan)
    integration = plan["releaseIntegration"]
    initial, registered, accepted = (integration[key] for key in ("parentLedger", "registered", "accepted"))
    display = integration["throughDisplay"]
    restore(args.previous, initial, args.store)
    restore_registration(args.registered, registered, args.store)
    restore_registration(args.accepted, accepted, args.store)
    restore_registration(args.display, display, args.store)
    checkpoints = integration["historyAfterDisplay"]
    for checkpoint in checkpoints:
        restore_registration(args.newer / f"{checkpoint['artifact']}.zip", checkpoint, args.store)
    last = checkpoints[-1]
    rt = Runtime(args.store, root)
    events = rt.store.events()
    assert len(events) == last["events"] and rt.store.head == last["head"]
    for checkpoint in (initial, registered, accepted, display, *checkpoints):
        assert events[checkpoint["events"] - 1]["hash"] == checkpoint["head"]
    legacy = "W-MATH-GEOMETRY-A2-A3-20261130"
    legacy_state = rt.state(legacy)
    assert legacy_state["results"]["C05_DESIGN@A2-A3"]["verdict"] == "PASS"
    previous = plan["parent_work"]
    state = rt.state(previous)
    assert state["results"]["C09_SEMANTIC@A2-A3"]["verdict"] == "FAIL"
    verify_measurement()
    for stage in ("C01_SOURCE", "C02_CONCEPT", "C03_PATTERN", "C04_SOLUTION"):
        assert state["results"][stage + "@A2-A3"]["verdict"] == "PASS"
    opening = next(e for e in events if e["work"] == previous and e["kind"] == "opened")
    snapshot = rt.store.get(opening["payload"]["original_snapshot"])["files_hex"]
    for rel, digest in plan["source_manifest"].items():
        data = bytes.fromhex(snapshot[rel])
        assert sha(data) == digest, rel
        if not (args.verify_only or args.history_only):
            write_identical(root / rel, data)
    assert manifest(root, integration["candidateFiles"]) == integration["candidateFiles"]
    protected = {path: digest for path, digest in plan["protected_manifest"].items()
                 if path not in plan["source_manifest"]}
    assert manifest(root, protected) == protected
    if args.history_only:
        print(rt.store.head, len(events), "Frozen source and protected files verified.")
        return
    review = integration["review"]
    assert args.evidence
    capture(args.evidence, review)
    if args.verify_only:
        print(rt.store.head, len(events), review["shared"], review["browser"])
        return

    assert manifest(root, plan["source_manifest"]) == plan["source_manifest"]
    assert manifest(root, plan["protected_manifest"]) == plan["protected_manifest"]

    old_files = {p.relative_to(args.store) for group in ("events", "artifacts")
                 for p in (args.store / group).glob("*.json")}
    work = plan["work_id"]
    rt.open(plan)
    approval = integration["resumption"]
    rt.user(work, "continue", approval["answer"], plan["proposal"]["hash"], approval["reference"],
            release_unit="acute-trig-9-13", event_id="A2-SCREEN9-REGISTER-20261130")
    url = f"https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/{review['run']}"
    ci = rt.evidence(work, "ci", {"id": review["run"], "status": "completed", "conclusion": "success",
        "head_sha": plan["source_sha"], "html_url": url}, source_ref=url)
    proof_path = "a2-screen9-review/build-proof.json"
    proof = json.dumps(review, sort_keys=True).encode() + b"\n"
    write_identical(root / proof_path, proof)
    proof_ref = rt.evidence(work, "file", {"path": proof_path, "sha256": sha(proof)},
                            source_ref=f"{url}/artifacts/{review['artifact']}", verification_level="local_execution")

    stages = rereview(rt, plan, state, root, args.out)
    assert rt.state(legacy) == legacy_state and rt.state(previous) == state
    assert not rt.state(work)["external"]
    following = rt.next(work)
    assert following["status"] == "READY" and following["task"]["node"]["id"] == "C05_DESIGN@A2-A3"
    output = {"work": work, "candidate": plan["source_sha"], "priorHead": last["head"],
              "head": rt.store.head, "ci": ci, "proof": proof_ref, "stages": stages, "next": following}
    args.out.write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for group in ("events", "artifacts"):
        for file in (args.store / group).glob("*.json"):
            rel = file.relative_to(args.store)
            if rel not in old_files:
                write_identical(args.delta / rel, file.read_bytes())


if __name__ == "__main__":
    main()
