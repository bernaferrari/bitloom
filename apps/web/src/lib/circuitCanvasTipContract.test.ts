import { describe, expect, it } from "vitest";
import { labCoachDockAllowed } from "./labCoachPolicy";
import { t } from "./i18n";

describe("circuit canvas tips", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

  it("teaches tools, palette, empty Living Device via i18n", () => {
    expect(t("canvas.tipEmpty", "en")).toMatch(/Predict before Test|Empty Living Device/i);
    expect(t("canvas.tipEmpty", "pt-BR")).toMatch(/Preveja|Placa vazia/i);
  });
});
