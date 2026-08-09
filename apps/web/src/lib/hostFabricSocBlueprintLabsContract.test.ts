import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { specialtyElectivesForWeakDomains, specialtyElectiveIdsForDomain, livingLabsForWeakDomains } from "./domainLivingLabs";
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

describe("host-fabric/SoC blueprint living labs", () => {
  it("desks + electives + chrome cover USB/PCIe/secure-boot/IOMMU glue", () => {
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
    const ic = specialtyElectiveIdsForDomain("interconnect");
    expect(ic).toContain("sf.usb-device");
    expect(ic).toContain("sf.pcie-link");
    expect(specialtyElectiveIdsForDomain("computer_org")).toEqual(
      expect.arrayContaining(["sf.secure-boot", "sf.crypto-aes"]),
    );
    expect(specialtyElectiveIdsForDomain("memory_systems")).toContain(
      "sf.iommu-map",
    );
    expect(specialtyElectiveIdsForDomain("microarchitecture")).toContain(
      "sf.fpu-pipe",
    );
    const live = livingLabsForWeakDomains(["interconnect"], 5).map((l) => l.missionId);
    expect(live.some((id) => /ready-valid|handshake|uart|tri-state|open-drain|spi/.test(id))).toBe(true);

    expect(t("chrome.controllerTipSupport", "en")).toMatch(/^Law:/);
    expect(t("chrome.controllerTipSupport", "pt-BR")).toMatch(/^Lei:/);

    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(/USB device|PCIe link|secure boot|AES crypto|IOMMU map|FPU pipe|SD\/eMMC|HDMI link/i);
    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store.length).toBeGreaterThan(500);
    expect(store).toMatch(/Signal Foundry|Living Device/i);
  });
});
