import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { componentCopy } from "./componentCopy";

describe("quiz missing keys + assert PT", () => {
  it("localizes quiz chrome keys used by QuizPage", () => {
    expect(t("quiz.foundry", "en")).toMatch(/Foundry|Circuit/i);
    expect(t("quiz.foundry", "pt-BR")).toMatch(/Foundry|Circuit/i);
    expect(t("quiz.disclaimer", "pt-BR").toLowerCase()).toMatch(/mit|6\.1910|prática|pratica/);
    expect(t("quiz.disclaimer", "pt-BR")).not.toBe(t("quiz.disclaimer", "en"));
    expect(t("quiz.practiceWeakTitle", "pt-BR").toLowerCase()).toMatch(/prática|pratica|fracos/);
    expect(t("quiz.focusing", "pt-BR")).toContain("{domains}");
    expect(t("quiz.focusing", "pt-BR")).toMatch(/Foco/);
    const a = componentCopy("C-ASSERT", "pt-BR", { name: "Assert lamp", description: "x" });
    expect(a.name.toLowerCase()).toMatch(/assert|verifica/);
  });
});
