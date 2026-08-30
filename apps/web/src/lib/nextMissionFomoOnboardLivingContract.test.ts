import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { ONBOARD_STEPS } from "./onboardingChecklist";
import { onboardStepCopy } from "./onboardCopy";

describe("next-mission + welcome avoid grow FOMO; onboard place/next name board", () => {
  it("dock nextMissionAria and welcome title stay optional/no keep-growing", () => {
    expect(t("dock.nextMissionAria", "en")).toMatch(/next mission|Living Device|physics/i);
    expect(t("dock.nextMissionAria", "en").toLowerCase()).not.toMatch(
      /keep growing|must grow|hurry/,
    );
    expect(t("dock.nextMissionAria", "pt-BR")).toMatch(/próxima missão|Dispositivo Vivo|física/i);
    expect(t("dock.nextMissionAria", "pt-BR").toLowerCase()).not.toMatch(
      /continue expandindo|continue crescendo|keep growing/,
    );
    expect(t("welcome.title", "en")).toMatch(/Build.+working circuit/i);
    expect(t("welcome.title", "en")).not.toMatch(/Raise demand/i);
    expect(t("welcome.title", "pt-BR")).toMatch(/Monte.+circuito funcional/i);
    expect(t("welcome.title", "pt-BR")).not.toMatch(/Aumente a demanda/i);
  });

  it("place_or_seed and next_mission onboard blurbs name board", () => {
    const place = ONBOARD_STEPS.find((s) => s.id === "place_or_seed")!;
    const next = ONBOARD_STEPS.find((s) => s.id === "next_mission")!;
    expect(place.blurb).toMatch(/Living Device|palette|seed/i);
    expect(next.blurb).toMatch(/Living Device|next mission|MIT/i);
    expect(onboardStepCopy("place_or_seed", "pt-BR", place).blurb).toMatch(/placa/i);
    expect(onboardStepCopy("next_mission", "pt-BR", next).blurb).toMatch(/placa/i);
    expect(onboardStepCopy("next_mission", "pt-BR", next).blurb).toMatch(/Conclua/i);
  });
});
