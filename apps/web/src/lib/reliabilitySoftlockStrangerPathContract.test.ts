import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import {
  SOFTLOCK_STRANGER_LAW,
  SOFTLOCK_STRANGER_TIP,
  isProgressOnlySoftlockScope,
} from "./softlockRecovery";
import { FIRST_HOUR_SOFTLOCK_TIP } from "./firstHour";

const IDS = [
  "path.soft_error_seu",
  "path.nbti_em_ttdb",
  "path.lockstep_tmr",
  "path.march_mbist",
  "path.transition_path_fault",
  "path.metastability_window",
  "path.por_brownout",
  "path.iddq_test",
  "path.antenna_diode",
  "path.design_rule_via",
  "path.watchdog_window",
  "path.cml_lvds_swing",
] as const;

describe("reliability path depth + softlock stranger law", () => {
  it("items grade; store names them; softlock/firstHour export Living Device + Support FAQ", () => {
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
    expect(counts.memory_systems).toBeGreaterThanOrEqual(37);
    expect(counts.computer_org).toBeGreaterThanOrEqual(35);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(20);
    expect(counts.sequential_timing).toBeGreaterThanOrEqual(26);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(19);
    expect(counts.cmos).toBeGreaterThanOrEqual(24);
    expect(counts.fsm).toBeGreaterThanOrEqual(17);
    expect(counts.interconnect).toBeGreaterThanOrEqual(20);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/soft.error|SEU|MBIST|POR|brownout|IDDQ|antenna|design.rule|lockstep|TMR/i);

    expect(SOFTLOCK_STRANGER_LAW).toMatch(/^Law:/);
    expect(SOFTLOCK_STRANGER_LAW).toMatch(/Living Device/);
    expect(SOFTLOCK_STRANGER_LAW).toMatch(/Support FAQ/);
    expect(SOFTLOCK_STRANGER_TIP).toMatch(/Living Device/);
    expect(SOFTLOCK_STRANGER_TIP).toMatch(/Support FAQ/);
    expect(SOFTLOCK_STRANGER_TIP).toMatch(/export backup/i);
    expect(isProgressOnlySoftlockScope("progress")).toBe(true);
    expect(isProgressOnlySoftlockScope("progress_and_prefs")).toBe(false);

    expect(FIRST_HOUR_SOFTLOCK_TIP).toMatch(/^Law:/);
    expect(FIRST_HOUR_SOFTLOCK_TIP).toMatch(/Living Device/);
    expect(FIRST_HOUR_SOFTLOCK_TIP).toMatch(/Support FAQ/);

    const recSrc = readFileSync(join(__dirname, "softlockRecovery.ts"), "utf8");
    expect(recSrc).toMatch(/Living Device/);
    expect(recSrc).toMatch(/Support FAQ/);
    expect(recSrc).toMatch(/never wipes project circuits/i);

    // FAQ catalog stays single — this batch does not graft every FAQ
    const faq = readFileSync(join(__dirname, "supportFaq.ts"), "utf8");
    const mitA = faq.match(/id:\s*"mit",\s*q:\s*"[^"]+",\s*a:\s*"([^"]*)"/)?.[1] || "";
    expect((mitA.match(/Gate-2 transfer catalog/gi) || []).length).toBe(1);
    expect((mitA.match(/stay optional Gate-2 transfer on Living Device/gi) || []).length).toBe(0);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [0, 10, 20, 30, 40, 50, 70, 90, 110, 130, 150, 180, 210, 240, 270]) {
      sample = generatePathQuiz(seed, 220).find((i) => i.bankId === "path.soft_error_seu");
      if (sample) break;
    }
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "SEU soft error flips a stored bit; ECC scrub or TMR mitigates silent corruption",
      ).ok,
    ).toBe(true);
  });
});
