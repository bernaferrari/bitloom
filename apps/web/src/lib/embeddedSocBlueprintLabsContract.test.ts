import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { specialtyElectivesForWeakDomains, livingLabsForWeakDomains } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachCtaLabel, coachTitleLabel } from "./coachCta";
import { gate2TransferCatalog } from "./supportFaq";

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

describe("embedded/SoC blueprint living labs", () => {
  it("desks + electives + chrome cover I2S/AXI/QSPI/CAN/CSI glue", () => {
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id);
      expect(cap, id).toBeTruthy();
      expect(cap!.scaffold, id).toBe("blueprint");
      expect(cap!.goal, id).toMatch(/^Law:/);
      expect(cap!.blueprint?.prompt, id).toMatch(/Living Device/);
      expect(notTipForMission(id, "en")?.blurb, id).toMatch(/Living Device/);
      expect(notTipForMission(id, "pt-BR")?.blurb, id).toMatch(/Dispositivo Vivo/);
      expect(coachTitleLabel(id, "en").length, id).toBeGreaterThan(4);
      expect(coachCtaLabel(id, "pt-BR"), id).toMatch(/Dispositivo Vivo/);
    }
    const ic = specialtyElectivesForWeakDomains(["interconnect"], 10).map((l) => l.missionId);
    expect(ic).toContain("sf.axi-lite");
    expect(ic).toContain("sf.i2s-audio");
    expect(specialtyElectivesForWeakDomains(["microarchitecture"], 10).map((l) => l.missionId)).toContain(
      "sf.delay-slot",
    );
    expect(specialtyElectivesForWeakDomains(["memory_systems"], 10).map((l) => l.missionId)).toContain(
      "sf.split-cache",
    );
    expect(specialtyElectivesForWeakDomains(["digital_abstraction"], 10).map((l) => l.missionId)).toContain(
      "sf.watchdog-por",
    );
    const live = livingLabsForWeakDomains(["interconnect"], 5).map((l) => l.missionId);
    expect(live.some((id) => /ready-valid|handshake|uart|tri-state|open-drain/.test(id))).toBe(true);

    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(/I2S audio|AXI-lite fabric|QSPI flash|CAN controller|branch delay slot|split I\/D cache|watchdog\/POR|MIPI CSI/i);
    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/I2S|AXI-lite|QSPI|CAN|delay slot|split I\/D|watchdog\/POR|MIPI CSI/i);
  });
});
