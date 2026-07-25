import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { SOFTLOCK_STRANGER_LAW, SOFTLOCK_STRANGER_TIP } from "./softlockRecovery";
import { FIRST_HOUR_SOFTLOCK_TIP } from "./firstHour";

const IDS = [
  "path.fsm_state_minimize",
  "path.fsm_unreachable",
  "path.fsm_output_registered",
  "path.fsm_two_always",
  "path.eye_diagram_jitter",
  "path.spread_spectrum_clock",
  "path.hold_fix_buffer",
  "path.otp_efuse",
  "path.slew_rate_unity_gain",
  "path.comparator_offset_hyst",
  "path.trace_cache_perceptron",
  "path.retention_galloping",
] as const;

describe("FSM depth + softlock stranger UI wiring", () => {
  it("path items grade; Home/Settings render stranger tip/law; FSM domain floor rises", () => {
    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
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
    expect(counts.fsm).toBeGreaterThanOrEqual(23);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(22);
    expect(counts.interconnect).toBeGreaterThanOrEqual(22);
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(29);
    expect(counts.computer_org).toBeGreaterThanOrEqual(38);
    expect(counts.cmos).toBeGreaterThanOrEqual(27);
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(22);
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(46);
    expect(counts.memory_systems).toBeGreaterThanOrEqual(40);

    const home = readFileSync(join(__dirname, "../pages/HomePage.tsx"), "utf8");
    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(home).toMatch(/SOFTLOCK_STRANGER_TIP/);
    expect(home).toMatch(/SOFTLOCK_STRANGER_LAW/);
    expect(home).toMatch(/data-home-softlock-stranger-tip|data-softlock-stranger-tip/);
    expect(home).toMatch(/data-home-softlock-stranger-law|data-softlock-stranger-law/);
    expect(app).toMatch(/SOFTLOCK_STRANGER_TIP/);
    expect(app).toMatch(/SOFTLOCK_STRANGER_LAW/);
    expect(app).toMatch(/data-settings-softlock-stranger-tip|data-softlock-stranger-tip/);
    expect(app).toMatch(/data-settings-softlock-stranger-law|data-softlock-stranger-law/);

    expect(SOFTLOCK_STRANGER_TIP).toMatch(/Living Device/);
    expect(SOFTLOCK_STRANGER_TIP).toMatch(/Support FAQ/);
    expect(SOFTLOCK_STRANGER_LAW).toMatch(/^Law:/);
    expect(FIRST_HOUR_SOFTLOCK_TIP).toMatch(/Living Device/);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/FSM state minimization|state minimization|eye-diagram|OTP\/eFuse|perceptron|retention\/galloping|spread-spectrum|hold-fix/i);
    expect(store).toMatch(/stranger tip|Home \+ Settings|softlock escape/i);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [0, 7, 17, 27, 37, 47, 67, 87, 107, 127, 147, 177, 207, 237, 267]) {
      sample = generatePathQuiz(seed, 220).find((i) => i.bankId === "path.fsm_state_minimize");
      if (sample) break;
    }
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "equivalent FSM states can merge to shrink next-state and output logic",
      ).ok,
    ).toBe(true);
  });
});
