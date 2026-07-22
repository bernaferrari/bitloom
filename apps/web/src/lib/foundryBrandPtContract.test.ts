import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const mission = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");
const quiz = readFileSync(join(here, "../pages/QuizPage.tsx"), "utf8");

describe("foundry brand pt-BR", () => {
  it("localizes Signal/Circuit Foundry labels while keeping Circuit Studio brand", () => {
    expect(t("mission.signalFoundry", "pt-BR")).toMatch(/fundi|signal/i);
    expect(t("mission.signalFoundry", "pt-BR")).not.toBe("Signal Foundry");
    expect(t("quiz.foundry", "pt-BR")).toMatch(/fundi|circuit/i);
    expect(t("quiz.foundry", "pt-BR")).not.toBe("Circuit Foundry");
    expect(t("home.foundryBasics", "pt-BR")).toMatch(/fundi|fundamentos/i);
    expect(t("readiness.productName", "pt-BR")).toMatch(/fundi|circuit/i);
    expect(t("home.brand", "pt-BR")).toBe("Circuit Studio");
    expect(t("home.brand", "en")).toBe("Circuit Studio");
    expect(mission).toMatch(/mission\.signalFoundry/);
    expect(quiz).toMatch(/quiz\.foundry/);
  });
});
