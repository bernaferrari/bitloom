import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildRvSnap,
  cycleFunct,
  evalAlu,
  isRvCoachMission,
  nextPc,
  opFromFunct,
} from "./rvCoach";

const here = dirname(fileURLToPath(import.meta.url));
const appOnly = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");
const app = appOnly + "\n" + dock;

describe("RV toy decode coach", () => {
  it("funct selects ALU op", () => {
    expect(opFromFunct(0)).toBe("ADD");
    expect(opFromFunct(2)).toBe("XOR");
    expect(evalAlu("ADD", 1, 2)).toBe(3);
    expect(evalAlu("XOR", 5, 3)).toBe(6);
  });

  it("next PC mux", () => {
    expect(nextPc(0, 40, false)).toBe(4);
    expect(nextPc(0, 40, true)).toBe(40);
  });

  it("snap + mission gate", () => {
    const s = buildRvSnap({
      funct: 0,
      a: 1,
      b: 2,
      pc: 8,
      target: 32,
      branch: false,
    });
    expect(s.y).toBe(3);
    expect(s.nextPc).toBe(12);
    expect(isRvCoachMission("sf.rv-decode")).toBe(true);
    expect(cycleFunct(3)).toBe(0);
  });

  it("studio mounts RV coach", () => {
    expect(app).toMatch(/data-rv-coach/);
    expect(app).toMatch(/labCoachTab\(\) === "rv"/);
    expect(app).toMatch(/data-rv-funct/);
    expect(app).toMatch(/data-rv-branch-toggle/);
  });
});
