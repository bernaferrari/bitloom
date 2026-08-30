import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { achievementsForMission } from "./achievements";
import { specialtyElectiveIdsForDomain } from "./domainLivingLabs";
import { notTipForMission } from "./notTip";
import { coachTitleLabel } from "./coachCta";
import { gate2TransferCatalog } from "./supportFaq";
import { quizPromptCopy, quizPromptCoverageIds } from "./quizCopy";
import { pathQuizItemByBankId } from "./quiz2Bank";

const IDS = [
  "sf.apb-bridge",
  "sf.wishbone-classic",
  "sf.flash-ftl",
  "sf.rpmb-auth",
  "sf.store-buffer",
  "sf.fault-inject",
  "sf.ddr5-train",
  "sf.ucie-retimer",
] as const;

const TIP_CONCEPTS = [
  /APB/i,
  /Wishbone/i,
  /flash|FTL/i,
  /RPMB/i,
  /store|buffer/i,
  /fault|inject/i,
  /DDR5/i,
  /UCIe|retimer/i,
] as const;

const BANKS = [
  "path.apb_bridge",
  "path.wishbone_classic",
  "path.flash_ftl",
  "path.rpmb_auth",
  "path.store_buffer",
  "path.fault_inject",
  "path.ddr5_train",
  "path.ucie_retimer",
] as const;

describe("bus / storage / security bring-up desks", () => {
  it("labs, electives, path banks, i18n, store chrome grade", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
    for (const [index, id] of IDS.entries()) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id);
      const tipEn = notTipForMission(id, "en");
      const tipPt = notTipForMission(id, "pt-BR");
      expect(cap, id).toBeTruthy();
      expect(cap!.scaffold, id).toBe("blueprint");
      expect(cap!.goal, id).toMatch(/^Law:/);
      expect(`${tipEn?.title} ${tipEn?.goal} ${tipEn?.truth} ${tipEn?.blurb}`, id).toMatch(
        TIP_CONCEPTS[index]!,
      );
      expect(tipEn?.blurb, id).toMatch(/board/i);
      expect(tipPt?.blurb, id).toMatch(/placa/i);
      expect(tipPt?.blurb, id).not.toBe(tipEn?.blurb);
      expect(coachTitleLabel(id, "en").length, id).toBeGreaterThan(4);
      expect(achievementsForMission(id).length, id).toBeGreaterThan(0);
    }
    expect(specialtyElectiveIdsForDomain("interconnect")).toEqual(
      expect.arrayContaining(["sf.apb-bridge", "sf.wishbone-classic", "sf.ucie-retimer"]),
    );
    expect(specialtyElectiveIdsForDomain("memory_systems")).toEqual(
      expect.arrayContaining(["sf.flash-ftl", "sf.ddr5-train"]),
    );
    expect(specialtyElectiveIdsForDomain("computer_org")).toEqual(
      expect.arrayContaining(["sf.rpmb-auth", "sf.fault-inject"]),
    );
    expect(specialtyElectiveIdsForDomain("microarchitecture")).toContain("sf.store-buffer");

    const cov = new Set(quizPromptCoverageIds());
    for (const bank of BANKS) {
      expect(pathQuizItemByBankId(bank), bank).toBeTruthy();
      expect(cov.has(bank), bank).toBe(true);
      expect(quizPromptCopy({ bankId: bank, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    expect(gate2TransferCatalog("en")).toMatch(
      /APB|Wishbone|FTL|RPMB|store buffer|fault injection|DDR5|UCIe/i,
    );
  });
});
