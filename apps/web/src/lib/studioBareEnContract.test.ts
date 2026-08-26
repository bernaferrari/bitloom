import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { coachToastCopy } from "./coachToastCopy";

describe("studio bare-EN coach/layer chrome", () => {
  it("gates-armed toast and layer floor titles use i18n", () => {
    expect(t("toast.gateArmed", "en").length).toBeGreaterThan(0);
    expect(t("toast.gateFallback", "en").length).toBeGreaterThan(0);
    expect(t("layers.showFloor", "en").length).toBeGreaterThan(0);
    expect(t("layers.hideFloor", "en").length).toBeGreaterThan(0);
    expect(t("toast.gateArmed", "pt-BR")).toMatch(/armad/i);
    expect(t("layers.showFloor", "pt-BR")).toMatch(/Mostrar andar/i);
    expect(t("toast.gateArmed", "pt-BR")).not.toBe(t("toast.gateArmed", "en"));
  });

  it("CMOS depth and predict-gate mission messages go through coachToastCopy", () => {
    const cmos = coachToastCopy(
      "Double-click the NOT gate → open CMOS depth (pMOS up, nMOS down)",
      "en",
    );
    const pred = coachToastCopy(
      "Prediction required before testing — MIT-style commit then verify",
      "en",
    );
    expect(cmos).toMatch(/CMOS|NOT|pMOS|nMOS/i);
    expect(pred).toMatch(/Prediction required|MIT-style/i);
    expect(
      coachToastCopy("Double-click the NOT gate → open CMOS depth (pMOS up, nMOS down)", "pt-BR"),
    ).not.toBe(cmos);
  });
});
