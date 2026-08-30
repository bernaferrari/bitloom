import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = ["stuck.restoreSeed", "stuck.failNext", "coach.boardEmpty"] as const;

describe("seed loanword pt-BR framing", () => {
  it("uses Dispositivo Vivo inicial instead of bare seed on stuck/empty/coach paths", () => {
    for (const key of KEYS) {
      const pt = t(key, "pt-BR");
      expect(pt.toLowerCase(), key).not.toMatch(/\bseed\b/);
      expect(pt.toLowerCase(), key).toMatch(/placa inicial|starter|resgate/);
      expect(t(key, "en").toLowerCase(), key).toMatch(/seed|starter|empty|restore|fail/);
    }
    expect(t("stuck.restoreSeed", "pt-BR")).toMatch(/placa inicial/i);
  });
});
