import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.makeChipSealed",
  "status.makeChipSealedPorts",
  "status.chipSelected",
  "status.pathLockedLab",
  "status.replacedN",
  "status.assist.limited",
  "status.assist.gentleLiving",
  "coach.dockHint",
  "coach.modelShown",
  "coach.rfWrote",
  "coach.lutToggled",
] as const;

describe("Make Chip sealed/assist/coach tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for seal arm, guts, and lamp-truth assist", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("status.makeChipSealed", "en")).toMatch(/stamp|sealed|Esc/i);
    expect(t("status.chipSelected", "en")).toMatch(/guts|ports|Living Device/i);
    expect(t("status.assist.gentleLiving", "en")).toMatch(/Predict before Test/i);
    expect(t("coach.rfWrote", "pt-BR")).toMatch(/banco de regs|Dispositivo Vivo/i);
    expect(t("status.assist.gentleLiving", "pt-BR")).not.toMatch(/\bHardline\b/);
  });
});
