import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildFsmSnap, initialFsmState, machineForMission, stepFsm } from "./fsmCoach";
import { preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("FSM coach UI graph", () => {
  it("door steps and exposes nodes", () => {
    const m = machineForMission("sf.fsm-door")!;
    const s0 = initialFsmState(m);
    const snap = buildFsmSnap({ machine: m, stateId: s0, input: "1", lastY: "0", trace: [] });
    expect(snap.nodes.length).toBeGreaterThan(1);
    const r = stepFsm(m, s0, "1");
    expect(r.stateId).not.toBe("");
  });

  it("dock shows graph chips, why, trace, mealy", () => {
    expect(preferredLabCoachTab("sf.fsm-door")).toBe("fsm");
    expect(dock).toMatch(/data-fsm-graph/);
    expect(dock).toMatch(/data-fsm-node/);
    expect(dock).toMatch(/data-fsm-why/);
    expect(dock).toMatch(/data-fsm-blurb/);
    expect(dock).toMatch(/data-fsm-trace/);
    expect(dock).toMatch(/data-fsm-mealy/);
    expect(dock).toMatch(/data-fsm-step/);
  });
});
