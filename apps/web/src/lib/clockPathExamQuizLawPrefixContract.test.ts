import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.clockRunning",
  "status.clockStopped",
  "status.selectPartsFold",
  "status.firstLightWired",
  "status.placeFirst",
  "status.pickDifferentPort",
  "status.pathLocked",
  "status.crystallizedNamed",
  "status.offlineBackupHint",
  "status.codeIoSummary",
  "empty.thinkingBody",
  "share.vhdl",
  "share.verilog",
  "share.importLogisim",
  "mission.fillFirstRow",
  "home.examTip",
  "quiz.practiceBlurb",
  "home.failedCreate",
  "home.backupFailed",
  "settings.backupFail",
] as const;

describe("clock/path/exam/quiz tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for edges, first light, closed-tool, and export honesty", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("status.clockRunning", "en")).toMatch(/edges tick/i);
    expect(t("home.examTip", "en")).toMatch(/retrieval|Support FAQ/i);
    expect(t("quiz.closedTool", "en")).toMatch(/^Closed-tool:.*no sim.*AI/i);
    expect(t("quiz.closedTool", "pt-BR")).toMatch(/^Ferramenta fechada:.*sem simulação.*IA/i);
    expect(t("share.vhdl", "en")).toMatch(/not a full sim substitute/i);
    expect(t("status.firstLightWired", "pt-BR")).toMatch(/Primeira luz|Dispositivo Vivo/i);
    expect(t("home.examTip", "pt-BR")).toMatch(/FAQ de Suporte/i);
  });
});
