import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import {
  specialtyElectivesForWeakDomains,
  specialtyElectiveIdsForDomain,
  livingLabsForWeakDomains,
} from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachCtaLabel, coachTitleLabel } from "./coachCta";
import { gate2TransferCatalog } from "./supportFaq";

const IDS = [
  "sf.vga-ps2",
  "sf.reset-cdc",
  "sf.sync-fifo-arb",
  "sf.ecc-hamming",
  "sf.hazard-forward",
  "sf.dma-bus",
  "sf.pll-adc",
  "sf.scoreboard-csr",
] as const;

const TIP_CONCEPTS = [
  /VGA|PS\/2|I\/O/i,
  /reset|CDC/i,
  /FIFO|arbiter/i,
  /ECC|Hamming/i,
  /hazard|forward/i,
  /DMA|bus/i,
  /PLL|ADC/i,
  /scoreboard|CSR/i,
] as const;

describe("platform/systems blueprint living labs", () => {
  it("desks + electives + chrome cover VGA/CDC/ECC/hazard/DMA glue", () => {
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
    expect(specialtyElectiveIdsForDomain("sequential_timing")).toEqual(
      expect.arrayContaining(["sf.reset-cdc"]),
    );
    expect(specialtyElectiveIdsForDomain("interconnect")).toContain("sf.sync-fifo-arb");
    expect(specialtyElectiveIdsForDomain("memory_systems")).toContain("sf.ecc-hamming");
    expect(specialtyElectiveIdsForDomain("microarchitecture")).toContain("sf.hazard-forward");
    expect(specialtyElectiveIdsForDomain("computer_org")).toContain("sf.dma-bus");
    expect(specialtyElectiveIdsForDomain("digital_abstraction")).toContain("sf.pll-adc");
    const memLive = livingLabsForWeakDomains(["memory_systems"], 5).map((l) => l.missionId);
    expect(
      memLive.some((id) => /tag-hit|cache-hit|mem-bit|regfile|rom|ready-valid|handshake/.test(id)),
    ).toBe(true);

    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(
      /VGA\/PS\/2|reset\/CDC|sync FIFO\/arbiter|ECC Hamming|hazard\/forward|DMA\/bus|PLL\/ADC|scoreboard\/CSR/i,
    );
  });
});
