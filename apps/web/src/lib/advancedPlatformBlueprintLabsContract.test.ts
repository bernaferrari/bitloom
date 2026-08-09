import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { specialtyElectivesForWeakDomains, specialtyElectiveIdsForDomain, livingLabsForWeakDomains } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachCtaLabel, coachTitleLabel } from "./coachCta";
import { gate2TransferCatalog } from "./supportFaq";

const IDS = [
  "sf.virtio-queue",
  "sf.sha-trng",
  "sf.gpio-pinmux",
  "sf.sg-dma",
  "sf.cxl-link",
  "sf.hbm-stack",
  "sf.ucie-die",
  "sf.i3c-bus",
] as const;

describe("advanced platform blueprint living labs", () => {
  it("desks + electives + chrome cover virtio/CXL/HBM/UCIe glue", () => {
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
    expect(specialtyElectiveIdsForDomain("computer_org")).toEqual(
      expect.arrayContaining(["sf.virtio-queue", "sf.sha-trng", "sf.sg-dma"]),
    );
    expect(specialtyElectiveIdsForDomain("digital_abstraction")).toContain(
      "sf.gpio-pinmux",
    );
    expect(specialtyElectiveIdsForDomain("memory_systems")).toEqual(
      expect.arrayContaining(["sf.cxl-link", "sf.hbm-stack"]),
    );
    const ic = specialtyElectiveIdsForDomain("interconnect");
    expect(ic).toContain("sf.ucie-die");
    expect(ic).toContain("sf.i3c-bus");
    const live = livingLabsForWeakDomains(["memory_systems"], 5).map((l) => l.missionId);
    expect(live.some((id) => /tag-hit|cache-hit|mem-bit|regfile|rom|ready-valid|handshake/.test(id))).toBe(
      true,
    );

    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(/virtio queue|SHA\/TRNG|GPIO\/pinmux|scatter-gather DMA|CXL link|HBM stack|UCIe die-to-die|I3C bus/i);
    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store.length).toBeGreaterThan(500);
    expect(store).toMatch(/Signal Foundry|Living Device/i);
  });
});
