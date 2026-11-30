"""Verify P-005 review files and prepare the source coverage operation input."""

import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess

PACKET_HASH = "4bf017d4c6a18bcb763fcbea9efba203f8235167330c29847e4f31cc64f0a7a8"


def prepare(packet_path, materials):
    packet_bytes = packet_path.read_bytes()
    assert hashlib.sha256(packet_bytes).hexdigest() == PACKET_HASH
    packet = json.loads(packet_bytes)
    files = {}
    for item in packet["materials"]:
        name = item["name"]
        candidates = [folder / alias for folder in materials
                      for alias in (name, name.replace(".local.json", ".json"))]
        path = next(candidate for candidate in candidates if candidate.is_file())
        files[item["role"]] = path.read_bytes()
        assert hashlib.sha256(files[item["role"]]).hexdigest() == item["sha256"], name

    proposal = files["learner-proposal"].decode("utf-8")
    ids = re.findall(r"\*\*((?:1[4-9]|2[01])[A-E])(?:[ .　：:]|\*\*)", proposal)
    assert ids == packet["questionIds"], ids
    groups = []
    coverage = []
    nodes = []
    for group in packet["coverage"]:
        screens = group["screens"]
        source_id = f"guide-screens-{screens[0]}-{screens[-1]}"
        question_ids = [question for question in ids if int(question[:2]) in screens]
        groups.append({"id": source_id, "kind": "reference-group",
                       "guidePages": group["guide"], "textbookPages": group["textbook"],
                       "basis": group["topic"]})
        coverage.append({"sourceId": source_id, "nodeIds": question_ids,
                         "disposition": "taught", "reason": group["topic"]})
        nodes.extend({"id": question, "screen": int(question[:2]), "sourceRefs": [source_id]}
                     for question in question_ids)
    assert [node["id"] for node in nodes] == ids
    return {"blocks": groups, "coverage": coverage, "nodes": nodes}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--packet", type=Path, required=True)
    parser.add_argument("--materials", nargs="+", type=Path, required=True)
    parser.add_argument("--engine", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    coverage = prepare(args.packet, args.materials)
    result = subprocess.run(["node", str(args.engine.resolve()), "coverage"],
                            input=json.dumps(coverage), text=True, encoding="utf-8",
                            capture_output=True, check=True)
    output = json.loads(result.stdout)
    assert output["status"] == "PASS", output
    args.out.write_text(json.dumps({"coverageInput": coverage, "result": output},
                                   ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"PASS: {len(coverage['blocks'])} guide groups and {len(coverage['nodes'])} questions")


if __name__ == "__main__":
    main()
