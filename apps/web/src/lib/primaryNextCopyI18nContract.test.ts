import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { localizePrimaryNextDetail, localizePrimaryNextLabel } from "./primaryNextCopy";
import { primaryNextAction } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));

describe("primary next copy i18n", () => {
  it("localizes every primaryNext label/detail for pt-BR", () => {
    const samples = [
      primaryNextAction({ onboardDone: [], missionId: "sf.blink", needsPredict: true }),
      primaryNextAction({
        onboardDone: ["open_quest"],
        missionId: "sf.blink",
        needsPredict: true,
        predictionLocked: false,
      }),
      primaryNextAction({
        onboardDone: ["open_quest", "predict"],
        missionId: "sf.blink",
        hasComponents: false,
      }),
      primaryNextAction({
        onboardDone: ["open_quest", "predict", "place_or_seed"],
        missionId: "sf.blink",
        hasComponents: true,
      }),
      primaryNextAction({
        onboardDone: ["open_quest", "predict", "place_or_seed", "test_structure"],
        missionId: "sf.blink",
        hasComponents: true,
      }),
      primaryNextAction({
        onboardDone: [],
        onboardDismissed: true,
        needsPredict: true,
        predictionLocked: false,
      }),
    ];
    for (const a of samples) {
      expect(a, "action").not.toBeNull();
      const ptL = localizePrimaryNextLabel(a!.label, "pt-BR");
      const ptD = localizePrimaryNextDetail(a!.detail, "pt-BR");
      expect(ptL, a!.label).not.toEqual(a!.label);
      expect(ptD, a!.detail).not.toEqual(a!.detail);
      expect(localizePrimaryNextLabel(a!.label, "en")).toBe(a!.label);
    }
  });

  it("app renders localized primary next label and detail", () => {
    const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/localizePrimaryNextLabel/);
    expect(app).toMatch(/localizePrimaryNextDetail/);
    expect(app).toMatch(/data-primary-next-detail/);
    expect(app).toMatch(/primaryNextCopy/);
  });

  it("dynamic mission-title detail localizes", () => {
    expect(
      localizePrimaryNextDetail("Check First light against the table.", "pt-BR"),
    ).toMatch(/Confira First light contra a tabela/);
    expect(
      localizePrimaryNextDetail("Run the truth table under budget.", "pt-BR"),
    ).toMatch(/tabela-verdade|orçamento/);
  });
});
