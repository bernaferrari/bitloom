import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("dock Run + sim idle Living Device orientation", () => {
  it("Run control and sim idle/frozen status name Living Device lamps", () => {
    expect(t("dock.runAria", "en")).toMatch(/Living Device|Run sim|\(R\)/i);
    expect(t("dock.runAria", "pt-BR")).toMatch(/Dispositivo Vivo|Rodar|\(R\)/i);
    expect(t("status.simIdle", "en")).toMatch(/Living Device|Sim idle|Run/i);
    expect(t("status.simFrozen", "en")).toMatch(/Living Device|frozen|F8/i);
    expect(t("status.simFrozenNote", "pt-BR")).toMatch(/Dispositivo Vivo|congelada/i);
  });
});
