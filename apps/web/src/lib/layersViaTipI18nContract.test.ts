import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("layers via tip i18n", () => {
  it("localizes multi-floor via tip", () => {
    expect(t("layers.viaTipBefore", "en")).not.toBe("layers.viaTipBefore");
    expect(t("layers.viaTipBefore", "pt-BR")).toMatch(/Dica/i);
    expect(t("layers.viaTipMid", "pt-BR")).toMatch(/andares|redes/i);
    expect(t("layers.viaTipKeys", "pt-BR")).toMatch(/ciclam|andares/i);
  });
});
