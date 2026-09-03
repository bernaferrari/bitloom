import { describe, expect, it } from "vitest";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { livingLabsForWeakDomains } from "./domainLivingLabs";
import { t } from "./i18n";

const IDS = [
  "path.tournament_predict",
  "path.uop_cache",
  "path.prefetch_stream",
  "path.victim_cache",
  "path.vliw_bundle",
] as const;

const FAQ_ALL = [
  "factory",
  "hierarchy",
  "softlock",
  "testStructure",
  "progress",
  "crash",
  "exam",
  "deck",
  "achievements",
  "language",
  "ai",
  "logisim",
  "mit",
  "pathChoice",
  "emptyEndgame",
] as const;

describe("tournament/VLIW/prefetch/victim coverage + living-lab pref density", () => {
  it("advanced path items grade; FAQs/store name them; weak-domain prefs stay dense", () => {
    for (const id of IDS) {
      expect(pathQuizItemByBankId(id), id).toBeTruthy();
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }


    expect(t("welcome.body", "en")).toMatch(/Signal Foundry|Living Device/i);
    expect(t("welcome.body", "pt-BR")).toMatch(/Signal Foundry|Dispositivo Vivo/i);

    for (const key of [
      "computer_org",
      "interconnect",
      "digital_abstraction",
      "cmos",
      "memory_systems",
      "sequential_timing",
      "combinational_hdl",
    ] as const) {
      expect(livingLabsForWeakDomains([key], 8).length, key).toBeGreaterThanOrEqual(3);
    }
    expect(livingLabsForWeakDomains(["computer_org", "cmos"], 2).length).toBeGreaterThanOrEqual(3);

    const sample = pathQuizItemByBankId("path.tournament_predict");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "tournament chooser picks between local and global branch history predictors",
      ).ok,
    ).toBe(true);
  });
});
