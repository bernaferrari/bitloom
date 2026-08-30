import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const SEL = [
  "sel.actions",
  "sel.duplicate",
  "sel.duplicated",
  "sel.flipBit",
  "sel.group",
  "sel.ungroup",
  "sel.bringFront",
  "sel.sendBack",
  "sel.lock",
] as const;

const DESIGN = [
  "design.liveSignals",
  "design.count",
  "design.name",
  "design.namePlaceholder",
  "design.variant",
  "design.value",
  "design.child",
  "design.open",
] as const;

describe("selection + design chrome anchors Living Device", () => {
  it("selection toolbar and part inspector fields name the Living Device", () => {
    for (const key of [...SEL, ...DESIGN]) {
      expect(t(key, "en"), key).toMatch(/Living Device/i);
      expect(t(key, "pt-BR"), key).toMatch(/Dispositivo Vivo/i);
    }
    expect(t("sel.duplicate", "pt-BR")).toMatch(/Duplicar/i);
    expect(t("design.namePlaceholder", "pt-BR")).toMatch(/peça|peca|Nome/i);
    expect(t("design.namePlaceholder", "pt-BR")).not.toMatch(/camada/i);
    expect(t("design.open", "en")).toMatch(/chip guts|Living Device/i);
    expect(t("sel.lock", "en").length).toBeLessThan(36);
  });
});
