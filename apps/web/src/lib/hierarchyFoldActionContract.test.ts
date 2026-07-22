import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("hierarchy fold action", () => {
  it("hierarchy fold CTA calls foldModule when selection exists", () => {
    expect(app).toMatch(/data-hierarchy-fold/);
    const i = app.indexOf("data-hierarchy-fold");
    const window = app.slice(i, i + 500);
    expect(window).toMatch(/foldModule\(/);
    expect(window).toMatch(/selectedIds\(\)/);
    // empty selection still coaches
    expect(window).toMatch(/status\.hierarchyFoldHint/);
  });

  it("default sealed chip name is localized Make Chip chrome", () => {
    expect(app).toMatch(/status\.moduleName/);
    expect(t("status.moduleName", "en")).toMatch(/Chip/i);
    expect(t("status.moduleName", "pt-BR")).toMatch(/Chip/i);
    expect(t("menu.foldModule", "en")).toBe("Make Chip");
  });
});
