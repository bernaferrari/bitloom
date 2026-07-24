import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.freePlay",
  "rail.openElectiveRing",
  "dock.runAria",
  "toast.beatCleared",
  "mission.labBeat",
  "share.cardLine",
  "status.pngDownloaded",
  "status.selectionCleared",
  "status.restoreFailed",
  "status.wireDeselected",
  "status.selectedWiresN",
  "status.selectedConnectedWires",
  "status.wireNameCleared",
  "syllabus.pathHours",
] as const;

describe("free-play/elective/run/beat tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for physics-on free play, R-run, and beat clear", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("status.freePlay", "en")).toMatch(/enforces physics|Free play/i);
    expect(t("dock.runAria", "en")).toMatch(/\(R\)|light.*lamps/i);
    expect(t("rail.openElectiveRing", "en")).toMatch(/physics|Ring of three/i);
    expect(t("toast.beatCleared", "pt-BR")).toMatch(/Batida|lei do tema/i);
    expect(t("status.freePlay", "pt-BR")).toMatch(/Jogo livre|física/i);
    expect(t("syllabus.pathHours", "en")).toMatch(/estimate|not a fail timer/i);
  });
});
