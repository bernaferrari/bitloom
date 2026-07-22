import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkHierarchyWall, emptyFoundryFloor, wallBudgetMeter } from "./foundryFloor";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("factory loop honesty", () => {
  it("hierarchy wall clears when modules meet requireModules", () => {
    const blocked = checkHierarchyWall("sf.alu-w4", { gates: 20, modules: 0 }, emptyFoundryFloor());
    expect(blocked.ok).toBe(false);
    const ok = checkHierarchyWall(
      "sf.alu-w4",
      { gates: 4, modules: 1, delay: 1, area: 4 },
      emptyFoundryFloor(),
    );
    expect(ok.ok).toBe(true);
  });

  it("wall meter stamp coach appears without modules and vanishes with modules", () => {
    const empty = wallBudgetMeter("sf.alu-w4", { gates: 20, modules: 0 }, emptyFoundryFloor());
    expect(empty?.stamp).toBeTruthy();
    const filled = wallBudgetMeter(
      "sf.alu-w4",
      { gates: 4, modules: 2, delay: 1, area: 4 },
      emptyFoundryFloor(),
    );
    expect(filled?.stamp).toBeFalsy();
  });

  it("app wires fold→inventory→arm→stamp→clock tree for real", () => {
    expect(app).toMatch(/async function foldModule/);
    expect(app).toMatch(/data-foundry-inventory/);
    expect(app).toMatch(/function armFoundryModule/);
    expect(app).toMatch(/function stampWidthModules/);
    expect(app).toMatch(/placeComponent\([\s\S]*C-SUBCIRCUIT/);
    expect(app).toMatch(/function distributeClockTree/);
    expect(app).toMatch(/function stepClockEdge/);
    expect(app).toMatch(/data-timing-blurb/);
    expect(app).toMatch(/void foldModule\(\)/);
  });
});
