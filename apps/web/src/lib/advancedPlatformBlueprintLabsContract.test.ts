import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { specialtyElectiveIdsForDomain, livingLabsForWeakDomains } from "./domainLivingLabs";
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

const TIP_CONCEPTS = [
  /virtio|ring/i,
  /SHA|TRNG|entropy/i,
  /GPIO|pinmux/i,
  /scatter|DMA/i,
  /CXL/i,
  /HBM/i,
  /UCIe/i,
  /I3C/i,
] as const;

describe("advanced platform blueprint living labs", () => {
  it("desks + electives + chrome cover virtio/CXL/HBM/UCIe glue", () => {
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
    expect(specialtyElectiveIdsForDomain("computer_org")).toEqual(
      expect.arrayContaining(["sf.virtio-queue", "sf.sha-trng", "sf.sg-dma"]),
    );
    expect(specialtyElectiveIdsForDomain("digital_abstraction")).toContain("sf.gpio-pinmux");
    expect(specialtyElectiveIdsForDomain("memory_systems")).toEqual(
      expect.arrayContaining(["sf.cxl-link", "sf.hbm-stack"]),
    );
    const ic = specialtyElectiveIdsForDomain("interconnect");
    expect(ic).toContain("sf.ucie-die");
    expect(ic).toContain("sf.i3c-bus");
    const live = livingLabsForWeakDomains(["memory_systems"], 5).map((l) => l.missionId);
    expect(
      live.some((id) => /tag-hit|cache-hit|mem-bit|regfile|rom|ready-valid|handshake/.test(id)),
    ).toBe(true);
    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(
      /virtio queue|SHA\/TRNG|GPIO\/pinmux|scatter-gather DMA|CXL link|HBM stack|UCIe die-to-die|I3C bus/i,
    );
  });
});
