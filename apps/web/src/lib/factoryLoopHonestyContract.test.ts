import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkHierarchyWall, emptyFoundryFloor, wallBudgetMeter } from "./foundryFloor";

const here = dirname(fileURLToPath(import.meta.url));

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

});
