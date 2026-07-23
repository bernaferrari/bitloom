import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("fail rebuild tip Living Device + Why pedagogy", () => {
  it("rebuild path names Living Device and Why; predict tip keeps forecast mirror", () => {
    expect(t("fail.rebuild", "en")).toMatch(/Living Device|Why|rebuild|test/i);
    expect(t("fail.rebuild", "pt-BR")).toMatch(/Dispositivo Vivo|Por quê|remonte|teste/i);
    expect(t("fail.predictTipBlurb", "en")).toMatch(/Living Device|Predict|\{blurb\}/i);
    expect(t("fail.predictTipBlurb", "pt-BR")).toMatch(/Dispositivo Vivo|Preveja|\{blurb\}/i);
    expect(t("fail.structureFailed", "en")).toMatch(/Living Device/i);
    expect(t("why.emptyTip", "en")).toMatch(/Living Device|causal/i);
  });
});
