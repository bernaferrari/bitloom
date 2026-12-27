import { expect, it } from "vitest";
import { programPipeline } from "../game/isaBridge";
import { buildPipelineCpu } from "../game/pipelineCpu";
import { buildRV, configureRV } from "../game/rvHardware";
import { programRV, rvSource } from "../game/rvProgram";
import {
  duoDrafts,
  pipelineDrafts,
  pixelDrafts,
  readMachineDrafts,
  restoreMachineDrafts,
} from "./machineDrafts";

it("keeps unassembled source when moving the ROM and isolates copies and new programs", () => {
  const p = buildRV();
  const original = rvSource(p);
  pipelineDrafts.set(p, "addi x1,");
  const fetch = p.circuits.ifetch!;
  const parts = fetch.parts.map((q) => (q.id === "program" ? { ...q, y: q.y + 1 } : q));
  const moved = { ...p, circuits: { ...p.circuits, ifetch: { ...fetch, parts } } };
  const adjusted = configureRV(moved, { lines: 4 });
  expect(pipelineDrafts.get(adjusted)).toBe("addi x1,");
  expect(rvSource(adjusted)).toBe(original);
  const copy = { ...adjusted, id: "another-project" };
  expect(pipelineDrafts.get(copy)).toBeUndefined();
  pipelineDrafts.set(copy, "addi x3,");
  expect(pipelineDrafts.get(programRV(adjusted, "halt"))).toBeUndefined();
  expect(pipelineDrafts.get(p)).toBe("addi x1,");
});

it("keeps even an intentionally cleared pipeline draft across wire edits", () => {
  const p = buildPipelineCpu();
  pipelineDrafts.set(p, "");
  const main = p.circuits[p.main]!;
  const rewired = { ...p, circuits: { ...p.circuits, [p.main]: { ...main, wires: [] } } };
  expect(pipelineDrafts.get(rewired)).toBe("");
  expect(pipelineDrafts.get(programPipeline(rewired, "beq $0, $0, -1"))).toBeUndefined();
});

it("round-trips both processor sources, both graphics sources and empty drafts across a reload", () => {
  const initial = buildRV();
  pipelineDrafts.set(initial, "");
  duoDrafts.set(initial, { A: "loop:", B: "addi x1," });
  pixelDrafts.set(initial, { gpu: "", cpu: "beq $" });
  const exported = JSON.stringify({ project: initial, sources: readMachineDrafts(initial) });
  const { project, sources } = JSON.parse(exported);
  expect(readMachineDrafts(project)).toBeUndefined();
  restoreMachineDrafts(project, sources);
  expect(readMachineDrafts(project)).toEqual(readMachineDrafts(initial));
  expect(pixelDrafts.get(project)?.gpu).toBe("");
  expect(duoDrafts.get(project)?.B).toBe("addi x1,");
});
