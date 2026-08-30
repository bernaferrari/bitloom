import { describe, expect, it } from "vitest";
import { t } from "./i18n";

/** High-traffic LabCoachDock buttons strangers mash in first hour. */
const DOCK_CTAS = [
  "coach.step",
  "coach.reset",
  "coach.clear",
  "coach.eval",
  "coach.clock",
  "coach.flipA",
  "coach.fire",
  "coach.posedge",
  "coach.hold00",
  "coach.mutex.toggle",
  "coach.fixLabel",
  "coach.more",
  "coach.less",
  "coach.runCore",
  "coach.mode",
] as const;

describe("lab coach dock CTAs anchor Living Device (Steam stranger chrome)", () => {
  it("primary dock verbs name the Living Device in EN; pt-BR keeps loanwords honest", () => {
    for (const key of DOCK_CTAS) {
      expect(t(key, "en"), key).toMatch(/Living Device/i);
      const pt = t(key, "pt-BR");
      expect(pt.length, key).toBeGreaterThan(3);
      // beat is the one intentional short PT step label (Passo)
      if ((key as string) !== "coach.beat") {
        expect(pt, key).toMatch(
          /Dispositivo Vivo|Passo|Reiniciar|Limpar|Avaliar|DISPARAR|Alternar|Correção|Mais|Menos|Borda|segurar|Clock|core|Modo|Inverter/i,
        );
      }
    }
    expect(t("coach.beat", "en")).toMatch(/Living Device/i);
    expect(t("coach.beat", "pt-BR")).toMatch(/^Passo$/i);
    expect(t("coach.fixLabel", "en")).toMatch(/Fix/i);
    expect(t("coach.fixLabel", "pt-BR").toLowerCase()).toMatch(/correção|fix/);
    expect(t("coach.reset", "pt-BR")).toMatch(/Reiniciar/i);
    expect(t("coach.fire", "pt-BR")).toMatch(/DISPARAR/i);
    expect(t("coach.hold00", "pt-BR")).toMatch(/hold|segurar/i);
    // still coach-chip sized
    expect(t("coach.step", "en").length).toBeLessThan(36);
    expect(t("coach.fire", "en").length).toBeLessThan(36);
  });
});
