import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("First light locale copy", () => {
  it("pt-BR uses Primeira luz not English First light on home/studio tips", () => {
    for (const key of [
      "studio.sandboxFirstLightHint",
      "home.welcomeTipBlurb",
      "rail.freePlayTip",
    ] as const) {
      const pt = t(key, "pt-BR");
      expect(pt, key).not.toMatch(/First light/);
      expect(pt.toLowerCase(), key).toMatch(
        /primeira luz|gate-1|certifica|softlock|suporte|prever|f[ií]sica/,
      );
    }
    expect(t("home.certSpineBlurb", "pt-BR")).toMatch(
      /meio-somador|half-adder|AND|NOT|habilidades/i,
    );
  });
});
