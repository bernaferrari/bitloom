import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { livingLabsForWeakDomains } from "./domainLivingLabs";

const IDS = [
  "path.logical_effort",
  "path.charge_sharing",
  "path.latchup_guard",
  "path.time_borrowing",
  "path.decap_grid_noise",
  "path.gshare_tage",
  "path.mispredict_recovery",
  "path.phys_reg_freelist",
  "path.mealy_moore_factor",
  "path.handshake_fsm",
  "path.termination_series",
  "path.macro_micro_fusion",
] as const;

describe("logical effort / TAGE / fusion path depth (no FAQ wall growth)", () => {
  it("items grade; store+stages name them; thin domains denser; FAQs stay single-catalog", () => {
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
    expect(counts.cmos).toBeGreaterThanOrEqual(19);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(16);
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(41);
    expect(counts.fsm).toBeGreaterThanOrEqual(16);
    expect(counts.interconnect).toBeGreaterThanOrEqual(17);
    expect(counts.computer_org).toBeGreaterThanOrEqual(32);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/logical effort|gshare|TAGE|mispredict|free list|macro-fusion|charge sharing|time borrowing/i);

    const stages = readFileSync(join(__dirname, "curriculumStages.ts"), "utf8");
    for (const sid of ["boolean", "sequential", "pipeline", "structure"] as const) {
      const at = stages.indexOf(`id: "${sid}"`);
      const chunk = stages.slice(at, at + 4200);
      expect(chunk, sid).toMatch(/Living Device/);
      expect(chunk, sid).toMatch(
        /logical effort|time borrowing|gshare|TAGE|termination|charge sharing|mispredict|macro-fusion|latchup/i,
      );
    }

    // stranger: Support FAQ must remain one catalog, not a new graft wall for this batch
    const faq = readFileSync(join(__dirname, "supportFaq.ts"), "utf8");
    const mitA = faq.match(/id:\s*"mit",\s*q:\s*"[^"]+",\s*a:\s*"([^"]*)"/)?.[1] || "";
    expect((mitA.match(/Gate-2 transfer catalog/gi) || []).length).toBe(1);
    expect((mitA.match(/stay optional Gate-2 transfer on Living Device/gi) || []).length).toBe(0);
    // new batch intentionally not stuffed into every FAQ
    expect((mitA.match(/stay optional Gate-2 transfer on Living Device/gi) || []).length).toBe(0);

    expect(livingLabsForWeakDomains(["digital_abstraction", "fsm", "cmos"], 2).length).toBeGreaterThanOrEqual(5);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [2, 12, 22, 32, 42, 52, 72, 92, 112, 132, 152, 182, 212, 242, 272]) {
      sample = generatePathQuiz(seed, 220).find((i) => i.bankId === "path.logical_effort");
      if (sample) break;
    }
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "logical effort g times electrical effort h makes path effort; stage effort sizes the path",
      ).ok,
    ).toBe(true);
  });
});
