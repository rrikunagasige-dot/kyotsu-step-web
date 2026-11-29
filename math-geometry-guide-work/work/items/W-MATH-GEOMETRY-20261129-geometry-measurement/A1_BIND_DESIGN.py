"""Run the existing design validators and bind review targets without claiming C05."""

import argparse
from hashlib import sha256
import json
from pathlib import Path
import sys


WORK = "W-MATH-GEOMETRY-A1-20261130"
NODE = "C05_DESIGN@A1"
HEAD = "0bd5908e290d4f39d9feb918e41fede1950e70da1c88f9b4dee3d885c8dcc113"
PACKET_SHA256 = "b438b3e997835fac0a2ba6f7147d935f03fdfc560f99d48d96958025ecc16d21"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", type=Path, required=True)
    parser.add_argument("--store", type=Path, required=True)
    parser.add_argument("--packet-path", required=True)
    parser.add_argument("--receipt-commit", required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    args.root = args.root.resolve()
    sys.path.insert(0, str(args.root / "workflow"))
    from capabilities import run_capability
    from runtime import Runtime
    from team_transport import bind_target

    rt = Runtime(args.store, args.root)
    assert rt.store.head == HEAD
    state = rt.state(WORK)
    next_step = rt.next(WORK)
    assert next_step["status"] == "READY" and not state["claims"]
    task = next_step["task"]
    node = task["node"]
    assert node["id"] == NODE
    packet_bytes = (args.root / args.packet_path).read_bytes()
    assert sha256(packet_bytes).hexdigest() == PACKET_SHA256
    packet = json.loads(packet_bytes)
    binding = packet["references"]
    assert binding["node"] == NODE and binding["nodeInputHash"] == task["input_hash"]
    assert binding["sourceCommit"] == task["source_sha"]
    assert binding["proposalSha256"] == state["plan"]["proposal"]["hash"]

    evidence = rt.evidence(WORK, "file", {
        "path": args.packet_path, "sha256": PACKET_SHA256,
    }, source_ref=f"https://github.com/rrikunagasige-dot/kyotsu-step-web/blob/{args.receipt_commit}/{args.packet_path}",
        verification_level="local_execution")
    source_result = rt.store.get(state["results"]["C01_SOURCE@A1"]["artifact"])
    source_evidence, = source_result["evidence_refs"]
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
    outputs = {}
    for capability, payload in inputs.items():
        ref = run_capability(rt, WORK, node, capability, payload)
        receipt = rt.store.get(ref)
        expected = "NEEDS_AI_REVIEW" if capability == "source.audit" else "PASS"
        assert receipt["status"] == expected, (capability, receipt)
        receipts[capability] = ref
        outputs[capability] = rt.store.get(receipt["output"])
    assert outputs["ir.verify"]["irHash"] == binding["irHash"]
    assert len(outputs["novice.audit"]["snapshots"]) == 8
    native = [source_evidence, evidence]
    targets = {
        "design": bind_target(rt, WORK, NODE, "design", [
            receipts["ir.verify"], receipts["source.audit"],
        ], native, {"ir": binding["irHash"], "packet": PACKET_SHA256}),
        "render": bind_target(rt, WORK, NODE, "render", [
            receipts["figure.verify"], receipts["novice.audit"],
        ], native, {"packet": PACKET_SHA256}),
    }
    final_task = rt.next(WORK)
    assert final_task["status"] == "READY" and final_task["task"]["input_hash"] == task["input_hash"]
    assert NODE not in rt.state(WORK)["results"] and not rt.state(WORK)["claims"]
    args.out.write_text(json.dumps({
        "work": WORK, "node": NODE, "inputHash": task["input_hash"], "sourceSHA": task["source_sha"],
        "head": rt.store.head, "nativeEvidence": native, "capabilityReceipts": receipts,
        "targetManifestRefs": {facet: target["targetManifestRef"] for facet, target in targets.items()},
        "next": final_task,
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
