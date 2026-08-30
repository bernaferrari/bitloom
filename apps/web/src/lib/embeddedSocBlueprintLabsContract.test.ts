import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { specialtyElectiveIdsForDomain, livingLabsForWeakDomains } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachCtaLabel, coachTitleLabel } from "./coachCta";
import { gate2TransferCatalog } from "./supportFaq";
import { t } from "./i18n";

const IDS = [
  "sf.i2s-audio",
  "sf.axi-lite",
  "sf.qspi-flash",
  "sf.can-ctrl",
  "sf.delay-slot",
  "sf.split-cache",
  "sf.watchdog-por",
  "sf.mipi-csi",
] as const;

const TIP_CONCEPTS = [
  /I2S|audio/i,
  /AXI|handshake/i,
  /QSPI|flash/i,
  /CAN/i,
  /branch|delay/i,
  /cache/i,
  /watchdog|POR|reset/i,
  /MIPI|CSI|camera/i,
] as const;

describe("embedded/SoC blueprint living labs", () => {
  it("desks + electives + chrome cover I2S/AXI/QSPI/CAN/CSI glue", () => {
    for (const [index, id] of IDS.entries()) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id);
      const tipEn = notTipForMission(id, "en");
      const tipPt = notTipForMission(id, "pt-BR");
      expect(cap, id).toBeTruthy();
      expect(cap!.scaffold, id).toBe("blueprint");
      expect(cap!.goal, id).toMatch(/^Law:/);
      expect(cap!.blueprint?.prompt, id).toMatch(/Living Device/);
      expect(`${tipEn?.title} ${tipEn?.goal} ${tipEn?.truth} ${tipEn?.blurb}`, id).toMatch(
        TIP_CONCEPTS[index]!,
      );
      expect(tipEn?.blurb, id).toMatch(/board/i);
      expect(tipPt?.blurb, id).toMatch(/placa/i);
      expect(tipPt?.blurb, id).not.toBe(tipEn?.blurb);
      expect(coachTitleLabel(id, "en").length, id).toBeGreaterThan(4);
      expect(coachCtaLabel(id, "pt-BR"), id).toMatch(/^Explique /);
    }
    const ic = specialtyElectiveIdsForDomain("interconnect");
    expect(ic).toContain("sf.axi-lite");
    expect(ic).toContain("sf.i2s-audio");
    expect(specialtyElectiveIdsForDomain("microarchitecture")).toContain("sf.delay-slot");
    expect(specialtyElectiveIdsForDomain("memory_systems")).toContain("sf.split-cache");
    expect(specialtyElectiveIdsForDomain("digital_abstraction")).toContain("sf.watchdog-por");
    const live = livingLabsForWeakDomains(["interconnect"], 5).map((l) => l.missionId);
    expect(live.some((id) => /ready-valid|handshake|uart|tri-state|open-drain/.test(id))).toBe(
      true,
    );

    expect(gate2TransferCatalog("en")).toMatch(
      /I2S audio|AXI-lite fabric|QSPI flash|CAN controller|branch delay slot|split I\/D cache|watchdog\/POR|MIPI CSI/i,
    );
    expect(t("welcome.body", "en")).toMatch(/Living Device|Make Chip/i);
  });
});
