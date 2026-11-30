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
    runtime = Runtime(args.store, root)
    assert runtime.store.head == integration["historicalHead"]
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
    args.out.write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for group in ("events", "artifacts"):
        for path in (args.store / group).glob("*.json"):
            relative = path.relative_to(args.store)
            if relative not in prior_files:
                write_identical(args.delta / relative, path.read_bytes())


if __name__ == "__main__":
    main()
