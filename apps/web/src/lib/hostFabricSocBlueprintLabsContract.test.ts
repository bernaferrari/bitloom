import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { specialtyElectiveIdsForDomain, livingLabsForWeakDomains } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachCtaLabel, coachTitleLabel } from "./coachCta";
import { gate2TransferCatalog } from "./supportFaq";
import { t } from "./i18n";

const IDS = [
  "sf.usb-device",
  "sf.pcie-link",
  "sf.secure-boot",
  "sf.crypto-aes",
  "sf.iommu-map",
  "sf.fpu-pipe",
  "sf.sd-emmc",
  "sf.hdmi-link",
] as const;

const TIP_CONCEPTS = [
  /USB/i,
  /PCIe/i,
  /secure|boot/i,
  /AES|crypto/i,
  /IOMMU/i,
  /FPU/i,
  /SD|eMMC/i,
  /HDMI|display/i,
] as const;

describe("host-fabric/SoC blueprint living labs", () => {
  it("desks + electives + chrome cover USB/PCIe/secure-boot/IOMMU glue", () => {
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
    expect(ic).toContain("sf.usb-device");
    expect(ic).toContain("sf.pcie-link");
    expect(specialtyElectiveIdsForDomain("computer_org")).toEqual(
      expect.arrayContaining(["sf.secure-boot", "sf.crypto-aes"]),
    );
    expect(specialtyElectiveIdsForDomain("memory_systems")).toContain("sf.iommu-map");
    expect(specialtyElectiveIdsForDomain("microarchitecture")).toContain("sf.fpu-pipe");
    const live = livingLabsForWeakDomains(["interconnect"], 5).map((l) => l.missionId);
    expect(live.some((id) => /ready-valid|handshake|uart|tri-state|open-drain|spi/.test(id))).toBe(
      true,
    );

    expect(t("chrome.controllerTipSupport", "en")).toMatch(/^Law:/);
    expect(t("chrome.controllerTipSupport", "pt-BR")).toMatch(/^Lei:/);

    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(
      /USB device|PCIe link|secure boot|AES crypto|IOMMU map|FPU pipe|SD\/eMMC|HDMI link/i,
    );
    expect(t("welcome.title", "en")).toMatch(/Build.+working circuit/i);
    expect(t("welcome.body", "en")).toMatch(/Signal Foundry|Living Device|Make Chip/i);
  });
});
