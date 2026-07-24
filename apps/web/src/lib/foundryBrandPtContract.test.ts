import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const mission = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");
const quiz = readFileSync(join(here, "../pages/QuizPage.tsx"), "utf8");

describe("foundry brand pt-BR", () => {
  it("unifies Signal Foundry brand across mission, quiz, and readiness chrome", () => {
    expect(t("mission.signalFoundry", "en")).toMatch(/Signal Foundry/);
    expect(t("mission.signalFoundry", "pt-BR")).toMatch(/Signal Foundry/);
    expect(t("quiz.foundry", "en")).toMatch(/Signal Foundry/);
    expect(t("quiz.foundry", "pt-BR")).toMatch(/Signal Foundry/);
    expect(t("home.foundryBasics", "pt-BR")).toMatch(/Signal Foundry|Fundamentos/i);
    expect(t("readiness.productName", "pt-BR")).toBe("Signal Foundry");
    expect(t("home.brand", "pt-BR")).toMatch(/Signal Foundry/);
    expect(t("home.brand", "en")).toMatch(/Signal Foundry/);
    expect(mission).toMatch(/mission\.signalFoundry/);
    expect(quiz).toMatch(/quiz\.foundry/);
  });
});
