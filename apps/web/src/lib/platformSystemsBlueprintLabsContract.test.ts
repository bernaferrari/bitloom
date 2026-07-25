import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { specialtyElectivesForWeakDomains, livingLabsForWeakDomains } from "./domainLivingLabs";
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

describe("platform/systems blueprint living labs", () => {
  it("desks + electives + chrome cover VGA/CDC/ECC/hazard/DMA glue", () => {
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
    expect(specialtyElectivesForWeakDomains(["sequential_timing"], 10).map((l) => l.missionId)).toEqual(
      expect.arrayContaining(["sf.reset-cdc"]),
    );
    expect(specialtyElectivesForWeakDomains(["interconnect"], 10).map((l) => l.missionId)).toContain(
      "sf.sync-fifo-arb",
    );
    expect(specialtyElectivesForWeakDomains(["memory_systems"], 10).map((l) => l.missionId)).toContain(
      "sf.ecc-hamming",
    );
    expect(specialtyElectivesForWeakDomains(["microarchitecture"], 10).map((l) => l.missionId)).toContain(
      "sf.hazard-forward",
    );
    expect(specialtyElectivesForWeakDomains(["computer_org"], 10).map((l) => l.missionId)).toContain("sf.dma-bus");
    expect(specialtyElectivesForWeakDomains(["digital_abstraction"], 10).map((l) => l.missionId)).toContain(
      "sf.pll-adc",
    );
    const memLive = livingLabsForWeakDomains(["memory_systems"], 5).map((l) => l.missionId);
    expect(memLive.some((id) => /tag-hit|cache-hit|mem-bit|regfile|rom|ready-valid|handshake/.test(id))).toBe(
      true,
    );

    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(/VGA\/PS\/2|reset\/CDC|sync FIFO\/arbiter|ECC Hamming|hazard\/forward|DMA\/bus|PLL\/ADC|scoreboard\/CSR/i);
    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/VGA\/PS\/2|reset\/CDC|ECC|hazard\/forward|DMA\/bus|PLL\/ADC/i);
  });
});
