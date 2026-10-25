import { expect, it } from "vitest";
import { fullAdder } from "../grading/fixtures";
import { grade, inputRows, specFromBoard } from "./gradeCore";
it("uses a teacher reference to grade real student circuits and rejects missing input pins", () => {
  const reference = fullAdder(), prepared = specFromBoard(reference);
  expect(prepared.ok).toBe(true); if (!prepared.ok) return;
  expect(prepared.spec.tests).toHaveLength(8);
  expect(grade(reference, prepared.spec).score).toBe(8);
  expect(grade(fullAdder({ carryBug: true }), prepared.spec).score).toBeLessThan(8);
  const missing = structuredClone(reference); missing.circuits[missing.main]!.parts.find(p => p.id === "a")!.label = "Renamed";
  expect(grade(missing, prepared.spec)).toMatchObject({ score: 0, error: "pin_mismatch" });
});
it("32-bit assignment samples remain unsigned and reproducible", () => {
  const pins = [{ label: "A", bits: 32 }], rows = inputRows(pins);
  expect(rows).toEqual(inputRows(pins)); expect(rows.length).toBeGreaterThan(50);
  for (const row of rows) expect(row[0]).toBeGreaterThanOrEqual(0);
  expect(rows.some(row => row[0]! > 0x7fffffff)).toBe(true);
});
it("protects locked part settings while allowing students to move them", () => {
  const reference = fullAdder(), prepared = specFromBoard(reference); if (!prepared.ok) throw new Error("fixture");
  const moved = structuredClone(reference); moved.circuits[moved.main]!.parts[0]!.x += 8;
  expect(grade(moved, prepared.spec, { starter: reference, locked: ["a"] }).score).toBe(8);
  moved.circuits[moved.main]!.parts[0]!.props = { bits: 2 };
  expect(grade(moved, prepared.spec, { starter: reference, locked: ["a"] })).toMatchObject({ score: 0, lockedBroken: ["A"] });
});
