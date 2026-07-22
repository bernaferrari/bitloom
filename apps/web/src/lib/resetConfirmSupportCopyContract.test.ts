import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("reset confirm copy mentions Support FAQ", () => {
  it("keeps undo warning and softlock alternative in EN + pt-BR", () => {
    for (const key of [
      "confirm.resetCertDevice",
      "confirm.resetCertAndPrefs",
      "confirm.resetProgressApp",
      "confirm.resetCertShort",
    ] as const) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en).toMatch(/Support FAQ/i);
      expect(pt).toMatch(/Suporte/i);
      expect(en.toLowerCase()).toMatch(/cannot be undone|softlock|stuck|circuits|disk|stay/);
      expect(pt).not.toBe(en);
    }
  });
});
