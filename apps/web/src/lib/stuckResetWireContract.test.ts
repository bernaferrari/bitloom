import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("stuck panel softlock reset", () => {
  it("stuck help offers certification reset that calls resetLocalProgress", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");
    const app = readFileSync(join(root, "src/editor/CircuitStudioApp.tsx"), "utf8");
    const i18n = readFileSync(join(root, "src/lib/i18n.ts"), "utf8");
    const start = app.indexOf('data-stuck-help');
    expect(start).toBeGreaterThanOrEqual(0);
    // panel is large — take until the following stage toast show
    const endMarker = app.indexOf("stageToast()", start);
    const stuck = app.slice(start, endMarker > start ? endMarker : start + 8000);
    expect(stuck).toContain("data-stuck-reset-progress");
    expect(stuck).toContain('resetLocalProgress("progress")');
    expect(stuck).toContain('t("stuck.resetProgress"');
    expect(stuck).toContain("if (!ok) return");
    expect(i18n.split('"stuck.resetProgress"').length).toBeGreaterThanOrEqual(3);
    expect(i18n).toContain("Recomeçar certificação");
  });
});
