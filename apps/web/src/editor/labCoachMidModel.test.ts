import { describe, expect, it } from "vitest";
import {
  delayFlipA,
  graySingleBitLabel,
  handshakeAfterToggle,
  nextNibble,
  nextVoltFamily,
  toggleRvS,
  voltFamilyStatus,
  voltageProbeStatus,
} from "./labCoachMidModel";

describe("labCoachMidModel", () => {
  it("advances nibble and RV S bit", () => {
    expect(nextNibble(15)).toBe(0);
    expect(nextNibble(3)).toBe(4);
    expect(toggleRvS(0)).toBe(1);
    expect(toggleRvS(1)).toBe(0);
  });

  it("applies handshake toggles and beats", () => {
    const base = { valid: false, ready: true, transfers: 2, stallBeats: 1 };
    const fired = handshakeAfterToggle("valid", base, "en");
    expect(fired.valid).toBe(true);
    expect(fired.ready).toBe(true);
    expect(fired.transfers).toBe(3);
    expect(fired.note).toMatch(/transfer/i);
    const stalled = handshakeAfterToggle("ready", { ...base, valid: true, ready: true }, "en");
    expect(stalled.ready).toBe(false);
    expect(stalled.stallBeats).toBe(2);
    const beat = handshakeAfterToggle("beat", base, "en");
    expect(beat.valid).toBe(false);
    expect(beat.note).toMatch(/idle/i);
  });

  it("flips delay A and toggles voltage family", () => {
    expect(delayFlipA(1)).toEqual({ a: 0, t: 0, status: "A flipped - watch tcd then tpd" });
    expect(nextVoltFamily("cmos5")).toBe("ttl");
    expect(nextVoltFamily("ttl")).toBe("cmos5");
    expect(voltFamilyStatus("ttl")).toBe("TTL-like thresholds");
    expect(voltFamilyStatus("cmos5")).toBe("CMOS 5V thresholds");
    expect(voltageProbeStatus(2.5, "mid", (s) => s)).toContain("2.5");
    expect(graySingleBitLabel(true)).toBe("1-bit OK");
    expect(graySingleBitLabel(false)).toBe("multi-bit!");
  });
});
