import { describe, expect, it } from "vitest";
import { buildVoltageSnap } from "./voltageCoach";
import { buildPipeSnapshot } from "./pipeCoach";
import { preferredLabCoachTab } from "./labCoachPolicy";

describe("abstraction + pipe coach UI", () => {
  it("voltage classifies invalid mid-level", () => {
    const s = buildVoltageSnap({ family: "cmos5", v: 2.0 });
    expect(s.cls).toBe("invalid");
    expect(s.nml).toBeGreaterThan(0);
    expect(s.probes.length).toBeGreaterThan(2);
  });

  it("load-use stalls without magic", () => {
    const noFwd = buildPipeSnapshot("load_use", false);
    expect(noFwd.stalls).toBeGreaterThan(0);
    expect(noFwd.cpi).toBeGreaterThan(1);
    const fwd = buildPipeSnapshot("load_use", true);
    expect(fwd.hazard).toMatch(/load|raw|control|none/);
  });

  it("dock surfaces probes, margins, pipe fix", () => {
    expect(preferredLabCoachTab("sf.voltage")).toBe("volt");
    expect(preferredLabCoachTab("sf.pipe-hazard")).toBe("pipe");
  });
});
