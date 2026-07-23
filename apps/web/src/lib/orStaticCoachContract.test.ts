import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { isBitsCoachMission } from "./bitsCoach";
import { labCoachDockAllowed, preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("or-static + stuck reseed", () => {
  it("or-static opens bits coach early", () => {
    expect(isBitsCoachMission("sf.or-static")).toBe(true);
    expect(preferredLabCoachTab("sf.or-static")).toBe("bits");
    expect(labCoachDockAllowed("sf.or-static", 0)).toBe(true);
  });

  it("stuck reseed force-seeds board", () => {
    expect(app).toMatch(/data-stuck-reseed/);
    expect(app).toMatch(/function restoreActiveMissionSeed\(/);
    expect(app).toMatch(/seedMissionBoard\(m,\s*\{\s*force:\s*true\s*\}\)/);
    // near stuck reseed — uses shared restore helper (still force-seeds)
    const i = app.indexOf("data-stuck-reseed");
    expect(app.slice(i, i + 600)).toMatch(/restoreActiveMissionSeed/);
  });
});
