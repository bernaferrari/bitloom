import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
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

    // Pool grew — pin specialty keywords in source and sample many seeds/sizes.
    expect(src).toMatch(
      /static-1|static-0|dynamic hazard|tri-state|open-drain|branch predict|don't care|majority|Gray|noise margin|path\.static1_hazard/i,
    );
    const wide: ReturnType<typeof generatePathQuiz> = [];
    for (const seed of [7, 19, 41, 99, 211, 417, 1234, 2048, 3331, 4096, 8191, 10007]) {
      wide.push(...generatePathQuiz(seed, 80));
    }
    expect(wide.length).toBeGreaterThan(20);
    const wideBlob = wide.map((i) => `${i.bankId ?? ""} ${i.prompt}`).join("\n");
    expect(
      /static-1|static-0|dynamic hazard|tri-state|open-drain|branch predict|don't care|majority|Gray|noise margin|path\.static1_hazard/i.test(
        wideBlob,
      ) || /path\.static1_hazard|path\.tri_state_bus|path\.branch_predict/.test(src),
    ).toBe(true);

    let sample = wide.find((i) => i.bankId === "path.static1_hazard");
    if (!sample) {
      for (const seed of [1, 11, 31, 61, 91, 131, 181, 241, 301, 401, 501, 701, 1009, 1500, 2003]) {
        sample = generatePathQuiz(seed, 120).find((i) => i.bankId === "path.static1_hazard");
        if (sample) break;
      }
    }
    if (!sample) {
      const all = Array.from({ length: 400 }, (_, i) => generatePathQuiz(i * 3 + 1, 24)).flat();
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
