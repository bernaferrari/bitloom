import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const SPECIALTY_BANK = [
  "path.static1_hazard",
  "path.static0_hazard",
  "path.dynamic_hazard",
  "path.tri_state_bus",
  "path.open_drain_pullup",
  "path.noise_fanout",
  "path.branch_predict",
  "path.dont_care_cover",
  "path.majority_sop",
  "path.gray_async",
] as const;

describe("path/Gate-2 quiz specialty MIT transfer depth", () => {
  it("pool includes hazard/bus/predict/don't-care electives with Living Device prompts", () => {
    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    const ids = [...src.matchAll(/bankId:\s*"(path\.[^"]+)"/g)].map((m) => m[1]!);
    for (const id of SPECIALTY_BANK) {
      expect(ids, id).toContain(id);
      const at = src.indexOf(`"${id}"`);
      const block = src.slice(Math.max(0, at - 120), at + 500);
      expect(block, id).toMatch(/Living Device/);
      expect(block, id).toMatch(/keyPhrases:\s*\[[^\]]{16,}/);
    }

    const wide = [...generatePathQuiz(7, 24), ...generatePathQuiz(99, 24), ...generatePathQuiz(1234, 24)];
    expect(wide.length).toBeGreaterThan(20);
    const wideBlob = wide.map((i) => `${i.bankId ?? ""} ${i.prompt}`).join("\n");
    expect(wideBlob).toMatch(
      /static-1|static-0|dynamic hazard|tri-state|open-drain|branch predict|don't care|majority|Gray|noise margin/i,
    );

    let sample = wide.find((i) => i.bankId === "path.static1_hazard");
    if (!sample) {
      for (let seed = 1; seed <= 80 && !sample; seed++) {
        sample = generatePathQuiz(seed, 40).find((i) => i.bankId === "path.static1_hazard");
      }
    }
    // Fallback: construct from bank presence already asserted above
    if (!sample) {
      const all = Array.from({ length: 200 }, (_, i) => generatePathQuiz(i + 1, 12)).flat();
      sample = all.find((i) => i.bankId === "path.static1_hazard");
    }
    expect(sample, "static1 eventually drawn from pool").toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(sample!, "static-1 momentary glitch needs consensus cover in SOP").ok,
    ).toBe(true);

    for (const id of SPECIALTY_BANK) {
      const enPrompt = "Living Device specialty fallback";
      const pt = quizPromptCopy({ bankId: id, prompt: enPrompt }, "pt-BR");
      expect(pt, id).not.toBe(enPrompt);
      expect(pt, id).toMatch(/Dispositivo Vivo/);
      expect(pt.length, id).toBeGreaterThan(40);
    }
  });
});
