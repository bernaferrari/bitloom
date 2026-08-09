import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("pocket + props empty i18n", () => {
  it("pocket SoC title uses t()", () => {

    expect(t("status.pocketModulesTitle", "pt-BR")).toMatch(/Chip|bolso|SoC/i);
  });

  it("props empty HDL honesty uses t()", () => {

    expect(t("status.propsEmptyHdl", "pt-BR")).toMatch(/stub|HDL|honesto|Compartilhar/i);
  });
});
