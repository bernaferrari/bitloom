import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { specialtyElectivesForWeakDomains } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachCtaLabel, coachTitleLabel } from "./coachCta";
import { achievementsForMission } from "./achievements";
import { gate2TransferCatalog } from "./supportFaq";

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
    expect(specialtyElectivesForWeakDomains(["interconnect"], 12).map((l) => l.missionId)).toContain(
      "sf.ethernet-mac",
    );
    expect(specialtyElectivesForWeakDomains(["memory_systems"], 12).map((l) => l.missionId)).toContain(
      "sf.dram-ctrl",
    );
    expect(specialtyElectivesForWeakDomains(["computer_org"], 12).map((l) => l.missionId)).toEqual(
      expect.arrayContaining(["sf.tpm-puf", "sf.nvme-queue", "sf.hypervisor-vm"]),
    );
    expect(specialtyElectivesForWeakDomains(["combinational_hdl"], 12).map((l) => l.missionId)).toContain(
      "sf.linker-elf",
    );
    expect(specialtyElectivesForWeakDomains(["digital_abstraction"], 12).map((l) => l.missionId)).toContain(
      "sf.frac-pll",
    );

    // specialty spine labs also map (no silent empty Steam unlocks)
    for (const id of ["sf.virtio-queue", "sf.mesi-coherence", "sf.usb-device", "sf.hazard-forward"]) {
      expect(achievementsForMission(id).length, id).toBeGreaterThan(0);
    }

    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(/Ethernet MAC|DRAM controller|SerDes\/CDR|TPM\/PUF|NVMe queues|linker\/ELF|hypervisor VM|fractional PLL/i);
    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/Ethernet|DRAM|SerDes|TPM|NVMe|linker\/ELF|hypervisor|frac-PLL|PLL/i);
  });
});
