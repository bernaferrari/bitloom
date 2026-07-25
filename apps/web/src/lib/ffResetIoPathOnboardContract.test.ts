import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {supportFaqItems, gate2TransferCatalog} from "./supportFaq";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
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
    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    const DEPTH_FAQ = new Set(["mit", "pathChoice", "exam", "emptyEndgame", "factory"] as const);
    for (const id of IDS) {
      expect(src, id).toMatch(new RegExp(`bankId:\\s*"${id}"`));
      expect(src.slice(Math.max(0, src.indexOf(id) - 40), src.indexOf(id) + 420), id).toMatch(
        /Living Device/,
      );
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const counts: Record<string, number> = {};
    for (const m of src.matchAll(/domainId:\s*"([^"]+)"/g)) counts[m[1]] = (counts[m[1]] || 0) + 1;
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(20);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(19);
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(17);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(14);
    expect(counts.computer_org).toBeGreaterThanOrEqual(30);
    expect(counts.fsm).toBeGreaterThanOrEqual(13);

    for (const id of ["mit", "softlock", "factory"] as const) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      expect((en.match(/Gate-2 transfer catalog/gi) || []).length, id).toBe(1);
      expect(en.length, id).toBeLessThan(14000);
      if (id === "softlock") {
        expect(en, id).toMatch(/Gate-2 transfer catalog lives on the MIT topics|Gate-2 transfer catalog lives under/i);
        expect(gate2TransferCatalog("en")).toMatch(
          /JK\/T|async\/sync reset|watchdog|trap vector|seven-segment|sign-magnitude|open-collector|thermometer/i,
        );
      } else {
        expect(en, id).toMatch(/Gate-2 transfer catalog lives|Depth themes/i);
      expect(gate2TransferCatalog("en"), id).toMatch(/JK\/T|async\/sync reset|watchdog|trap vector|seven-segment|sign-magnitude|open-collector|thermometer/i,
        );
      }
    }

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/JK\/T|watchdog|trap vector|seven-segment|sign-magnitude|open-collector|thermometer/i);

    const blurbs = ONBOARD_STEPS.map((s) => s.blurb).join("\n");
    expect(blurbs).toMatch(/Living Device/);
    expect(blurbs).toMatch(/softlock/i);
    expect(blurbs).toMatch(/Support FAQ/);
    expect(ONBOARD_STEPS.every((s) => s.blurb.startsWith("Law:"))).toBe(true);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [4, 14, 24, 34, 44, 54, 74, 94, 114, 134, 154, 184, 214, 244, 274]) {
      sample = generatePathQuiz(seed, 200).find((i) => i.bankId === "path.async_sync_reset");
      if (sample) break;
    }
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
