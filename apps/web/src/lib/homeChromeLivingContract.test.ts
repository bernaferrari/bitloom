import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("home chrome stays concise around repeated product context", () => {
  it("uses task-shaped labels while preserving contextual names where needed", () => {
    expect(t("home.support", "en")).toBe("Support FAQ");
    expect(t("home.recent", "en")).toBe("Recent projects");
    expect(t("home.welcomeAria", "en")).toMatch(/Signal Foundry/i);
    expect(t("home.untitledProject", "en")).toBe("Untitled project");
    expect(t("home.campaign", "en")).toBe("Certification paths");
    expect(t("home.recovery", "en")).toBe("Recovery tools");
    expect(t("home.labContinue", "en")).toBe("Lab circuit");
    expect(t("home.tryAgain", "en")).toBe("Try again");
    expect(t("home.refresh", "en")).toBe("Refresh projects");
    expect(t("home.supportOpen", "en")).toBe("Show answers");
    expect(t("home.teachingSpine", "en")).toBe("Teaching path");
    expect(t("home.spineLabel", "en")).toBe("Your progress · ");
    expect(t("home.pathLabName", "en")).toBe("Lab {short}");
    expect(t("home.studioTime", "en")).toBe("Studio time ·");
    expect(t("home.support", "pt-BR")).toBe("FAQ de Suporte");
    expect(t("home.recent", "pt-BR")).toBe("Projetos recentes");
    expect(t("home.teachingSpine", "pt-BR")).toBe("Caminho de ensino");
    expect(t("home.labContinue", "pt-BR")).toBe("Circuito do lab");
  });
});
