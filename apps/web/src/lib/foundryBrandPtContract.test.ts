import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("foundry brand pt-BR", () => {
  it("unifies Bitloom brand across mission, quiz, and readiness chrome", () => {
    expect(t("mission.signalFoundry", "en")).toMatch(/Bitloom/);
    expect(t("mission.signalFoundry", "pt-BR")).toMatch(/Bitloom/);
    expect(t("quiz.foundry", "en")).toMatch(/Bitloom/);
    expect(t("quiz.foundry", "pt-BR")).toMatch(/Bitloom/);
    expect(t("home.foundryBasics", "pt-BR")).toMatch(/Bitloom|Fundamentos/i);
    expect(t("readiness.productName", "pt-BR")).toBe("Bitloom");
    expect(t("home.brand", "pt-BR")).toMatch(/Bitloom/);
    expect(t("home.brand", "en")).toMatch(/Bitloom/);
  });
});
