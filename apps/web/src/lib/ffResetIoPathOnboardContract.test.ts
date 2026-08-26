import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";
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
    for (const id of ["mit", "softlock", "factory"] as const) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      expect((en.match(/Gate-2 transfer catalog/gi) || []).length, id).toBe(1);
      expect(en.length, id).toBeLessThan(14000);
      if (id === "softlock") {
        expect(en, id).toMatch(
          /Gate-2 transfer catalog lives on the MIT topics|Gate-2 transfer catalog lives under/i,
        );
        expect(gate2TransferCatalog("en")).toMatch(
          /JK\/T|async\/sync reset|watchdog|trap vector|seven-segment|sign-magnitude|open-collector|thermometer/i,
        );
      } else {
        expect(en, id).toMatch(/Gate-2 transfer catalog lives|Depth themes/i);
        expect(gate2TransferCatalog("en"), id).toMatch(
          /JK\/T|async\/sync reset|watchdog|trap vector|seven-segment|sign-magnitude|open-collector|thermometer/i,
        );
      }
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
