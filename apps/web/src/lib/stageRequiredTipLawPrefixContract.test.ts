import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "stage.requiredTip",
  "stage.labCoachSupport",
  "stage.narrativeSupport",
  "stage.requiredSupport",
] as const;

describe("stage required/elective tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for required gates vs hazard/bus electives", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("stage.requiredTip", "en")).toMatch(/electives|hazards|Mealy|predict|buses/i);
    expect(t("stage.requiredTip", "pt-BR")).toMatch(/eletivas|hazard|Mealy|preditor|barramento/i);
    expect(t("stage.requiredSupport", "en")).toMatch(/Support FAQ/);
  });
});
