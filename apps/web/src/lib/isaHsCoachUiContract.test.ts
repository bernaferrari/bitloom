import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildMicroSnap } from "./microCoach";
import { buildHsSnap, phaseOf } from "./handshakeCoach";
import { notTipForMission } from "./notTip";
import { preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("ISA micro + handshake coach UI", () => {
  it("mem-src ADD is multi-µop", () => {
    const s = buildMicroSnap("load_rm");
    expect(s.microOps.length).toBeGreaterThan(1);
    expect(s.decodeCost).toMatch(/mid|high/);
  });

  it("transfer only when both high", () => {
    expect(phaseOf(true, true)).toBe("transfer");
    expect(phaseOf(true, false)).toBe("stall");
    expect(buildHsSnap({ valid: true, ready: false, transfers: 0, stallBeats: 0 }).fire).toBe(false);
    expect(buildHsSnap({ valid: true, ready: true, transfers: 0, stallBeats: 0 }).fire).toBe(true);
  });

  it("dock + tips for static certs", () => {
    expect(preferredLabCoachTab("sf.x86-micro")).toBe("isa");
    expect(preferredLabCoachTab("sf.handshake")).toBe("hs");
    expect(notTipForMission("sf.x86-micro")!.goal).toMatch(/surface|execute|µop|uop|CISC/i);
    expect(notTipForMission("sf.handshake")!.truth).toMatch(/VALID|READY|hold/i);
    expect(notTipForMission("sf.rv-explain")!.place).toMatch(/Fetch|ALU|decode/i);
    expect(dock).toMatch(/data-isa-uop-count/);
    expect(dock).toMatch(/data-isa-blurb/);
    expect(dock).toMatch(/data-isa-takeaway/);
    expect(dock).toMatch(/data-isa-cost/);
    expect(dock).toMatch(/data-hs-valid/);
    expect(dock).toMatch(/data-hs-ready/);
    expect(dock).toMatch(/data-hs-fire/);
    expect(dock).toMatch(/data-hs-rule/);
  });
});
