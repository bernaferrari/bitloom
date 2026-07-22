import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("selection/factory status i18n", () => {
  it("parts/wires and factory status use t() keys", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");
    const app = readFileSync(join(root, "src/editor/CircuitStudioApp.tsx"), "utf8");
    const i18n = readFileSync(join(root, "src/lib/i18n.ts"), "utf8");
    expect(app).not.toMatch(/part\(s\), \$\{/);
    expect(app).not.toContain("Crystallized · ${");
    expect(app).not.toContain("Factory · ${");
    expect(app).toContain('t("status.partsWires"');
    expect(app).toContain('t("status.partsWiresPlus"');
    expect(app).toContain('t("status.crystallizedNamed"');
    expect(app).toContain('t("status.factoryCpi"');
    expect(app).toContain('t("status.factoryIsa"');
    for (const k of [
      "status.partsWires",
      "status.partsWiresPlus",
      "status.crystallizedNamed",
      "status.factoryCpi",
      "status.factoryIsa",
    ]) {
      expect(i18n.split(`"${k}"`).length).toBeGreaterThanOrEqual(3);
    }
    expect(i18n).toContain("parte(s)");
    expect(i18n).toContain("Fábrica ·");
  });
});
