import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("welcome first-five MIT predict loop", () => {
  it("welcome body names Predict + Living Device + optional Demand Dial", () => {
    const en = t("welcome.body", "en");
    const pt = t("welcome.body", "pt-BR");
    expect(en).toMatch(/Living Device/i);
    expect(en).toMatch(/Predict|predict/i);
    expect(en).toMatch(/Make Chip/i);
    expect(en).toMatch(/Demand Dial|optional/i);
    expect(pt).toMatch(/Dispositivo Vivo/i);
    expect(pt).toMatch(/Preveja|prever|Previsão/i);
    expect(pt).toMatch(/Make Chip/i);
    expect(pt).toMatch(/demanda|opcional/i);
    expect(en).not.toBe(pt);
    // factory pitch still present
    expect(en).toMatch(/stamp|scale/i);
  });

  it("welcome tip goal still teaches place-wire-predict-test", () => {
    expect(t("home.welcomeTipGoal", "en")).toMatch(/predict/i);
    expect(t("home.welcomeTipGoal", "pt-BR")).toMatch(/prever/i);
    expect(t("home.loopTipBlurb", "en")).toMatch(/predict/i);
  });
});
