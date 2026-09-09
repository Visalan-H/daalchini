/**
 * Floor mapping. Upstream names the machines "Vm 1" through "Vm 4", which says
 * nothing about where they are, so the floors below are the only source of
 * truth and they came from walking the building.
 */
import { connect, machines } from "./db.ts";
import type { MachineDoc } from "./types.ts";

const FLOORS: MachineDoc[] = [
  { _id: 6940, floor: "4F", label: "Fourth floor", order: 4 },
  { _id: 6943, floor: "2F", label: "Second floor", order: 2 },
  { _id: 6942, floor: "1F", label: "First floor", order: 1 },
  { _id: 6941, floor: "GF", label: "Ground floor", order: 0 },
];

await connect();

for (const machine of FLOORS) {
  await machines().updateOne({ _id: machine._id }, { $set: machine }, { upsert: true });
  console.log(`seeded ${machine._id} -> ${machine.floor}`);
}

console.log(`\n${FLOORS.length} machines in the directory`);
process.exit(0);
