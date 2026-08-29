import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("hierarchy fold tip is optional Make Chip invitation", () => {
  it("EN+pt-BR avoid fail-wall FOMO and name Living Device", () => {
    expect(t("status.hierarchyFoldHint", "en")).toMatch(/Living Device|Make Chip/i);
    expect(t("status.hierarchyFoldHint", "en").toLowerCase()).toMatch(
      /when you want|invites|width|your pace/,
    );
    expect(t("status.hierarchyFoldHint", "en").toLowerCase()).not.toMatch(
      /clear the hierarchy wall|must make/,
    );
    expect(t("status.hierarchyFoldHint", "en").toLowerCase()).not.toMatch(/\bfail wall\b/);
    expect(t("status.hierarchyFoldHint", "pt-BR")).toMatch(/Dispositivo Vivo|Make Chip/i);
    expect(t("status.hierarchyFoldHint", "pt-BR").toLowerCase()).toMatch(
      /quando quiser|convid|largura|ritmo/,
    );
    expect(t("status.hierarchyFoldHint", "pt-BR").toLowerCase()).not.toMatch(/limpar o muro/);
    expect(t("hierarchy.tipBlurb", "en")).toMatch(/Living Device|Make Chip|MIT/i);
    expect(t("hierarchy.tipBlurb", "en").toLowerCase()).toMatch(
      /when you want width|black box|abstraction/,
    );
    expect(t("hierarchy.tipBlurb", "en").toLowerCase()).not.toMatch(/hierarchy wall on living/);
    expect(t("hierarchy.tipBlurb", "pt-BR")).toMatch(/Dispositivo Vivo|Make Chip|MIT/i);
    expect(t("hierarchy.tipBlurb", "pt-BR").toLowerCase()).not.toMatch(/muro de hierarquia/);
  });
});
