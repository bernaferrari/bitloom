import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { ONBOARD_STEPS } from "./onboardingChecklist";
import { onboardStepCopy } from "./onboardCopy";

describe("next-mission + welcome avoid grow FOMO; onboard place/next name Living Device", () => {
  it("dock nextMissionAria and welcome title stay optional/no keep-growing", () => {
    expect(t("dock.nextMissionAria", "en")).toMatch(/Living Device/i);
    expect(t("dock.nextMissionAria", "en").toLowerCase()).not.toMatch(
      /keep growing|must grow|hurry/,
    );
    expect(t("dock.nextMissionAria", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("dock.nextMissionAria", "pt-BR").toLowerCase()).not.toMatch(
      /continue expandindo|continue crescendo|keep growing/,
    );
    expect(t("welcome.title", "en")).toMatch(/Living Device|Optional demand/i);
    expect(t("welcome.title", "en")).not.toMatch(/Raise demand/i);
    expect(t("welcome.title", "pt-BR")).toMatch(/Dispositivo Vivo|opcional/i);
    expect(t("welcome.title", "pt-BR")).not.toMatch(/Aumente a demanda/i);
  });

  it("place_or_seed and next_mission onboard blurbs name Living Device", () => {
    const place = ONBOARD_STEPS.find((s) => s.id === "place_or_seed")!;
    const next = ONBOARD_STEPS.find((s) => s.id === "next_mission")!;
    expect(place.blurb).toMatch(/Living Device/i);
    expect(next.blurb).toMatch(/Living Device/i);
    expect(onboardStepCopy("place_or_seed", "pt-BR", place).blurb).toMatch(/Dispositivo Vivo/i);
    expect(onboardStepCopy("next_mission", "pt-BR", next).blurb).toMatch(/Dispositivo Vivo/i);
    expect(onboardStepCopy("next_mission", "pt-BR", next).blurb).toMatch(/Conclua/i);
  });
});
