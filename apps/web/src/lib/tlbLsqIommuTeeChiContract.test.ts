import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { achievementsForMission } from "./achievements";
import { specialtyElectiveIdsForDomain } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachTitleLabel } from "./coachCta";
import { gate2TransferCatalog } from "./supportFaq";
import { quizPromptCopy, quizPromptCoverageIds } from "./quizCopy";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const IDS = [
  "sf.tlb-shootdown",
  "sf.lsq-store-fwd",
  "sf.iommu-translate",
  "sf.tee-enclave",
  "sf.amba-chi",
  "sf.microcode-seq",
  "sf.chipkill-ecc",
  "sf.retention-ff",
] as const;

const BANKS = [
  "path.tlb_shootdown",
  "path.lsq_store_fwd",
  "path.iommu_translate",
  "path.tee_enclave",
  "path.amba_chi",
  "path.microcode_seq",
  "path.chipkill_ecc",
  "path.retention_ff",
] as const;

describe("TLB/LSQ/IOMMU/TEE/CHI/microcode/chipkill/retention desks", () => {
  it("labs, electives, path banks, i18n, store chrome grade", () => {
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
    expect(specialtyElectiveIdsForDomain("memory_systems")).toEqual(
      expect.arrayContaining(["sf.tlb-shootdown", "sf.chipkill-ecc"]),
    );
    expect(specialtyElectiveIdsForDomain("microarchitecture")).toEqual(
      expect.arrayContaining(["sf.lsq-store-fwd", "sf.microcode-seq"]),
    );
    expect(specialtyElectiveIdsForDomain("computer_org")).toEqual(
      expect.arrayContaining(["sf.iommu-translate", "sf.tee-enclave"]),
    );
    expect(specialtyElectiveIdsForDomain("interconnect")).toContain("sf.amba-chi");
    expect(specialtyElectiveIdsForDomain("cmos")).toContain("sf.retention-ff");

    const quiz = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    const cov = new Set(quizPromptCoverageIds());
    for (const bank of BANKS) {
      expect(quiz, bank).toMatch(new RegExp(`bankId:\\s*"${bank}"`));
      expect(cov.has(bank), bank).toBe(true);
      expect(quizPromptCopy({ bankId: bank, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    expect(gate2TransferCatalog("en")).toMatch(/TLB shootdown|LSQ|IOMMU|TEE|AMBA CHI|microcode|chipkill|retention/i);
    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/TLB|LSQ|IOMMU|TEE|CHI|microcode|chipkill|retention/i);
  });
});
