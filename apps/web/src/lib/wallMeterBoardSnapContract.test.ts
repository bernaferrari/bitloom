import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("wall meter board snap honesty", () => {
  it("feeds wallBudgetMeter from boardCostSnap not fake zeros", () => {
    expect(app).toMatch(/wallBudgetMeter\(/);
    expect(app).toMatch(/boardCostSnap\(\)/);
    const m = app.match(/wallBudgetMeter\([\s\S]{0,320}?\)/);
    expect(m, "call site").toBeTruthy();
    const call = m![0];
    expect(call).not.toMatch(/modules:\s*0/);
    expect(call).toMatch(/modules:\s*cost\.modules/);
    expect(call).toMatch(/gates:\s*cost\.gates/);
    expect(call).toMatch(/delay:\s*cost\.delay/);
  });

  it("live hierarchy foreshadow uses boardCostSnap modules/delay", () => {
    expect(app).toMatch(/void foreshadowHierarchyWall\(mid, board, floor\)/);
    const i = app.indexOf("void foreshadowHierarchyWall");
    expect(i).toBeGreaterThan(0);
    const window = app.slice(Math.max(0, i - 320), i + 40);
    expect(window).toMatch(/boardCostSnap\(\)/);
    expect(window).toMatch(/modules:\s*cost\.modules/);
    expect(window).not.toMatch(/modules:\s*0/);
    expect(window).toMatch(/delay:\s*cost\.delay/);
  });

  it("wall meter and foreshadow read reactive foundryFloor signal", () => {
    const i = app.indexOf("const wallMeterSnap = createMemo");
    const body = app.slice(i, i + 500);
    expect(body).toMatch(/foundryFloor\(\)/);
    expect(body).not.toMatch(/const floor = loadFoundryFloor\(\)/);
    const j = app.indexOf("void foreshadowHierarchyWall");
    const win = app.slice(Math.max(0, j - 200), j + 40);
    expect(win).toMatch(/foundryFloor\(\)/);
  });
});
