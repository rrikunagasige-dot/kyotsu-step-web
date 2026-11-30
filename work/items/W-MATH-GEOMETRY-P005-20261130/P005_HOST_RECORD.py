"""Record exact-source authorization and proof from the existing public application."""
import copy
import P005_REGISTER_BUILD as native
from P005_REGISTER_BUILD import *
from P005_REGISTER_CANDIDATE_RECHECK import CANDIDATE
from store import digest

SITE = "https://rrikunagasige-dot.github.io/kyotsu-step-web/"
ROUTE = "/learning/textbook/math-geometry-acute-trig-14-21"
G2_HEAD = "12fa5bca2d68a4623b2e8118bfff93308b1929a2fe807965927da8d5b8929b6d"
HOST_NODE = "G3_HOST@" + UNIT
APPROVAL_SOURCE = "request_user_input_async/call_edd78a8b6c89495dafaa54653d0e3a04/question/0"
STORAGE_KEY = "kyotsu-step-gate3-math-20261023"

def copy_delta(rt, before, before_artifacts, out):
    after = rt.store.events()
    assert after[:len(before)] == before
    (out / "events").mkdir(parents=True)
    (out / "artifacts").mkdir()
    for event in after[len(before):]:
        name = f"{event['seq']:08d}-{event['id']}.json"
        shutil.copyfile(rt.store.root / "events" / name, out / "events" / name)
    for artifact in set((rt.store.root / "artifacts").glob("*.json")) - before_artifacts:
        shutil.copyfile(artifact, out / "artifacts" / artifact.name)
    return len(after)


def restore(args):
    for name in ("screen20", "guide", "concept", "pattern", "targets", "revised", "design", "approval"):
        setattr(args, name, args.inputs / name)
    rt = ledger(args)
    for name in ("old-build", "old-review", "recheck", "audit"):
        restore_artifacts(args.inputs / name, args.store)
    assert rt.store.head == G2_HEAD
    s = rt.state(WORK)
    assert s["results"]["C09_SEMANTIC@A4-A5"]["verdict"] == "PASS"
    assert s["results"]["G2_AUDIT@" + UNIT]["verdict"] == "PASS"
    assert s["candidate_sha"] == s["release_versions"][UNIT] == CANDIDATE
    assert rt.next(WORK)["task"]["node"]["id"] == HOST_NODE
    return rt


def check_manifest(manifest, sha, publisher=None):
    assert manifest["sourceSHA"] == manifest["source_sha"] == sha
    assert manifest["storageKey"] == STORAGE_KEY
    if publisher:
        assert manifest["workflowSHA"] == publisher


def bind_route(rt):
    state = rt.state(WORK)
    plan = copy.deepcopy(state["plan"])
    current = next(row for row in plan["release_units"] if row["id"] == UNIT)
    assert current.get("review_route") in (None, ROUTE)
    if current.get("review_route") == ROUTE:
        return
    current["review_route"] = ROUTE
    plan["proposal"] = {**plan["proposal"],
        "hash": digest({"approvedContent": PROPOSAL_HASH, "candidate": CANDIDATE, "unit": UNIT, "route": ROUTE}),
        "approvedContentProposal": PROPOSAL_HASH,
    }
    rt.revise(WORK, plan)
    updated = rt.state(WORK)
    assert updated["results"] == state["results"]
    assert rt.approval(updated)
    assert rt.next(WORK)["task"]["node"]["id"] == HOST_NODE


def authorize(rt, args, manifest, operation, request):
    check_manifest(manifest, BASE)
    bind_route(rt)
    answer = os.environ["P005_DEPLOY_APPROVAL"]
    approval = rt.user(WORK, "authorize_deploy", answer, request, APPROVAL_SOURCE,
                       release_unit=UNIT, event_id="P005-AUTHORIZE-DEPLOY-6A50A4A")
    rt.external_intent(WORK, "DEPLOY", request, operation, release_unit=UNIT)
    manifest["sourceSHA"] = manifest["source_sha"] = CANDIDATE
    manifest["workflowSHA"] = args.publisher
    manifest["geometryA4A5"] = {"unit": UNIT, "route": ROUTE, "proposalSha256": PROPOSAL_HASH,
                              "auditHead": G2_HEAD, "operation": operation}
    args.build_manifest.write_text(json.dumps(manifest, ensure_ascii=False, indent=2)+"\n")
    return {"phase": "authorize", "approvalEvent": approval, "head": rt.store.head}


def confirm_host(rt, args, manifest, operation, request):
    check_manifest(manifest, CANDIDATE, args.publisher)
    assert manifest["geometryA4A5"]["operation"] == operation
    evidence_dir = args.browser
    checks = json.loads((evidence_dir / "p005-browser-operation-results.json").read_text())
    assert [row["width"] for row in checks] == [320, 1440]
    for row in checks:
        assert len(row["questions"]) == 24 and len(row["freeInputPaths"]) == 7
        assert row["completion"] and row["unitReset"] and row["earlierGeometryHistory"]
        assert row["browserGrading"] and row["graderRequests"] == 0 and row["fallbackAssets"] >= 7
    s = rt.state(WORK)
    assert s["external"][operation]["request_hash"] == request
    app = rt.evidence(WORK, "app", {
        "source_sha": CANDIDATE, "manifest_sha": CANDIDATE, "release_unit": UNIT,
        "url": SITE + "#" + ROUTE, "reachable": True, "auth_wall": False,
        "mobile": True, "desktop": True, "progress_isolated": True,
        "manifestSha256": hashlib.sha256(args.manifest.read_bytes()).hexdigest(),
        "operationReportSha256": hashlib.sha256((evidence_dir / "p005-browser-operation-results.json").read_bytes()).hexdigest(),
        "checks": checks,
    }, source_ref=f"https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/{args.run}",
       verification_level="local_execution", eid="P005-VERIFIED-HOST-6A50A4A")
    rt.external_outcome(WORK, operation, "SUCCESS", app)
    stage = run_stage(rt, WORK, {"release.verify": {"appEvidence": app}})
    assert stage["node"] == HOST_NODE
    rt.production_result(WORK, HOST_NODE, stage["claimToken"], {
        "verdict": "PASS", "sourceSHA": CANDIDATE, "evidence_refs": [app],
        "capability_receipts": stage["receipts"],
        "release": {"verified": True, "sourceSHA": CANDIDATE, "url": SITE + "#" + ROUTE},
    })
    status = rt.next(WORK)
    assert status["status"] == "WAITING" and status["task"]["node"]["id"] == "G3_FINAL@" + UNIT
    return {"phase": "verify", "head": rt.store.head, "appEvidence": app, "nextNode": status["task"]["node"]["id"],
            "url": SITE + "#" + ROUTE}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--phase", choices=("authorize", "verify"), required=True)
    for name in ("store", "inputs", "manifest", "out"):
        parser.add_argument("--" + name, type=Path, required=True)
    for name in ("build-manifest", "browser", "authorization"):
        parser.add_argument("--" + name, type=Path)
    parser.add_argument("--run", required=True)
    parser.add_argument("--publisher", required=True)
    args = parser.parse_args()
    rt = restore(args)
    manifest = json.loads(args.manifest.read_text())
    operation = f"p005-geometry-pages-{args.run}"
    request = digest({"candidate": CANDIDATE, "base": BASE, "url": SITE + "#" + ROUTE, "audit": G2_HEAD,
                      "publisher": args.publisher})
    if args.phase == "verify":
        restore_artifacts(args.authorization, args.store)
        assert rt.store.head == json.loads((args.authorization / "p005-publication.json").read_text())["head"]
        rt = Runtime(args.store, ROOT)
    before, prior_artifacts = rt.store.events(), set((args.store / "artifacts").glob("*.json"))
    if args.phase == "authorize":
        summary = authorize(rt, args, manifest, operation, request)
    else:
        summary = confirm_host(rt, args, manifest, operation, request)
    summary.update(candidate=CANDIDATE, publicBase=BASE, operation=operation, auditHead=G2_HEAD,
                   eventCount=copy_delta(rt, before, prior_artifacts, args.out))
    (args.out / "p005-publication.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2)+"\n")
    print(json.dumps(summary, ensure_ascii=False))

if __name__ == "__main__":
    main()
