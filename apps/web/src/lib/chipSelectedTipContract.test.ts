import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("chip instance select tip + deck hierarchy rows", () => {
  it("selecting a stamped chip teaches wire ports and open guts", () => {
    expect(t("status.chipSelected", "en")).toMatch(/wire ports|Living Device|double-click|guts/i);
    expect(t("status.chipSelected", "pt-BR")).toMatch(/portas|Dispositivo Vivo|entranhas|duplo/i);
  });
});
