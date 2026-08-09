import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("layers floor name i18n", () => {
  it("creates and displays localized Floor N + default floor names", () => {

    expect(t("layers.floorName", "en")).toMatch(/Floor \{n\}/);
    expect(t("layers.floorName", "pt-BR")).toMatch(/Andar \{n\}/);
    expect(t("layers.logic", "pt-BR")).toMatch(/Lógica|Logica/i);
    expect(t("layers.power", "pt-BR")).toMatch(/Potência|Potencia/i);
  });
});
