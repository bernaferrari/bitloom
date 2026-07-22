import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("blank+mission seed restore", () => {
  it("does not treat blank+missionId as free play and restores mission seed", () => {
    expect(app).toMatch(/blank seed \+ explicit missionId is a named lab open/);
    expect(app).toMatch(/\(sid === "blank" \|\| sid === "or"\) && !mid/);
    expect(app).toMatch(/const missionSeed =/);
    expect(app).toMatch(/seedToApply/);
    expect(home).toMatch(/seedForMissionId/);
    expect(home).toMatch(/seedForMissionId\(x\.id\) \?\? "blank"/);
    expect(home).not.toMatch(/openLab\(\s*x\.title \|\| x\.id,\s*"blank",\s*x\.id/);
  });
});
