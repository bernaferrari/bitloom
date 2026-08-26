import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("delayed locked panel i18n", () => {
  it("spacing blurb and remaining countdown use t()", () => {
    expect(t("quiz.delayedSpacing", "en")).not.toBe("quiz.delayedSpacing");
    expect(t("quiz.delayedSpacing", "pt-BR")).toMatch(/MIT|espaçamento|held-out|12/i);
    expect(t("quiz.delayedRemaining", "pt-BR")).toMatch(/restantes|\{time\}/);
  });
});
