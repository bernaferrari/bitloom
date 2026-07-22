import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("folded module status i18n", () => {
  it("Make Chip seal status uses sealed-chip chrome", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");
    const app = readFileSync(join(root, "src/editor/CircuitStudioApp.tsx"), "utf8");
    const i18n = readFileSync(join(root, "src/lib/i18n.ts"), "utf8");
    expect(app).not.toContain("Folded ·");
    expect(app).toMatch(/status\.makeChipSealedPorts|status\.foldedPorts/);
    expect(app).toMatch(/status\.makeChipSealed|status\.foldedOpen/);
    expect(t("status.makeChipSealed", "en")).toMatch(/Make Chip|sealed/i);
    expect(t("status.makeChipSealedPorts", "pt-BR")).toMatch(/Make Chip|selou|portas/i);
    expect(t("status.foldedPorts", "pt-BR")).toMatch(/Make Chip|selou|portas/i);
    expect(i18n.split('"status.makeChipSealed"').length).toBeGreaterThanOrEqual(3);
  });
});
