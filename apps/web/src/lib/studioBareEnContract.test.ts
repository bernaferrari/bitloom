import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("studio bare-EN coach/layer chrome", () => {
  it("gates-armed toast and layer floor titles use i18n", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");
    const app = readFileSync(join(root, "src/editor/CircuitStudioApp.tsx"), "utf8");
    const i18n = readFileSync(join(root, "src/lib/i18n.ts"), "utf8");
    expect(app).not.toMatch(/is armed \(sky ring/);
    expect(app).not.toContain('"Show floor"');
    expect(app).not.toContain('"Hide floor"');
    expect(app).toContain('t("toast.gateArmed"');
    expect(app).toContain('t("layers.showFloor"');
    expect(app).toContain('t("layers.hideFloor"');
    for (const k of ["toast.gateArmed", "toast.gateFallback", "layers.showFloor", "layers.hideFloor"]) {
      expect(i18n.split(`"${k}"`).length).toBeGreaterThanOrEqual(3);
    }
    expect(i18n).toContain("armado");
    expect(i18n).toContain("Mostrar andar");
  });

  it("CMOS depth and predict-gate mission messages go through coachToastCopy", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");
    const app = readFileSync(join(root, "src/editor/CircuitStudioApp.tsx"), "utf8");
    const coach = readFileSync(join(root, "src/lib/coachToastCopy.ts"), "utf8");
    // bare EN mission-check strings must not appear outside coachToastCopy(...)
    expect(app).not.toMatch(/message:\s*"Double-click the NOT gate/);
    expect(app).not.toMatch(/message:\s*"Prediction required before testing/);
    expect(app).toContain(
      'coachToastCopy("Double-click the NOT gate → open CMOS depth (pMOS up, nMOS down)"',
    );
    expect(app).toContain(
      'coachToastCopy("Prediction required before testing — MIT-style commit then verify"',
    );
    expect(coach).toContain(
      '"Double-click the NOT gate → open CMOS depth (pMOS up, nMOS down)"',
    );
    expect(coach).toContain(
      '"Prediction required before testing — MIT-style commit then verify"',
    );
  });
});
