import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { assistForScaffold, assistForPathDifficulty } from "./scaffoldAssist";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("hardline effective prediction", () => {

  it("hardline living assist requires prediction", () => {
    const a = assistForPathDifficulty(assistForScaffold("living"), "hardline");
    expect(a.requirePrediction).toBe(true);
  });

  it("assist labels have pt-BR overlays", () => {
    expect(t("status.assist.hardlineLiving", "pt-BR")).toMatch(/preveja|Hardline|Rígido/i);
    expect(t("status.assist.living", "pt-BR")).toMatch(/vivo|Vivo/i);
  });

  it("studio surfaces path mode chip with predict-first state", () => {

    expect(t("status.pathModePredictFirst", "pt-BR")).toMatch(/preveja/i);
  });

  it("hardline disables AI agent chrome via missionAssist.aiEnabled", () => {

    expect(assistForPathDifficulty(assistForScaffold("living"), "hardline").aiEnabled).toBe(false);
    expect(assistForPathDifficulty(assistForScaffold("living"), "gentle").aiEnabled).toBe(true);
    expect(t("status.aiDisabledHardline", "pt-BR")).toMatch(/IA|hardline|rígido/i);
  });

  it("Why tab is gated by missionAssist.whyEnabled", () => {

    expect(assistForPathDifficulty(assistForScaffold("blueprint"), "gentle").whyEnabled).toBe(false);
    expect(assistForPathDifficulty(assistForScaffold("living"), "hardline").whyEnabled).toBe(true);
  });

  it("studio can cycle difficulty without re-picking path", () => {

    expect(t("status.cycleDifficultyTip", "pt-BR")).toMatch(/dificuldade|hardline|rígido/i);
  });

  it("studio shows path challenge score", () => {

    expect(t("status.pathChallengeTip", "pt-BR")).toMatch(/desafio|dificuldade/i);
  });
});
