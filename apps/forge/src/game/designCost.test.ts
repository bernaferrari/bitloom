// @vitest-environment jsdom
import { afterEach, expect, it } from "vitest";
import { memoryBits, referenceCost } from "./designCost";
import { levelById } from "./levels";
import { buildLevelProject } from "./runner";
import {
  designLimit,
  readDesigns,
  takeDesign,
  versionProject,
  writeDesigns,
} from "../state/versions";
import type { Part } from "../model/types";

afterEach(() => localStorage.clear());
it("counts each nested ROM and RAM instance, keeps unused chips out and restores exact designs", () => {
  const p = buildLevelProject(levelById("decode")!);
  const main = p.circuits[p.main]!;
  const chip: Part = { kind: "chip", id: "u1", props: { circuit: "memory" }, rot: 0, x: 0, y: 0 };
  p.circuits.memory = {
    name: "Memory",
    id: "memory",
    parts: [
      { ...chip, id: "table", kind: "rom", props: { bits: 16, addr: 4 } },
      { ...chip, id: "buffer", kind: "ram", props: { bits: 8, addr: 2 } },
    ],
    wires: [],
    notes: [],
  };
  p.circuits.spare = { ...p.circuits.memory, id: "spare" };
  expect(memoryBits(p)).toBe(0);
  main.parts.push(chip, { ...chip, id: "u2" });
  expect(memoryBits(p)).toBe(2 * (16 * 16 + 8 * 4));
  const d = takeDesign(p, "Prototype");
  expect(d.circuits.spare).toBeUndefined();
  expect(writeDesigns("decode", [d])).toBe(true);
  expect(writeDesigns("decode", Array(designLimit + 1).fill(d))).toBe(false);
  p.circuits.memory.parts = [];
  expect(memoryBits(p)).toBe(0);
  const rows = readDesigns(p);
  expect(rows).toHaveLength(1);
  expect(memoryBits(versionProject(p, rows[0]!))).toBe(576);
  expect(readDesigns(buildLevelProject(levelById("and")!))).toEqual([]);
});
it("presents a reference that actually agrees with the level's scoring unit", () => {
  for (const id of ["not", "and", "decode", "carry4"]) {
    const level = levelById(id)!;
    expect(referenceCost(level)?.score).toBe(level.par);
  }
});
