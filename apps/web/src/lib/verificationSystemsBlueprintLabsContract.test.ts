import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { specialtyElectivesForWeakDomains, livingLabsForWeakDomains } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachCtaLabel, coachTitleLabel } from "./coachCta";
import { gate2TransferCatalog } from "./supportFaq";

const IDS = [
  "sf.jtag-scan",
  "sf.clock-power-gate",
  "sf.atomics-lrsc",
  "sf.mesi-coherence",
  "sf.noc-router",
  "sf.timer-irq",
  "sf.page-table-walk",
  "sf.muldiv-unit",
] as const;

describe("verification/systems blueprint living labs", () => {
  it("desks + electives + chrome cover JTAG/MESI/NoC/atomics glue", () => {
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
    expect(specialtyElectivesForWeakDomains(["sequential_timing"], 10).map((l) => l.missionId)).toContain(
      "sf.jtag-scan",
    );
    expect(specialtyElectivesForWeakDomains(["cmos"], 10).map((l) => l.missionId)).toContain(
      "sf.clock-power-gate",
    );
    expect(specialtyElectivesForWeakDomains(["computer_org"], 10).map((l) => l.missionId)).toContain(
      "sf.atomics-lrsc",
    );
    expect(specialtyElectivesForWeakDomains(["memory_systems"], 10).map((l) => l.missionId)).toContain(
      "sf.mesi-coherence",
    );
    expect(specialtyElectivesForWeakDomains(["interconnect"], 10).map((l) => l.missionId)).toContain(
      "sf.noc-router",
    );
    expect(specialtyElectivesForWeakDomains(["microarchitecture"], 10).map((l) => l.missionId)).toContain(
      "sf.muldiv-unit",
    );
    const memLive = livingLabsForWeakDomains(["memory_systems"], 5).map((l) => l.missionId);
    expect(memLive.some((id) => /tag-hit|cache-hit|mem-bit|regfile|rom|ready-valid|handshake/.test(id))).toBe(
      true,
    );

    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(/JTAG\/scan|clock\/power gate|atomics\/LRSC|MESI coherence|NoC router|timer\/IRQ|page-table walk|mul\/div unit/i);
    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/JTAG\/scan|MESI|NoC|atomics\/LRSC|page-table walk|mul\/div/i);
  });
});
