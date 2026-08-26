import { describe, expect, it } from "vitest";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { t } from "./i18n";
import { livingLabsForWeakDomains } from "./domainLivingLabs";

const IDS = [
  "path.reed_muller",
  "path.bdd_ordering",
  "path.unate_covering",
  "path.consensus_theorem",
  "path.unit_interval_ber",
  "path.vmin_shmoo",
  "path.transition_path_delay_fault",
  "path.mesif_token",
  "path.nvlink_scaleup",
  "path.plesiochronous_link",
  "path.fext_next",
  "path.cfet_self_heat",
] as const;

describe("boolean depth + empty-endgame softlock handoff", () => {
  it("boolean/systems items grade; free-play copy names Support FAQ; boolean prefs dense", () => {
    for (const id of IDS) {
      const item = pathQuizItemByBankId(id);
      expect(item, id).toBeTruthy();
      expect(item!.prompt, id).toMatch(/Living Device/i);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const draw = generatePathQuiz(80, 80);
    const counts: Record<string, number> = {};
    for (const item of draw) {
      counts[item.domainId] = (counts[item.domainId] || 0) + 1;
    }
    expect(counts.boolean_algebra ?? 0).toBeGreaterThanOrEqual(1);
    expect(counts.digital_abstraction ?? 0).toBeGreaterThanOrEqual(1);
    expect(counts.combinational_hdl ?? 0).toBeGreaterThanOrEqual(1);
    expect(counts.computer_org ?? 0).toBeGreaterThanOrEqual(1);
    expect(counts.interconnect ?? 0).toBeGreaterThanOrEqual(1);
    expect(counts.cmos ?? 0).toBeGreaterThanOrEqual(1);

    expect(t("studio.freePlayHint", "en")).toMatch(/^Law:/);
    expect(t("studio.freePlayHint", "en")).toMatch(/Support FAQ|softlock/i);
    expect(t("studio.freePlayHint", "pt-BR")).toMatch(/^Lei:/);
    expect(t("studio.freePlayHint", "pt-BR")).toMatch(/FAQ de Suporte|trava|softlock/i);
    expect(t("toast.spineComplete", "en")).toMatch(/Support FAQ|softlock/i);
    expect(t("toast.stageClearedSpine", "en")).toMatch(/Support FAQ|softlock|Living Device/i);
    expect(t("home.blank", "en")).toMatch(/Support FAQ|softlock/i);

    expect(livingLabsForWeakDomains(["boolean_algebra"], 3).length).toBeGreaterThanOrEqual(3);

    const sample = pathQuizItemByBankId("path.consensus_theorem");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "consensus theorem xy + x'z implies yz and helps remove static-1 hazards in a cover",
      ).ok,
    ).toBe(true);
  });
});
