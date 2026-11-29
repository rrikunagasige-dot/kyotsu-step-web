"""Freeze the approved P-004 design and bind the two independent review targets."""
import argparse
from copy import deepcopy
from hashlib import sha256
import json
from pathlib import Path
import sys

WORK = "W-MATH-GEOMETRY-A2-A3-20261130"
NODE = "C05_DESIGN@A2-A3"
HEAD = "7bae806eba1ef3126fc0bdee1d2f73e91cce8b3a1feb196de9852bfc85d77698"


def main():
    cli = argparse.ArgumentParser()
    for name in ("root", "store", "out"):
        cli.add_argument("--" + name, type=Path, required=True)
    cli.add_argument("--record-dir", required=True)
    cli.add_argument("--records-ref", required=True)
    args = cli.parse_args()
    root = args.root.resolve()
    sys.path[:0] = [str(root / "workflow"), str(root)]
    from capabilities import run_capability
    from runtime import Runtime
    from team_transport import bind_target

    rt = Runtime(args.store, root)
    assert rt.store.head == HEAD
    state = rt.state(WORK)
    prior = deepcopy(state["results"])
    plan = deepcopy(state["plan"])
    assert rt.next(WORK)["task"]["node"]["id"] == NODE
    paths = [f"{args.record_dir}/{file}" for file in
             ("P-004_A2_A3_COPY.md", "P003_DISPLAY_SPEC.md", "P004_REVIEW_PACKET.json")]
    copy, display, packet_path = paths
    hashes = {path: sha256((root / path).read_bytes()).hexdigest() for path in paths}
    packet = json.loads((root / packet_path).read_bytes())
    source_ref, = plan["blocks"][0]["sources"]
    index = json.loads((root / source_ref).read_bytes())
    refs = packet["references"]
    assert refs["sourceCommit"] == plan["source_sha"]
    assert refs["proposalSha256"] == hashes[copy] and refs["displaySha256"] == hashes[display]
    ir = packet["ir"]
    assert set(n["id"] for n in ir["nodes"]) == set(n["id"] for n in index["nodes"])
    assert len(ir["nodes"]) == 13 and len(packet["tables"]) == 7
    plan["proposal"] = {"id": "P-004", "hash": hashes[copy], "contentDesignHash": refs["irHash"],
                        "displaySpecSHA256": hashes[display], "reviewPacketSHA256": hashes[packet_path]}
    plan["approval_bundles"][0].update(proposal_hash=hashes[copy], content_hash=refs["irHash"])
    rt.revise(WORK, plan)
    rt.user(WORK, "continue", "表示の補足と2か所の文言修正を承認する", hashes[copy],
            "request_user_input_async/call_fa3a204cc6114ca983c1fffbec61d2bf/question/0",
            release_unit="acute-trig-9-13", event_id="P004-DESIGN-COPY-NOTES-20261130")
    task = rt.next(WORK)["task"]
    assert task["node"]["id"] == NODE
    native = []
    for path, checksum in hashes.items():
        native.append(rt.evidence(WORK, "file", {"path": path, "sha256": checksum},
                      source_ref=f"https://github.com/rrikunagasige-dot/kyotsu-step-web/blob/{args.records_ref}/{path}",
                      verification_level="local_execution"))
    inputs = {
        "teaching.plan": packet["teaching"], "step.plan": packet["teaching"],
        "blank.plan": {"nodes": ir["nodes"]}, "prose.compose": ir, "text.verify": ir,
        "figure.verify": {"figures": packet["figures"]}, "ir.verify": ir,
        "source.audit": {"coverage": index["coverage"], "sourceBlocks": index["blocks"], "candidate": ir},
        "novice.audit": {"ir": ir},
    }
    assert list(inputs) == task["node"]["capability_requests"]
    receipts = {}
    for capability, payload in inputs.items():
        ref = run_capability(rt, WORK, task["node"], capability, payload)
        evidence = rt.store.get(ref)
        assert evidence["status"] == ("NEEDS_AI_REVIEW" if capability == "source.audit" else "PASS"), capability
        receipts[capability] = ref
    verified = rt.store.get(rt.store.get(receipts["ir.verify"])["output"])
    assert verified["irHash"] == refs["irHash"]
    targets = {
        "design": bind_target(rt, WORK, NODE, "design", [receipts["ir.verify"], receipts["source.audit"]],
                              native, {"ir": refs["irHash"], "copy": hashes[copy], "packet": hashes[packet_path]}),
        "render": bind_target(rt, WORK, NODE, "render", [receipts["figure.verify"], receipts["novice.audit"]],
                              native, {"display": hashes[display], "packet": hashes[packet_path]}),
    }
    assert rt.state(WORK)["results"] == prior
    assert not rt.state(WORK)["claims"]
    args.out.write_text(json.dumps({
        "work": WORK, "node": NODE, "inputHash": task["input_hash"], "sourceSHA": plan["source_sha"],
        "head": rt.store.head, "hashes": hashes, "nativeEvidence": native, "receipts": receipts,
        "targetManifestRefs": {facet: result["targetManifestRef"] for facet, result in targets.items()},
        "next": rt.next(WORK),
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
