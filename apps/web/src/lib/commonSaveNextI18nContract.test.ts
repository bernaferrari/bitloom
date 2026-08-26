import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("common save/next i18n", () => {
  it("localizes version Save, mission Next, and Close in both locales", () => {
    for (const key of ["common.save", "common.next", "common.close"] as const) {
      expect(t(key, "en").length).toBeGreaterThan(0);
      expect(t(key, "pt-BR").length).toBeGreaterThan(0);
      expect(t(key, "pt-BR")).not.toBe(t(key, "en"));
    }
  });
});
