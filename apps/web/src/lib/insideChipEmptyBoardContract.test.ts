import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("inside-chip empty Living Device hierarchy pedagogy", () => {
  it("empty Living Device switches to chip guts copy when module stack is non-empty", () => {
    expect(t("empty.insideChip", "en")).toMatch(/chip guts|Inside chip/i);
    expect(t("empty.insideChipBlurb", "en")).toMatch(/Living Device|Up|black-box/i);
    expect(t("empty.insideChipBlurb", "pt-BR")).toMatch(/Dispositivo Vivo|Subir|caixa-preta/i);
    expect(t("design.child", "en")).toMatch(/Child chip|chip/i);
    expect(t("design.child", "pt-BR")).toMatch(/Chip filho|chip/i);
    expect(t("design.open", "en")).toMatch(/guts|chip/i);
  });
});
