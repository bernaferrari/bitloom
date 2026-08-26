import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { labCoachDockAllowed } from "./labCoachPolicy";

describe("canvas tip i18n", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

  it("ships EN + pt-BR canvas tips and wires t()", () => {
    for (const key of [
      "canvas.tipPlace",
      "canvas.tipWire",
      "canvas.tipSelect",
      "canvas.tipPalette",
      "canvas.tipEmpty",
    ] as const) {
      expect(t(key, "en").length).toBeGreaterThan(10);
      expect(t(key, "pt-BR").length).toBeGreaterThan(10);
      expect(t(key, "pt-BR")).not.toEqual(t(key, "en"));
    }
  });
});
