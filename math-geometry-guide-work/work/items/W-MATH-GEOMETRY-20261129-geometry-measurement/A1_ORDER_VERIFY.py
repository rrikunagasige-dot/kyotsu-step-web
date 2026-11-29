"""Read-only checks around the existing workflow CLI's user operation."""
import argparse
import json
import runpy
from pathlib import Path

WORK = "W-MATH-GEOMETRY-20261129"
OPEN_HEAD = "59d4dc67f2ed4d616970d9826fcd2957a7027b500e0fae9173155a76bb3d4bcf"
P001_HASH = "d4df229fd6c2c122be21c9cbab8d4699ecadf1d54c4ee47d27fabf9157800770"

args = argparse.ArgumentParser()
args.add_argument("phase", choices=("before", "after"))
args.add_argument("root", type=Path)
args.add_argument("store", type=Path)
args.add_argument("input", type=Path)
options = args.parse_args()

Runtime = runpy.run_path(str(options.root / "workflow/cli.py"), run_name="geometry_order_verify")["Runtime"]
runtime = Runtime(options.store, options.root)
entry = json.loads(options.input.read_bytes())
events = runtime.store.events()
assert events[0]["hash"] == OPEN_HEAD and events[0]["kind"] == "opened"
state = runtime.state(WORK)
assert state["plan"]["proposal"]["hash"] == P001_HASH
assert state["plan"]["release_units"] == [{"id": "acute-trig-a1", "block_ids": ["A1"]}]
assert entry["intent"] == "priority_override" and entry["release_unit"] == "acute-trig-a1"
assert entry["verification_level"] == "conversation_transcribed"
assert all(entry.get(key) for key in ("quote", "reply_to", "source_ref", "event_id"))

next_action = runtime.next(WORK)
if options.phase == "before":
    assert len(events) == 1
    assert (next_action.get("status"), next_action.get("reason")) == ("BLOCKED", "CORRECTION_FIRST")
else:
    assert len(events) == 2 and events[1]["kind"] == "user"
    recorded = state["users"][entry["event_id"]]
    assert recorded["scope"] == state["plan"]["scope"]
    assert recorded["proposal_hash"] == P001_HASH
    assert all(recorded[key] == entry[key] for key in
               ("intent", "quote", "reply_to", "source_ref", "release_unit", "verification_level"))
    assert next_action["status"] == "READY"
    assert next_action["task"]["node"]["id"] == "S00_RECOVER"
    assert not state["results"]

print(json.dumps({"phase": options.phase, "head": runtime.store.head,
                  "event_count": len(events), "next": next_action["status"]}))
