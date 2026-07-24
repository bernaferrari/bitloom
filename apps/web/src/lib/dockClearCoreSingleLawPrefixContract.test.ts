import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "dock.missionCleared",
  "dock.nextMissionAria",
  "dock.clearedPathTip",
  "core.modeSingle",
  "mission.signalFoundry",
  "debug.watchlist",
  "debug.unwatch",
  "status.needLabels",
  "status.labBoardColon",
  "home.hero3",
  "share.panelAria",
  "share.classSummary",
  "status.assignValue",
  "status.clipboardUnavailable",
] as const;

describe("dock-clear/core-single tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for held law, CPI≈1, and path-choice after cert", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("dock.missionCleared", "en")).toMatch(/held the law/i);
    expect(t("core.modeSingle", "en")).toMatch(/CPI≈1|Single-cycle/i);
    expect(t("dock.clearedPathTip", "en")).toMatch(/Logic craft|Support FAQ|path choice/i);
    expect(t("dock.clearedPathTip", "pt-BR")).toMatch(/Ofício lógico|FAQ de Suporte/i);
    expect(t("core.modeSingle", "pt-BR")).toMatch(/Ciclo único|CPI≈1/i);
    expect(t("dock.nextMissionAria", "pt-BR")).toMatch(/Próxima missão|física/i);
  });
});
