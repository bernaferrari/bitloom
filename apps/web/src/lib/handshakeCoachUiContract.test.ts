import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildHsSnap, phaseOf, stepHandshake } from "./handshakeCoach";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("handshake coach UI pedagogy", () => {
  it("models fire vs stall", () => {
    expect(phaseOf(true, true)).toBe("transfer");
    expect(phaseOf(true, false)).toBe("stall");
    expect(buildHsSnap({ valid: true, ready: true, transfers: 0, stallBeats: 0 }).fire).toBe(true);
    const r = stepHandshake({ valid: true, ready: false, transfers: 0, stallBeats: 0 });
    expect(r.phase).toBe("stall");
    expect(r.stallBeats).toBe(1);
  });

  it("dock shows VALID/READY, FIRE, beat, stalls", () => {
    expect(dock).toMatch(/data-hs-coach/);
    expect(dock).toMatch(/data-hs-fire/);
    expect(dock).toMatch(/data-hs-toggle-ready/);
    expect(dock).toMatch(/data-hs-toggle-valid/);
    expect(dock).toMatch(/data-hs-beat-step/);
    expect(dock).toMatch(/data-hs-stalls/);
    expect(dock).toMatch(/data-hs-rule/);
    expect(dock).toMatch(/coach\.transferIff|VALID AND READY|VALID e READY/);
  });
});
