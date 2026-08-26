import { describe, expect, it } from "vitest";
import { buildCpiSnap, isCpiCoachMission, nextCpiScenario } from "./cpiCoach";

describe("CPI bubble coach", () => {
  it("ideal CPI is 1", () => {
    expect(buildCpiSnap("ideal").cpi).toBe(1);
  });

  it("stalls raise CPI", () => {
    const s = buildCpiSnap("load_use");
    expect(s.cpi).toBeGreaterThan(1);
    expect(s.formula).toMatch(/CPI/);
    expect(nextCpiScenario("mixed")).toBe("ideal");
    expect(isCpiCoachMission("sf.cpi-reflect")).toBe(true);
  });
});
