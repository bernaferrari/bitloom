import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { specialtyElectiveIdsForDomain, livingLabsForWeakDomains } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachCtaLabel, coachTitleLabel } from "./coachCta";
import { gate2TransferCatalog } from "./supportFaq";
import { t } from "./i18n";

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

const TIP_CONCEPTS = [
  /JTAG|scan|DFT/i,
  /clock|power|gating/i,
  /atomic|LR\/SC/i,
  /MESI|coherence/i,
  /NoC|router/i,
  /timer|IRQ/i,
  /page|walk/i,
  /mul|div/i,
] as const;

describe("verification/systems blueprint living labs", () => {
  it("desks + electives + chrome cover JTAG/MESI/NoC/atomics glue", () => {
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
    expect(specialtyElectiveIdsForDomain("sequential_timing")).toContain("sf.jtag-scan");
    expect(specialtyElectiveIdsForDomain("cmos")).toContain("sf.clock-power-gate");
    expect(specialtyElectiveIdsForDomain("computer_org")).toContain("sf.atomics-lrsc");
    expect(specialtyElectiveIdsForDomain("memory_systems")).toContain("sf.mesi-coherence");
    expect(specialtyElectiveIdsForDomain("interconnect")).toContain("sf.noc-router");
    expect(specialtyElectiveIdsForDomain("microarchitecture")).toContain("sf.muldiv-unit");
    const memLive = livingLabsForWeakDomains(["memory_systems"], 5).map((l) => l.missionId);
    expect(
      memLive.some((id) => /tag-hit|cache-hit|mem-bit|regfile|rom|ready-valid|handshake/.test(id)),
    ).toBe(true);

    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(
      /JTAG\/scan|clock\/power gate|atomics\/LRSC|MESI coherence|NoC router|timer\/IRQ|page-table walk|mul\/div unit/i,
    );
    expect(t("welcome.body", "en")).toMatch(/Signal Foundry|Living Device|Make Chip/i);
  });
});
