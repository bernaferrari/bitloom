import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { FIRST_HOUR_SOFTLOCK_TIP } from "./firstHour";

const IDS = [
  "path.pulse_latch",
  "path.pecl_cml",
  "path.segmented_dac",
  "path.wilson_folded_cascode",
  "path.charge_pump_buck",
  "path.hci_pbti_aging",
  "path.cram_sefi",
  "path.checkerboard_ndetect",
  "path.fsm_hybrid_encoding",
  "path.dll_clock_mesh",
  "path.buffer_tree_hold",
  "path.cmrr_kickback",
] as const;

describe("first-hour softlock tip UI + mixed path depth", () => {
  it("seed-rescue toast wires FIRST_HOUR_SOFTLOCK_TIP; new path items grade", () => {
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
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(31);
    expect(counts.interconnect).toBeGreaterThanOrEqual(24);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(26);
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(23);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(23);
    expect(counts.cmos).toBeGreaterThanOrEqual(28);
    expect(counts.computer_org).toBeGreaterThanOrEqual(39);
    expect(counts.memory_systems).toBeGreaterThanOrEqual(41);
    expect(counts.fsm).toBeGreaterThanOrEqual(24);
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(47);

    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/FIRST_HOUR_SOFTLOCK_TIP/);
    expect(app).toMatch(/data-first-hour-softlock-tip|data-seed-rescue-softlock-tip/);
    expect(app).toMatch(/data-seed-rescue/);
    expect(FIRST_HOUR_SOFTLOCK_TIP).toMatch(/^Law:/);
    expect(FIRST_HOUR_SOFTLOCK_TIP).toMatch(/Living Device/);
    expect(FIRST_HOUR_SOFTLOCK_TIP).toMatch(/Support FAQ/);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/pulse latch|PECL|segmented DAC|Wilson|charge-pump|HCI|CRAM|SEFI|checkerboard|DLL|buffer-tree|CMRR|kickback/i);
    expect(store).toMatch(/first-hour seed-rescue|seed-rescue toast|FIRST_HOUR|Living Device softlock law/i);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [0, 6, 16, 26, 36, 46, 66, 86, 106, 126, 146, 176, 206, 236, 266]) {
      sample = generatePathQuiz(seed, 220).find((i) => i.bankId === "path.pulse_latch");
      if (sample) break;
    }
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "pulse latch short transparency steals time like a soft edge; wide pulses risk hold",
      ).ok,
    ).toBe(true);
  });
});
