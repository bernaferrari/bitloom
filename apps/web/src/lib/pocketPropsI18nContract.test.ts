import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("pocket + props empty i18n", () => {
  it("pocket SoC title uses t()", () => {
    expect(app).toMatch(/status\.pocketModulesTitle/);
    expect(app).toMatch(/data-pocket-title/);
    expect(app).not.toMatch(/>\s*Pocket modules \(SoC\)\s*</);
    expect(t("status.pocketModulesTitle", "pt-BR")).toMatch(/Módulos|bolso|SoC/i);
  });

  it("props empty HDL honesty uses t()", () => {
    expect(app).toMatch(/status\.propsEmptyHdl/);
    expect(app).toMatch(/data-props-empty-hdl/);
    expect(app).not.toMatch(/Honest HDL: not hierarchical look-inside/);
    expect(t("status.propsEmptyHdl", "pt-BR")).toMatch(/stub|HDL|honesto|Compartilhar/i);
  });
});
