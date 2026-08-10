import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("palette family i18n", () => {
  it("uses the reviewed Portuguese category names", () => {
    expect(t("palette.other", "pt-BR")).toBe("Outros");
    expect(t("palette.plexers", "pt-BR")).toBe("Roteamento");
    expect(t("palette.gates", "pt-BR")).toBe("Portas");
  });
});
