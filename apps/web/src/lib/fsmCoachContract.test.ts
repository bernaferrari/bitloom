import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildFsmSnap,
  initialFsmState,
  isFsmCoachMission,
  machineForMission,
  stepFsm,
} from "./fsmCoach";

const here = dirname(fileURLToPath(import.meta.url));
const appOnly = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");
const app = appOnly + "\n" + dock;

describe("FSM state coach", () => {
  it("door unlocks on 101", () => {
    let s = initialFsmState("door");
    s = stepFsm("door", s, "1").stateId;
    s = stepFsm("door", s, "0").stateId;
    const open = stepFsm("door", s, "1");
    expect(open.stateId).toBe("U");
    expect(open.y).toBe("1");
  });

  it("toggle flips only when T=1", () => {
    let s = initialFsmState("toggle");
    expect(stepFsm("toggle", s, "0").stateId).toBe("Q0");
    const r = stepFsm("toggle", s, "1");
    expect(r.stateId).toBe("Q1");
    expect(r.y).toBe("1");
  });

  it("seq10 Mealy asserts Y on 10", () => {
    let s = initialFsmState("seq10");
    s = stepFsm("seq10", s, "1").stateId;
    const hit = stepFsm("seq10", s, "0");
    expect(hit.y).toBe("1");
  });

  it("mission mapping", () => {
    expect(isFsmCoachMission("sf.fsm-door")).toBe(true);
    expect(machineForMission("sf.traffic")).toBe("traffic");
    expect(machineForMission("sf.and")).toBeNull();
    const snap = buildFsmSnap({
      machine: "door",
      stateId: "S0",
      input: "1",
      lastY: "0",
      trace: [],
    });
    expect(snap.nodes.length).toBe(4);
    expect(snap.whyState).toMatch(/state/i);
  });

  it("studio mounts FSM coach", () => {
    expect(app).toMatch(/data-fsm-coach/);
    expect(app).toMatch(/stepFsm/);
    expect(app).toMatch(/data-fsm-step/);
    expect(app).toMatch(/data-fsm-nodes/);
  });
});
