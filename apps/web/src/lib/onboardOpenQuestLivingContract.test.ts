import { describe, expect, it } from "vitest";
import { ONBOARD_STEPS } from "./onboardingChecklist";
import { onboardStepCopy } from "./onboardCopy";
import { t } from "./i18n";

describe("onboard open_quest teaches MIT beat + Living Device", () => {
  it("EN title is Open Mission; blurb names MIT loop and Living Device", () => {
    const step = ONBOARD_STEPS.find((s) => s.id === "open_quest")!;
    expect(step.title).toBe("Open Mission");
    expect(step.blurb).toMatch(/Mission rail|MIT|Predict|Test/i);
    expect(step.blurb).toMatch(/Living Device/i);
    expect(step.blurb).not.toMatch(/only the right rail/i);
    const pt = onboardStepCopy("open_quest", "pt-BR", step);
    expect(pt.title).toMatch(/Abrir Missão/i);
    expect(pt.blurb).toMatch(/Missão|MIT|Prever|Testar/i);
    expect(pt.blurb).toMatch(/Dispositivo Vivo/i);
  });

  it("store trailer frames Demand Dial as optional", () => {
    expect(t("home.loopFactory", "en")).toMatch(/Make Chip|chip|demand/i);
    expect(t("home.feat1b", "en").toLowerCase()).not.toMatch(/demand dial climbs/);
    expect(t("home.feat1b", "pt-BR")).toMatch(/demanda|vazão|opcional|Make Chip/i);
  });
});
