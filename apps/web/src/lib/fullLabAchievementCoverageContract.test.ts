import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { achievementsForMission } from "./achievements";
import { specialtyElectiveIdsForDomain } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachTitleLabel } from "./coachCta";
import { gate2TransferCatalog } from "./supportFaq";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const SIGNOFF = [
  "sf.equiv-lec",
  "sf.sta-signoff",
  "sf.k-induction",
  "sf.em-ir-drop",
  "sf.devicetree-zephyr",
  "sf.rust-embedded-rt",
  "sf.atpg-patterns",
  "sf.advanced-packaging",
  "sf.riscv-pmp",
  "sf.sv39-walk",
  "sf.rvv-vector",
  "sf.debug-module",
  "sf.chisel-hdl",
  "sf.raid-levels",
  "sf.sbom-supply",
  "sf.wifi-ble-mac",
  "sf.spectre-fence",
  "sf.rowhammer-trr",
  "sf.btb-ras",
  "sf.cdc-reconverge",
  "sf.mbist-patterns",
  "sf.boundary-scan",
  "sf.ic3-pdr",
  "sf.cxl-mem",
  "sf.tlb-shootdown",
  "sf.lsq-store-fwd",
  "sf.iommu-translate",
  "sf.tee-enclave",
  "sf.amba-chi",
  "sf.microcode-seq",
  "sf.chipkill-ecc",
  "sf.retention-ff",
  "sf.mesi-protocol",
  "sf.directory-coher",
  "sf.noc-qos",
  "sf.tilelink-uh",
  "sf.serdes-eq",
  "sf.link-retry",
  "sf.axi-stream",
  "sf.dll-deskew",
  "sf.apb-bridge",
  "sf.wishbone-classic",
  "sf.flash-ftl",
  "sf.rpmb-auth",
  "sf.store-buffer",
  "sf.fault-inject",
  "sf.ddr5-train",
  "sf.ucie-retimer",
] as const;

describe("full lab Steam achievement coverage + signoff desks", () => {
  it("every foundry lab maps to ≥1 achievement; signoff desks grade", () => {
    // CMOS inspect labs intentionally grant on forge-open, not structure clear.
    const allowEmpty = new Set(["sf.cmos-inv", "sf.cmos-nand"]);
    const empty: string[] = [];
    for (const cap of SIGNAL_FOUNDRY) {
      if (allowEmpty.has(cap.id)) continue;
      if (achievementsForMission(cap.id).length === 0) empty.push(cap.id);
    }
    expect(empty, `unmapped: ${empty.join(",")}`).toEqual([]);

    for (const id of SIGNOFF) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id);
      expect(cap, id).toBeTruthy();
      expect(cap!.scaffold, id).toBe("blueprint");
      expect(cap!.goal, id).toMatch(/^Law:/);
      expect(notTipForMission(id, "en")?.blurb, id).toMatch(/Living Device/);
      expect(notTipForMission(id, "pt-BR")?.blurb, id).toMatch(/Dispositivo Vivo/);
      expect(coachTitleLabel(id, "en").length, id).toBeGreaterThan(4);
      expect(achievementsForMission(id).length, id).toBeGreaterThan(0);
    }
    expect(specialtyElectiveIdsForDomain("combinational_hdl")).toEqual(
      expect.arrayContaining(["sf.equiv-lec", "sf.k-induction"]),
    );
    expect(specialtyElectiveIdsForDomain("sequential_timing")).toEqual(
      expect.arrayContaining(["sf.sta-signoff", "sf.atpg-patterns"]),
    );
    expect(specialtyElectiveIdsForDomain("cmos")).toContain("sf.em-ir-drop");
    expect(specialtyElectiveIdsForDomain("computer_org")).toEqual(
      expect.arrayContaining(["sf.devicetree-zephyr", "sf.rust-embedded-rt"]),
    );
    expect(specialtyElectiveIdsForDomain("interconnect")).toContain("sf.advanced-packaging");

    const cat = gate2TransferCatalog("en");
    expect(cat).toMatch(/equivalence LEC|STA signoff|k-induction|EM\/IR drop|devicetree\/Zephyr|Rust embedded RT|ATPG patterns|advanced packaging/i);
    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/LEC|STA signoff|k-induction|EM\/IR|devicetree|Rust RT|ATPG|packaging/i);
  });
});
