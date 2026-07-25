import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { achievementsForMission } from "./achievements";
import { specialtyElectiveIdsForDomain } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachTitleLabel } from "./coachCta";
import { gate2TransferCatalog } from "./supportFaq";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const IDS = [
  "sf.riscv-pmp",
  "sf.sv39-walk",
  "sf.rvv-vector",
  "sf.debug-module",
  "sf.chisel-hdl",
  "sf.raid-levels",
  "sf.sbom-supply",
  "sf.wifi-ble-mac",
] as const;

describe("RISC-V systems + wireless/RAID/Chisel/SBOM desks", () => {
  it("labs grade with Living Device laws, electives, path banks, store chrome", () => {
    for (const id of IDS) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id);
      expect(cap, id).toBeTruthy();
      expect(cap!.scaffold, id).toBe("blueprint");
      expect(cap!.goal, id).toMatch(/^Law:/);
      expect(notTipForMission(id, "en")?.blurb, id).toMatch(/Living Device/);
      expect(notTipForMission(id, "pt-BR")?.blurb, id).toMatch(/Dispositivo Vivo/);
      expect(coachTitleLabel(id, "en").length, id).toBeGreaterThan(4);
      expect(achievementsForMission(id).length, id).toBeGreaterThan(0);
    }
    expect(specialtyElectiveIdsForDomain("computer_org")).toEqual(
      expect.arrayContaining(["sf.riscv-pmp", "sf.debug-module", "sf.sbom-supply"]),
    );
    expect(specialtyElectiveIdsForDomain("memory_systems")).toEqual(
      expect.arrayContaining(["sf.sv39-walk", "sf.raid-levels"]),
    );
    expect(specialtyElectiveIdsForDomain("microarchitecture")).toContain("sf.rvv-vector");
    expect(specialtyElectiveIdsForDomain("combinational_hdl")).toContain("sf.chisel-hdl");
    expect(specialtyElectiveIdsForDomain("interconnect")).toContain("sf.wifi-ble-mac");

    const quiz = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const bank of [
      "path.riscv_pmp",
      "path.sv39_walk",
      "path.rvv_vector",
      "path.debug_module",
      "path.chisel_hdl",
      "path.raid_levels",
      "path.sbom_supply",
      "path.wifi_ble_mac",
    ]) {
      expect(quiz, bank).toMatch(new RegExp(`bankId:\\s*"${bank}"`));
    }
    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(/RISC-V PMP|Sv39|RVV|debug module|Chisel|RAID|SBOM|Wi-Fi\/BLE/i);
    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/PMP|Sv39|RVV|debug module|Chisel|RAID|SBOM|Wi-Fi\/BLE/i);
  });
});
