import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { seedForMissionId } from "./missionSeed";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");
const lib = readFileSync(join(here, "missionSeed.ts"), "utf8");

describe("mission seed resolve", () => {
  it("maps common lab ids and is used by studio + home", () => {
    expect(seedForMissionId("sf.blink")).toBe("inverter");
    expect(seedForMissionId("sf.and")).toBe("and");
    expect(seedForMissionId("sf.alu-or")).toBe("alu-or");
    expect(seedForMissionId("sf.full-add")).toBe("full-add");
    expect(seedForMissionId("sf.mux21")).toBe("mux21");
    expect(seedForMissionId("sf.half-add", "half-add")).toBe("half-add");
    expect(seedForMissionId("sf.nope")).toBeUndefined();
    expect(lib).toMatch(/export function seedForMissionId/);
    expect(app).toMatch(/seedForMissionId\(m\.id, m\.seed\)/);
    expect(app).toMatch(/seedForMissionId\(active\.id, active\.seed\)/);
    expect(home).toMatch(/from "\.\.\/lib\/missionSeed"/);
    expect(home).toMatch(/seedForMissionId\(x\.id\) \?\? "blank"/);
    expect(home).not.toMatch(/function seedForMissionId/);
  });
});
