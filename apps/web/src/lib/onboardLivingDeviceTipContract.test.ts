import { describe, expect, it } from "vitest";
import { ONBOARD_STEPS } from "./onboardingChecklist";
import { onboardStepCopy } from "./onboardCopy";
import { t } from "./i18n";

describe("onboard + hierarchy chip path Living Device", () => {
  it("predict/test onboard steps and module.path use factory language", () => {
    const pred = ONBOARD_STEPS.find((s) => s.id === "predict")!;
    const test = ONBOARD_STEPS.find((s) => s.id === "test_structure")!;
    expect(pred.blurb).toMatch(/Living Device|commit-then-verify/i);
    expect(test.blurb).toMatch(/Living Device|Truth table/i);
    expect(onboardStepCopy("predict", "pt-BR", pred).blurb).toMatch(
      /Dispositivo Vivo|trave-e-verifique/i,
    );
    expect(onboardStepCopy("test_structure", "pt-BR", test).blurb).toMatch(
      /Dispositivo Vivo|tabela/i,
    );
    expect(t("module.path", "en")).toMatch(/Chip hierarchy|chip/i);
    expect(t("module.path", "en")).not.toMatch(/^Module path$/i);
    expect(t("module.path", "pt-BR")).toMatch(/chip|Hierarquia/i);
    expect(t("module.path", "pt-BR")).not.toMatch(/Caminho do módulo/i);
  });
});
