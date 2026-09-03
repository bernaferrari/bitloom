import { describe, expect, it } from "vitest";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { ONBOARD_STEPS } from "./onboardingChecklist";

const IDS = [
  "path.jk_t_flipflop",
  "path.async_sync_reset",
  "path.edge_vs_level",
  "path.reset_synchronizer",
  "path.restoring_divider",
  "path.seven_segment",
  "path.sign_magnitude",
  "path.saturation_arith",
  "path.open_collector_wired_or",
  "path.watchdog_nmi",
  "path.trap_vector_mret",
  "path.thermometer_code",
] as const;

describe("FF/reset/IO path depth + onboard softlock tip", () => {
  it("items grade; catalog+store name them; onboard mentions softlock/Support FAQ", () => {
    for (const id of IDS) {
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const blurbs = ONBOARD_STEPS.map((s) => s.blurb).join("\n");
    expect(blurbs).toMatch(/Living Device/);
    expect(blurbs).toMatch(/softlock/i);
    expect(blurbs).toMatch(/Support FAQ/);
    expect(ONBOARD_STEPS.every((s) => s.blurb.startsWith("Law:"))).toBe(true);
    const sample = pathQuizItemByBankId("path.async_sync_reset");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "async reset is immediate; sync waits for clock; async release needs synchronizers",
      ).ok,
    ).toBe(true);
  });
});
