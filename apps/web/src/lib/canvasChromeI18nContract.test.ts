import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("canvas chrome i18n", () => {
  it("status and palette chrome use t()", () => {

    expect(t("canvas.paletteTitle", "pt-BR")).toMatch(/Paleta/i);
    expect(t("status.simIdle", "pt-BR")).toMatch(/ociosa|Sim/i);
    expect(t("canvas.probesTitle", "pt-BR")).toMatch(/Sonda/i);
  });
});
