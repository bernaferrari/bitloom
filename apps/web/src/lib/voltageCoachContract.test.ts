import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildVoltageSnap,
  isVoltageCoachMission,
  stepVoltage,
} from "./voltageCoach";

const here = dirname(fileURLToPath(import.meta.url));

describe("voltage abstraction coach", () => {
  it("classifies CMOS probes", () => {
    const mid = buildVoltageSnap({ family: "cmos5", v: 2.0 });
    expect(mid.cls).toBe("invalid");
    const hi = buildVoltageSnap({ family: "cmos5", v: 4.8 });
    expect(hi.cls).toBe("valid1");
    const lo = buildVoltageSnap({ family: "cmos5", v: 0.4 });
    expect(lo.cls).toBe("valid0");
  });

  it("compose TTL into CMOS fails", () => {
    const s = buildVoltageSnap({ family: "ttl", v: 2.4, receiverFamily: "cmos5" });
    expect(s.composeOk).toBe(false);
    expect(s.composeReasons.length).toBeGreaterThan(0);
  });

  it("mission + step", () => {
    expect(isVoltageCoachMission("sf.voltage")).toBe(true);
    expect(stepVoltage(4.8, 0.5)).toBe(0);
  });

});
