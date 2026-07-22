import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("check/sim phrasing calm in pt-BR", () => {
  it("uses Verifique and simulação instead of Cheque / bare sim", () => {
    for (const k of [
      "coach.aluBit",
      "status.checkFailingRow",
      "coach.blinkBackward",
      "coach.fullAdd",
      "status.scaffoldPaused",
    ] as const) {
      const pt = t(k, "pt-BR");
      expect(pt, k).not.toMatch(/\bCheque\b/);
      expect(pt, k).not.toMatch(/sim pausada/);
    }
    expect(t("status.checkFailingRow", "pt-BR")).toMatch(/Verifique/i);
    expect(t("status.scaffoldPaused", "pt-BR")).toMatch(/simulação pausada/i);
    expect(t("coach.fullAdd", "pt-BR")).toMatch(/Verifique/i);
    expect(t("status.checkFailingRow", "en")).toMatch(/Check|fail/i);
    expect(t("status.chainDone", "pt-BR")).toMatch(/ligação|carry/i);
    expect(t("status.chainDone", "pt-BR")).not.toMatch(/\blink\b/);
    expect(t("coach.halfAdd", "pt-BR")).toMatch(/vai-um|Carry/i);
  });
});
