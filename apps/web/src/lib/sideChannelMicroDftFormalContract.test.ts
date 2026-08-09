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
  "sf.spectre-fence",
  "sf.rowhammer-trr",
  "sf.btb-ras",
  "sf.cdc-reconverge",
  "sf.mbist-patterns",
  "sf.boundary-scan",
  "sf.ic3-pdr",
  "sf.cxl-mem",
] as const;

const BANKS = [
  "path.spectre_fence",
  "path.rowhammer_trr",
  "path.btb_ras",
  "path.cdc_reconverge",
  "path.mbist_patterns",
  "path.boundary_scan",
  "path.ic3_pdr",
  "path.cxl_mem",
] as const;

describe("side-channel / micro / CDC / DFT / formal desks", () => {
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
    expect(specialtyElectiveIdsForDomain("microarchitecture")).toEqual(
      expect.arrayContaining(["sf.spectre-fence", "sf.btb-ras"]),
    );
    expect(specialtyElectiveIdsForDomain("memory_systems")).toEqual(
      expect.arrayContaining(["sf.rowhammer-trr", "sf.mbist-patterns"]),
    );
    expect(specialtyElectiveIdsForDomain("sequential_timing")).toEqual(
      expect.arrayContaining(["sf.cdc-reconverge", "sf.boundary-scan"]),
    );
    expect(specialtyElectiveIdsForDomain("combinational_hdl")).toContain("sf.ic3-pdr");
    expect(specialtyElectiveIdsForDomain("interconnect")).toContain("sf.cxl-mem");

    const quiz = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    const cov = new Set(quizPromptCoverageIds());
    for (const bank of BANKS) {
      expect(quiz, bank).toMatch(new RegExp(`bankId:\\s*"${bank}"`));
      expect(cov.has(bank), bank).toBe(true);
      expect(quizPromptCopy({ bankId: bank, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    expect(gate2TransferCatalog("en")).toMatch(/Spectre|Rowhammer|BTB\/RAS|CDC reconvergence|MBIST|boundary scan|IC3\/PDR|CXL\.mem/i);
    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store.length).toBeGreaterThan(500);
    expect(store).toMatch(/Signal Foundry|Living Device/i);
  });
});
