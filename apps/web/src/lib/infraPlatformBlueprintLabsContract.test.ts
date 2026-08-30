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

const TIP_CONCEPTS = [
  /Ethernet|MAC/i,
  /DRAM/i,
  /SerDes|CDR/i,
  /TPM|PUF/i,
  /NVMe/i,
  /linker|ELF/i,
  /hypervisor|VM/i,
  /PLL/i,
] as const;

describe("infra platform blueprint living labs + achievement mapping", () => {
  it("desks grade; electives reach them; Steam achievement map stays non-empty", () => {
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
