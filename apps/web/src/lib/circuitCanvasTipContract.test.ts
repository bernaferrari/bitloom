import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { labCoachDockAllowed } from "./labCoachPolicy";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("circuit canvas tips", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

  it("teaches tools, palette, empty board via i18n", () => {

    expect(t("canvas.tipEmpty", "en")).toMatch(/Predict before Test|Empty board/i);
    expect(t("canvas.tipEmpty", "pt-BR")).toMatch(/Preveja|Placa vazia/i);
  });
});
