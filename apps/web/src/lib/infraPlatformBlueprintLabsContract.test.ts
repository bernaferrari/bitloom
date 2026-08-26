import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { specialtyElectiveIdsForDomain } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachCtaLabel, coachTitleLabel } from "./coachCta";
import { achievementsForMission } from "./achievements";
import { gate2TransferCatalog } from "./supportFaq";
import { t } from "./i18n";

const IDS = [
  "sf.ethernet-mac",
  "sf.dram-ctrl",
  "sf.serdes-cdr",
  "sf.tpm-puf",
  "sf.nvme-queue",
  "sf.linker-elf",
  "sf.hypervisor-vm",
  "sf.frac-pll",
] as const;

describe("infra platform blueprint living labs + achievement mapping", () => {
  it("desks grade; electives reach them; Steam achievement map stays non-empty", () => {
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
      expect(achievementsForMission(id).length, id).toBeGreaterThan(0);
    }
    expect(specialtyElectiveIdsForDomain("interconnect")).toContain("sf.ethernet-mac");
    expect(specialtyElectiveIdsForDomain("memory_systems")).toContain("sf.dram-ctrl");
    expect(specialtyElectiveIdsForDomain("computer_org")).toEqual(
      expect.arrayContaining(["sf.tpm-puf", "sf.nvme-queue", "sf.hypervisor-vm"]),
    );
    expect(specialtyElectiveIdsForDomain("combinational_hdl")).toContain("sf.linker-elf");
    expect(specialtyElectiveIdsForDomain("digital_abstraction")).toContain("sf.frac-pll");

    for (const id of [
      "sf.virtio-queue",
      "sf.mesi-coherence",
      "sf.usb-device",
      "sf.hazard-forward",
    ]) {
      expect(achievementsForMission(id).length, id).toBeGreaterThan(0);
    }

    expect(gate2TransferCatalog("en")).toMatch(
      /Ethernet MAC|DRAM controller|SerDes\/CDR|TPM\/PUF|NVMe queues|linker\/ELF|hypervisor VM|fractional PLL/i,
    );
    expect(t("welcome.body", "en")).toMatch(/Signal Foundry|Living Device/i);
  });
});
