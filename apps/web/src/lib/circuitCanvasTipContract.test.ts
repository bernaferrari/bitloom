import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { labCoachDockAllowed } from "./labCoachPolicy";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const canvas = readFileSync(join(here, "../editor/CircuitCanvas.tsx"), "utf8");

describe("circuit canvas tips", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

  it("teaches tools, palette, empty board via i18n", () => {
    expect(canvas).toMatch(/data-canvas-tool-tip/);
    expect(canvas).toMatch(/canvas\.tipPlace/);
    expect(canvas).toMatch(/canvas\.tipWire/);
    expect(canvas).toMatch(/data-canvas-palette-tip/);
    expect(canvas).toMatch(/canvas\.tipPalette/);
    expect(canvas).toMatch(/data-canvas-empty-tip/);
    expect(canvas).toMatch(/canvas\.tipEmpty/);
    expect(canvas).toMatch(/data-canvas-status/);
    expect(t("canvas.tipEmpty", "en")).toMatch(/Predict before Test|Empty board/i);
    expect(t("canvas.tipEmpty", "pt-BR")).toMatch(/Preveja|Placa vazia/i);
  });
});
