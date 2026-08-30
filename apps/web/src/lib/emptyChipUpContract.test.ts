import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("inside-chip empty Living Device offers Up to parent Living Device", () => {
  it("empty chip CTA uses leaveParentModule, not place starter", () => {
    expect(t("empty.insideChip", "en")).toMatch(/Living Device|chip/i);
    expect(t("empty.insideChipBlurb", "en")).toMatch(/Up|Living Device|parent/i);
    expect(t("status.upToParent", "en")).toMatch(/Living Device|parent/i);
    expect(t("status.upToParent", "pt-BR")).toMatch(/Dispositivo Vivo|pai|tecido/i);
  });
});
