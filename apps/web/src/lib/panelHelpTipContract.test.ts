import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("history research layers module tips", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

  it("panel helps teach versions, research, layers, hierarchy", () => {
    expect(app).toMatch(/data-history-help/);
    expect(app).toMatch(/data-history-tip/);
    expect(app).toMatch(/settings\.historyTip/);
    expect(app).toMatch(/data-research-help/);
    expect(app).toMatch(/data-research-tip/);
    expect(app).toMatch(/research\.tip/);
    expect(app).toMatch(/data-research-tip/);
    expect(app).toMatch(/research\.tip/);
    expect(app).toMatch(/data-layer-help/);
    expect(app).toMatch(/data-layers-tip/);
    expect(app).toMatch(/layers\.tip/);
    expect(app).toMatch(/data-module-breadcrumb/);
    expect(app).toMatch(/data-module-tip/);
    expect(app).toMatch(/module\.tip/);
  });
});
