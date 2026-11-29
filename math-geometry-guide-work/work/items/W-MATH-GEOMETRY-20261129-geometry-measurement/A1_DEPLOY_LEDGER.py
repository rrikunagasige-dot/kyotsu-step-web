"""Authorize one exact A1 deployment and record the verified hosted outcome."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import sys

WORK = "W-MATH-GEOMETRY-A1-RELEASE-20261130"
UNIT = "acute-trig-a1"
SOURCE = "1cda013f26c20bb5645e2d1fb8cf223f5bcf7c68"
BASE = "9e6d6798ac40624373db0a87e53e7d8938fb317a"
ROUTE = "#/learning/textbook/math-geometry-acute-trig-a1"
SITE = "https://rrikunagasige-dot.github.io/kyotsu-step-web/"
STORAGE = "kyotsu-step-gate3-math-20261023"
DIST_HASH = "973966fbd1c5535ae3865e9be05ffa95f260f6d12a81976a23edcf59153478db"
OPERATION = "A1-DEPLOY-MAIN-1cda013f-20261130"
APPROVAL = "mainへの配信設定1ファイルの追加を承認する"
APPROVAL_REF = "request_user_input_async/call_9397d2ffec6d496b993d895facf3db0c/question/0"


def read(path):
    return json.loads(path.read_bytes())


def save(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def main():
    cli = argparse.ArgumentParser()
    cli.add_argument("command", choices=("authorize", "verify"))
    for name in ("root", "store", "proof", "manifest", "out"):
        cli.add_argument("--" + name, type=Path, required=True)
    cli.add_argument("--publisher", required=True)
    cli.add_argument("--run", type=int, required=True)
    cli.add_argument("--hosted", type=Path)
    cli.add_argument("--previous-authorization", type=Path)
    args = cli.parse_args()
    root = args.root.resolve()
    sys.path[:0] = [str(root / "workflow"), str(root)]
    from capabilities import run_stage
    from runtime import Runtime
    from store import digest

    proof = read(args.proof)
    manifest = read(args.manifest)
    rt = Runtime(args.store, root)
    state = rt.state(WORK)
    assert proof["work"] == WORK and proof["sourceSHA"] == state["candidate_sha"] == SOURCE
    assert proof["reviewRoute"] == ROUTE and len(args.publisher) == 40
    assert state["results"]["G2_AUDIT@" + UNIT]["verdict"] == "PASS"
    expected = state["plan"]["releaseIntegration"]["capture"]["distManifestSHA256"]
    assert expected == DIST_HASH and state["plan"]["releaseIntegration"]["servedBase"] == BASE
    run_url = f"https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/{args.run}"

    if args.command == "authorize":
        assert manifest["sourceSHA"] == manifest["source_sha"] == BASE
        assert manifest["storageKey"] == STORAGE
        if args.previous_authorization:
            previous = read(args.previous_authorization)
            old_operation = "A1-DEPLOY-1cda013f-20261130"
            assert previous["operation"] == old_operation and previous["run"] == 46287381464
            assert previous["candidate"] == SOURCE and previous["base"] == BASE
            assert rt.store.head == previous["head"] and set(state["external"]) == {old_operation}
            assert not state["external"][old_operation].get("outcome")
            blocked = rt.evidence(WORK, "check", {
                "status": "PASS", "source_sha": SOURCE,
                "checks": {"run": 46287381464, "job": 141423398152, "liveSourceStill": BASE,
                           "publisherBranch": "work/math-geometry-a1-20261130",
                           "observedOutcome": "REJECTED_BEFORE_EXECUTION_BY_PAGES_PROTECTION"},
            }, source_ref="https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/46287381464",
               verification_level="tool_result_transcribed")
            rt.external_outcome(WORK, old_operation, "NOT_EXECUTED", blocked)
        else:
            assert rt.store.head == proof["head"] and not state["external"]
        assert rt.next(WORK)["task"]["node"]["id"] == "G3_HOST@" + UNIT

        request = digest({"candidate": SOURCE, "baseline": BASE, "route": ROUTE,
                          "publisher": args.publisher, "releaseUnit": UNIT, "dist": DIST_HASH})
        user = rt.user(WORK, "authorize_deploy", APPROVAL, request, APPROVAL_REF, release_unit=UNIT,
                       event_id="A1-EXACT-MAIN-LIVE-APPROVAL-20261130")
        rt.external_intent(WORK, "DEPLOY", request, OPERATION, release_unit=UNIT)
        release = {**manifest, "sourceSHA": SOURCE, "source_sha": SOURCE, "workflowSHA": args.publisher,
                   "a1": {"work": WORK, "releaseUnit": UNIT, "route": ROUTE, "sourceSHA": SOURCE,
                          "previousSourceSHA": BASE, "distManifestSHA256": DIST_HASH, "run": args.run}}
        save(root / "dist" / "release.json", release)
        save(args.out, {"work": WORK, "head": rt.store.head, "authorization": user,
                        "operation": OPERATION, "candidate": SOURCE, "base": BASE, "requestHash": request,
                        "run": args.run, "publisher": args.publisher, "route": ROUTE})
        return

    authorized = state["external"][OPERATION]
    assert authorized["operation"] == "DEPLOY" and authorized["release_unit"] == UNIT
    assert not authorized.get("outcome")
    assert manifest["sourceSHA"] == manifest["source_sha"] == SOURCE and manifest["storageKey"] == STORAGE
    assert manifest["a1"] == {
        "work": WORK, "releaseUnit": UNIT, "route": ROUTE, "sourceSHA": SOURCE,
        "previousSourceSHA": BASE, "distManifestSHA256": DIST_HASH, "run": args.run,
    }
    assert manifest["workflowSHA"] == args.publisher
    hosted = read(args.hosted)
    assert hosted["url"] == SITE + ROUTE and hosted["authWall"] is False
    assert hosted["directWidths"] == [320, 1440] and hosted["widths"] == [320, 390, 430, 1440]
    assert hosted["lessonTests"] == 5 and hosted["existingEntryTests"] == 1 and hosted["progressIsolated"]
    ref = rt.evidence(WORK, "app", {
        "release_unit": UNIT, "source_sha": SOURCE, "manifest_sha": SOURCE,
        "url": hosted["url"], "reachable": True, "auth_wall": False,
        "mobile": {"method": "Chromium viewport and touch emulation", "widths": [320, 390, 430]},
        "desktop": {"method": "Chromium browser", "width": 1440},
        "progress_isolated": True, "hostedRun": args.run, "hostedManifestHash": sha256(args.manifest.read_bytes()).hexdigest(),
    }, source_ref=run_url, verification_level="tool_result_transcribed")
    rt.external_outcome(WORK, OPERATION, "SUCCESS", ref)
    stage = run_stage(rt, WORK, {"release.verify": {"appEvidence": ref}})
    assert stage["node"] == "G3_HOST@" + UNIT
    rt.production_result(WORK, stage["node"], stage["claimToken"], {
        "verdict": "PASS", "sourceSHA": SOURCE, "evidence_refs": [ref], "capability_receipts": stage["receipts"],
    })
    after = rt.next(WORK)
    assert after["status"] == "WAITING" and after["task"]["node"]["id"] == "G3_FINAL@" + UNIT
    save(args.out, {"work": WORK, "head": rt.store.head, "sourceSHA": SOURCE, "url": hosted["url"],
                    "appEvidence": ref, "releaseUnit": UNIT, "hostedRun": args.run, "next": after})


if __name__ == "__main__":
    main()
