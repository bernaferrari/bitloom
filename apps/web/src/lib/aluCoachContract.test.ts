import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  aluEval,
  buildAluSnap,
  isAluCoachMission,
  nextAluOp,
} from "./aluCoach";
import { labCoachDockAllowed, preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("ALU bit-slice coach", () => {
  it("OP selects XOR/OR/AND/ADD", () => {
    expect(aluEval(1, 1, 0).y).toBe(0); // xor
    expect(aluEval(1, 0, 1).y).toBe(1); // or
    expect(aluEval(1, 0, 2).y).toBe(0); // and
    expect(aluEval(1, 1, 3)).toEqual({ y: 0, cout: 1 });
    expect(buildAluSnap(1, 1, 0).opName).toBe("XOR");
    expect(nextAluOp(3)).toBe(0);
  });

  it("missions + policy", () => {
    expect(isAluCoachMission("sf.alu-or")).toBe(true);
    expect(preferredLabCoachTab("sf.alu-bit")).toBe("alu");
    expect(labCoachDockAllowed("sf.alu-or", 0)).toBe(true);
    expect(labCoachDockAllowed("sf.gate1-boss", 0)).toBe(true);
  });

  it("dock mounts ALU face", () => {
    expect(dock).toMatch(/data-alu-coach/);
    expect(dock).toMatch(/data-alu-op/);
    expect(dock).toMatch(/data-alu-formula/);
    expect(dock).toMatch(/labCoachTab\(\) === "alu"/);
  });
});
