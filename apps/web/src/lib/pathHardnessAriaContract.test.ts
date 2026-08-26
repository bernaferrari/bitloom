import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("path hardness aria", () => {
  it("exposes localized hardness labels on home + studio path cards", () => {
    expect(t("path.hardnessAria", "pt-BR")).toMatch(/Dificuldade|\{n\}/i);
    expect(t("path.hardnessAria", "en")).toMatch(/Difficulty|\{n\}/i);
  });
});
