import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildEdgeSnap, edgeY } from "./edgeCoach";
import { aluEval, buildAluSnap } from "./aluCoach";
import { notTipForMission } from "./notTip";
import { preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("edge + ALU coach UI", () => {
  it("rise is A and not Q; held high is not a pulse", () => {
    expect(edgeY(1, 0)).toBe(1);
    expect(edgeY(1, 1)).toBe(0);
    expect(buildEdgeSnap({ a: 1, q: 1 }).blurb.toLowerCase()).toMatch(/stayed high|not a new edge|q already/);
  });

  it("OP lanes share A/B", () => {
    expect(aluEval(1, 0, 0).y).toBe(1); // xor
    expect(aluEval(1, 0, 2).y).toBe(0); // and
    expect(buildAluSnap(1, 1, 3).cout).toBe(1);
  });

  it("dock + tips", () => {
    expect(preferredLabCoachTab("sf.edge-rise")).toBe("edge");
    expect(preferredLabCoachTab("sf.alu-bit")).toBe("alu");
    expect(notTipForMission("sf.edge-rise")!.goal).toMatch(/pulse|0→1|rise/i);
    expect(notTipForMission("sf.alu-bit")!.truth).toMatch(/OP|A|B|lane|algebra/i);
    expect(dock).toMatch(/data-edge-formula/);
    expect(dock).toMatch(/data-edge-blurb/);
    expect(dock).toMatch(/data-edge-rise-demo/);
    expect(dock).toMatch(/data-edge-clock/);
    expect(dock).toMatch(/data-alu-lanes/);
    expect(dock).toMatch(/data-alu-formula/);
    expect(dock).toMatch(/data-alu-blurb/);
    expect(dock).toMatch(/data-alu-op-name/);
  });
});
