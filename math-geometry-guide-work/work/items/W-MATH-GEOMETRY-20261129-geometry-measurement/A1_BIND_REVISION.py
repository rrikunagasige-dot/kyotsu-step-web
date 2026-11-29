"""Revise the A1 plan, then bind the exact P-002 design and candidate patch."""

import argparse
from copy import deepcopy
from hashlib import sha256
import json
from pathlib import Path
import sys


WORK = "W-MATH-GEOMETRY-A1-20261130"
NODE = "C05_DESIGN@A1"
PREVIOUS_HEAD = "484fa0454896c812adcb4e6ef61870206558c175c25ed115920c1a8b90a1a10c"
PREVIOUS_PROPOSAL = "d4df229fd6c2c122be21c9cbab8d4699ecadf1d54c4ee47d27fabf9157800770"
PROPOSAL_SHA256 = "dd02c9c6982995ecc1cb6b82fabf83613285fb87613c2f62aeb15cf6f1330c9f"
PACKET_SHA256 = "b086c5519267c4c75784a40974d8236362a81f8261054f5b47c8d13f768607f3"
PATCH_HASH = "fa83223f59a844b1258280180596a3ad829fa463b43a02de4abc520100747f81"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", type=Path, required=True)
    parser.add_argument("--store", type=Path, required=True)
    parser.add_argument("--evidence-dir", required=True)
    parser.add_argument("--receipt-commit", required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    args.root = args.root.resolve()
    sys.path.insert(0, str(args.root / "workflow"))
    from capabilities import run_capability
    from runtime import Runtime
    from store import digest
    from team_transport import bind_target

    rt = Runtime(args.store, args.root)
    assert rt.store.head == PREVIOUS_HEAD
    state = rt.state(WORK)
    assert state["plan"]["proposal"]["hash"] == PREVIOUS_PROPOSAL
    assert not state["claims"] and NODE not in state["results"]
    old_input = rt.next(WORK)["task"]["input_hash"]
    prefix = args.evidence_dir
    proposal_path = f"{prefix}/P-002_A1_COPY.md"
    packet_path = f"{prefix}/A1_DESIGN_PACKET_P002.json"
    patch_path = f"{prefix}/A1_CANDIDATE_PATCH.json"
    proposal = (args.root / proposal_path).read_bytes()
    packet_bytes = (args.root / packet_path).read_bytes()
    patch = json.loads((args.root / patch_path).read_bytes())
    assert sha256(proposal).hexdigest() == PROPOSAL_SHA256
    assert sha256(packet_bytes).hexdigest() == PACKET_SHA256
    assert digest(patch) == PATCH_HASH
    packet = json.loads(packet_bytes)
    binding = packet["references"]
    assert binding["node"] == NODE and binding["proposalSha256"] == PROPOSAL_SHA256
    assert binding["sourceCommit"] == state["plan"]["source_sha"]
    assert binding["previousProposalSha256"] == PREVIOUS_PROPOSAL
    assert [row["path"] for row in patch["files"]] == state["plan"]["scope"]["paths"]
    for row in patch["files"]:
        path = row["path"]
        assert sha256((args.root / path).read_bytes()).hexdigest() == row["before_sha256"] == state["candidate_manifest"][path]
        assert sha256(row["after_text"].encode()).hexdigest() == row["after_sha256"]

    revised = deepcopy(state["plan"])
    revised["proposal"] = {
        "id": "P-002",
        "hash": PROPOSAL_SHA256,
        "contentDesignHash": binding["irHash"],
        "patch_hash": PATCH_HASH,
    }
    revised["approval_bundles"] = [{
        "id": "proposal", "block_ids": ["A1"], "proposal_hash": PROPOSAL_SHA256,
        "content_hash": binding["irHash"],
    }]
    rt.revise(WORK, revised)
    next_step = rt.next(WORK)
    assert next_step["status"] == "READY"
    task = next_step["task"]
    node = task["node"]
    assert node["id"] == NODE and task["input_hash"] != old_input
    assert rt.state(WORK)["results"] == state["results"]

    def evidence(path, wanted=None):
        actual = sha256((args.root / path).read_bytes()).hexdigest()
        assert wanted is None or actual == wanted
        return rt.evidence(WORK, "file", {"path": path, "sha256": actual},
            source_ref=f"https://github.com/rrikunagasige-dot/kyotsu-step-web/blob/{args.receipt_commit}/{path}",
            verification_level="local_execution")

    source_result = rt.store.get(state["results"]["C01_SOURCE@A1"]["artifact"])
    source_evidence, = source_result["evidence_refs"]
    native = [
        source_evidence, evidence(proposal_path, PROPOSAL_SHA256),
        evidence(packet_path, PACKET_SHA256), evidence(patch_path),
    ]
    source_path, = node["source_refs"]
    source = json.loads((args.root / source_path).read_bytes())
    ir = packet["ir"]
    inputs = {
        "teaching.plan": packet["teaching"],
        "step.plan": packet["teaching"],
        "blank.plan": {"nodes": ir["nodes"]},
        "prose.compose": ir,
        "text.verify": ir,
        "figure.verify": {"figures": packet["figures"]},
        "ir.verify": ir,
        "source.audit": {"coverage": source["coverage"], "sourceBlocks": source["blocks"], "candidate": ir},
        "novice.audit": {"ir": ir},
    }
    assert list(inputs) == node["capability_requests"]
    receipts = {}
    for name, payload in inputs.items():
        ref = run_capability(rt, WORK, node, name, payload)
        receipt = rt.store.get(ref)
        assert receipt["status"] == ("NEEDS_AI_REVIEW" if name == "source.audit" else "PASS")
        receipts[name] = ref
    assert rt.store.get(rt.store.get(receipts["ir.verify"])["output"])["irHash"] == binding["irHash"]
    targets = {
        "design": bind_target(rt, WORK, NODE, "design", [
            receipts["ir.verify"], receipts["source.audit"],
        ], native, {"ir": binding["irHash"], "packet": PACKET_SHA256}),
        "render": bind_target(rt, WORK, NODE, "render", [
            receipts["figure.verify"], receipts["novice.audit"],
        ], native, {"packet": PACKET_SHA256}),
    }
    final = rt.next(WORK)
    assert final["status"] == "READY" and final["task"]["input_hash"] == task["input_hash"]
    assert NODE not in rt.state(WORK)["results"] and not rt.state(WORK)["claims"]
    args.out.write_text(json.dumps({
        "work": WORK, "node": NODE, "inputHash": task["input_hash"], "sourceSHA": task["source_sha"],
        "head": rt.store.head, "proposalSha256": PROPOSAL_SHA256, "irHash": binding["irHash"],
        "patchHash": PATCH_HASH, "nativeEvidence": native, "capabilityReceipts": receipts,
        "targetManifestRefs": {facet: target["targetManifestRef"] for facet, target in targets.items()},
        "next": final,
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
