import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildVoltageSnap } from "./voltageCoach";
import { buildPipeSnapshot } from "./pipeCoach";
import { preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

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
    // forwarding may reduce but load-use often still stalls 1
    expect(fwd.hazard).toMatch(/load|raw|control|none/);
  });

  it("dock surfaces probes, margins, pipe fix", () => {
    expect(preferredLabCoachTab("sf.voltage")).toBe("volt");
    expect(preferredLabCoachTab("sf.pipe-hazard")).toBe("pipe");
    expect(dock).toMatch(/data-volt-probes/);
    expect(dock).toMatch(/data-volt-nml/);
    expect(dock).toMatch(/data-volt-nmh/);
    expect(dock).toMatch(/data-volt-compose/);
    expect(dock).toMatch(/data-volt-blurb/);
    expect(dock).toMatch(/data-pipe-fix/);
    expect(dock).toMatch(/data-pipe-cpi-blurb/);
    expect(dock).toMatch(/data-pipe-stage-row/);
    expect(dock).toMatch(/data-pipe-stalls/);
  });
});
