import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("empty Living Device chrome", () => {
  it("uses concise localized first-paint labels", () => {
    expect(t("empty.newBoard", "en")).toBe("Untitled circuit");
    expect(t("empty.newBoard", "pt-BR")).toBe("Circuito sem título");
    expect(t("cta.placeStarter", "en")).toBe("Place starter circuit");
    expect(t("cta.placeStarter", "pt-BR")).toBe("Inserir circuito inicial");
    expect(t("cta.placeStarter", "en")).not.toMatch(/^Law:/);
    expect(t("cta.placeStarter", "pt-BR")).not.toMatch(/^Lei:/);
  });
});
