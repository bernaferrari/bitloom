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
  "sf.mesi-protocol",
  "sf.directory-coher",
  "sf.noc-qos",
  "sf.tilelink-uh",
  "sf.serdes-eq",
  "sf.link-retry",
  "sf.axi-stream",
  "sf.dll-deskew",
] as const;

const BANKS = [
  "path.mesi_protocol",
  "path.directory_coher",
  "path.noc_qos",
  "path.tilelink_uh",
  "path.serdes_eq",
  "path.link_retry",
  "path.axi_stream",
  "path.dll_deskew",
] as const;

describe("coherence / fabric / link desks", () => {
  it("labs, electives, path banks, i18n, store chrome grade", () => {
    expect(SIGNAL_FOUNDRY.every((c) => c && c.id)).toBe(true);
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
      expect.arrayContaining(["sf.mesi-protocol", "sf.directory-coher"]),
    );
    expect(specialtyElectiveIdsForDomain("interconnect")).toEqual(
      expect.arrayContaining([
        "sf.noc-qos",
        "sf.tilelink-uh",
        "sf.serdes-eq",
        "sf.link-retry",
        "sf.axi-stream",
      ]),
    );
    expect(specialtyElectiveIdsForDomain("sequential_timing")).toContain("sf.dll-deskew");

    const quiz = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    const cov = new Set(quizPromptCoverageIds());
    for (const bank of BANKS) {
      expect(quiz, bank).toMatch(new RegExp(`bankId:\\s*"${bank}"`));
      expect(cov.has(bank), bank).toBe(true);
      expect(quizPromptCopy({ bankId: bank, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    expect(gate2TransferCatalog("en")).toMatch(/MESI|directory coherence|NoC QoS|TileLink|SerDes EQ|link retry|AXI-Stream|DLL deskew/i);
    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/MESI|directory|NoC|TileLink|SerDes|retry|AXI-Stream|DLL/i);
  });
});
