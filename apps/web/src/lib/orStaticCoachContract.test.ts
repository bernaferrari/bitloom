import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { isBitsCoachMission } from "./bitsCoach";
import { labCoachDockAllowed, preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));

describe("or-static + stuck reseed", () => {
  it("or-static opens bits coach early", () => {
    expect(isBitsCoachMission("sf.or-static")).toBe(true);
    expect(preferredLabCoachTab("sf.or-static")).toBe("bits");
    expect(labCoachDockAllowed("sf.or-static", 0)).toBe(true);
  });

});
