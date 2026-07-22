import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildHsSnap,
  isHandshakeCoachMission,
  phaseOf,
  stepHandshake,
} from "./handshakeCoach";

const here = dirname(fileURLToPath(import.meta.url));
const appOnly = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");
const app = appOnly + "\n" + dock;

describe("ready/valid handshake coach", () => {
  it("phases", () => {
    expect(phaseOf(false, false)).toBe("idle");
    expect(phaseOf(true, false)).toBe("stall");
    expect(phaseOf(true, true)).toBe("transfer");
  });

  it("beat counts transfers and stalls", () => {
    const t = stepHandshake({
      valid: true,
      ready: true,
      transfers: 0,
      stallBeats: 0,
    });
    expect(t.transfers).toBe(1);
    const s = stepHandshake({
      valid: true,
      ready: false,
      transfers: 1,
      stallBeats: 0,
    });
    expect(s.stallBeats).toBe(1);
    expect(s.transfers).toBe(1);
  });

  it("snap blurb + mission", () => {
    const snap = buildHsSnap({
      valid: true,
      ready: false,
      transfers: 0,
      stallBeats: 2,
    });
    expect(snap.phase).toBe("stall");
    expect(snap.blurb).toMatch(/backpressure|STALL/i);
    expect(isHandshakeCoachMission("sf.handshake")).toBe(true);
  });

  it("studio mounts HS coach", () => {
    expect(app).toMatch(/data-hs-coach/);
    expect(app).toMatch(/labCoachTab\(\) === "hs"/);
    expect(app).toMatch(/data-hs-beat/);
    expect(app).toMatch(/data-hs-toggle-valid/);
  });
});
