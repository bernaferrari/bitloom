import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildFsmSnap,
  initialFsmState,
  machineForMission,
  stepFsm,
} from "./fsmCoach";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("FSM Mealy seq-10 coach surface", () => {
  it("pulses Y on 1→0 after remembering 1", () => {
    expect(machineForMission("sf.seq-10")).toBe("seq10");
    let s = initialFsmState("seq10");
    let r = stepFsm("seq10", s, "1");
    expect(r.y).toBe("0");
    s = r.stateId;
    r = stepFsm("seq10", s, "0");
    expect(r.y).toBe("1");
    const snap = buildFsmSnap({
      machine: "seq10",
      stateId: r.stateId,
      input: "0",
      lastY: r.y,
      trace: ["S1/A=0→S0 Y=1"],
    });
    expect(snap.lastY).toBe("1");
    expect(snap.blurb.toLowerCase() + snap.whyState.toLowerCase()).toMatch(/mealy|history|prev/);
  });

  it("dock shows Y, Mealy chip, trace, reset", () => {
    expect(dock).toMatch(/data-fsm-y/);
    expect(dock).toMatch(/data-fsm-mealy/);
    expect(dock).toMatch(/data-fsm-trace/);
    expect(dock).toMatch(/data-fsm-why/);
    expect(dock).toMatch(/data-fsm-reset/);
    expect(dock).toMatch(/Y=\$\{r\.y\}/);
  });
});
