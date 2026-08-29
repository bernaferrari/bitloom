import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("softlock escape, core lab residual, and select status name Living Device", () => {
  it("softlock reset, core pass/fail, truth bridge, and edit status keep Living Device vocabulary", () => {
    expect(t("status.resetProgressSoft", "en")).toMatch(/Living Device|softlock|Support FAQ/i);
    expect(t("status.noFurtherMissions", "en")).toMatch(/Living Device|missions|free build/i);
    expect(t("status.truthBridgeCollapse", "en")).toMatch(/Living Device|Truth|lamps/i);
    expect(t("status.codeMissingSeed", "en")).toMatch(/Living Device|CODE|seed|scaffold/i);
    expect(t("status.plaMissingSeed", "en")).toMatch(/Living Device|PLA|seed/i);
    expect(t("status.coreRunFailed", "en")).toMatch(/Living Device|Core|Arch/i);
    expect(t("status.coreLabPassPid", "en")).toMatch(/Living Device|Core lab|PASS|pid/i);
    expect(t("status.coreLabExpectFailed", "en")).toMatch(/Living Device|Core lab|expect|Arch/i);
    expect(t("core.passRegs", "en")).toMatch(/Living Device|PASS|regs|CPI/i);
    expect(t("core.sumPass", "en")).toMatch(/Living Device|Sum|PASS/i);
    expect(t("status.rvSpineTesting", "en")).toMatch(/Living Device|RV spine|Core lab|testing/i);
    expect(t("status.scaffoldPaused", "en")).toMatch(/Living Device|paused|dark|Lab frame/i);
    expect(t("status.scaffoldPaused", "pt-BR")).toMatch(
      /Dispositivo Vivo|Esqueleto|simulação pausada/i,
    );
    expect(t("status.chainDone", "en")).toMatch(/Living Device|carry|bit I\/O|I\/O/i);
    expect(t("mission.predLocked", "en")).toMatch(/Living Device|Prediction|Test/i);
    expect(t("status.assist.predict", "en")).toMatch(/Living Device|Prediction|Test/i);
    expect(t("status.assist.timed", "en")).toMatch(/Living Device|Timed|delay/i);
    expect(t("status.blueprintSaved", "en")).toMatch(/Living Device|Blueprint|demand/i);
    expect(t("dock.missionCleared", "en")).toMatch(/Living Device|Mission|law/i);
    expect(t("status.deletedParts", "en")).toMatch(/Living Device|Deleted|fabric/i);
    expect(t("status.duplicatedInPlace", "en")).toMatch(/Living Device|Duplicated|fabric/i);
    expect(t("status.pastedInPlace", "en")).toMatch(/Living Device|Pasted|fabric/i);
    expect(t("status.replacedN", "en")).toMatch(/Living Device|Replaced|nets/i);
    expect(t("status.lockedN", "en")).toMatch(/Living Device|Locked|seals/i);
    expect(t("status.logisimPlaceFailed", "en")).toMatch(/Living Device|Logisim|fabric/i);
    expect(t("chrome.stampModeCancel", "en")).toMatch(/Living Device|Stamp|cleared/i);
    expect(t("status.resetProgressSoft", "pt-BR")).toMatch(
      /Dispositivo Vivo|softlock|trava|Suporte|Reiniciar/i,
    );
    expect(t("status.coreLabPassPid", "pt-BR")).toMatch(/Dispositivo Vivo|Lab central|OK/i);
    expect(t("status.truthBridgeCollapse", "pt-BR")).toMatch(/Dispositivo Vivo|Tabela|lâmpadas/i);
    expect(t("core.passRegs", "pt-BR")).toMatch(/Dispositivo Vivo|PASSOU|regs|CPI/i);
  });
});
