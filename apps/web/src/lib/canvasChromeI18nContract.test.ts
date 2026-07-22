import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const canvas = readFileSync(join(here, "../editor/CircuitCanvas.tsx"), "utf8");

describe("canvas chrome i18n", () => {
  it("status and palette chrome use t()", () => {
    expect(canvas).toMatch(/status\.simIdle/);
    expect(canvas).not.toMatch(/createSignal\("Sim idle"\)/);
    expect(canvas).not.toMatch(/parts · \{wireCount/);
    expect(canvas).toMatch(/canvas\.paletteTitle/);
    expect(canvas).toMatch(/canvas\.probesTitle/);
    expect(t("canvas.paletteTitle", "pt-BR")).toMatch(/Paleta/i);
    expect(t("status.simIdle", "pt-BR")).toMatch(/ociosa|Sim/i);
    expect(t("canvas.probesTitle", "pt-BR")).toMatch(/Sonda/i);
  });
});
