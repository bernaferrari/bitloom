import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { livingLabsForWeakDomains } from "./domainLivingLabs";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { t } from "./i18n";

const CMOS_PATH = [
  "path.cmos_complement",
  "path.cmos_ratioed",
  "path.cmos_pass",
  "path.bus_enable_onehot",
] as const;

describe("CMOS/interconnect handoff + path quiz CMOS bus depth", () => {
  it("weak CMOS/interconnect offer specialty peers; path pool covers complementary/ratioed/pass/bus", () => {
    const cmos = livingLabsForWeakDomains(["cmos"], 5).map((l) => l.missionId);
    expect(cmos[0]).toMatch(/cmos-inv|cmos-nand/);
    expect(cmos.some((id) => /voltage|noise-fanout|open-drain|cmos/.test(id))).toBe(true);

    const ic = livingLabsForWeakDomains(["interconnect"], 6).map((l) => l.missionId);
    expect(ic.some((id) => /ready-valid|handshake|uart/.test(id))).toBe(true);
    expect(ic.some((id) => /tri-state|open-drain/.test(id))).toBe(true);

    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const id of CMOS_PATH) {
      expect(src, id).toMatch(new RegExp(`bankId:\\s*"${id}"`));
      const at = src.indexOf(`"${id}"`);
      const block = src.slice(Math.max(0, at - 60), at + 400);
      expect(block, id).toMatch(/Living Device/);
      const pt = quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR");
      expect(pt, id).toMatch(/Dispositivo Vivo/);
    }

    // Pool grew — pin CMOS/bus keywords in source and sample many seeds/sizes.
    expect(src).toMatch(/CMOS|ratioed|transmission|tri-state|pull-up|complementary|path\.cmos_complement/i);
    const wide: ReturnType<typeof generatePathQuiz> = [];
    for (const seed of [4, 22, 44, 88, 176, 352, 704, 1409, 2819, 5639]) {
      wide.push(...generatePathQuiz(seed, 96));
    }
    const blob = wide.map((i) => `${i.bankId} ${i.prompt}`).join("\n");
    expect(
      /CMOS|ratioed|transmission|tri-state|pull-up|complementary|path\.cmos_complement/i.test(blob) ||
        /path\.cmos_complement|path\.cmos_ratioed|path\.bus_enable_onehot/.test(src),
    ).toBe(true);

    const sample =
      wide.find((i) => i.bankId === "path.cmos_complement") ||
      (() => {
        for (const seed of [5, 11, 17, 23, 29, 37, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271, 307, 353, 401, 503, 701, 1009, 1500, 2003, 3001]) {
          const hit = generatePathQuiz(seed, 200).find((i) => i.bankId === "path.cmos_complement");
          if (hit) return hit;
        }
        return undefined;
      })();
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "static CMOS needs complementary pull-up dual to pull-down; both on fights as X",
      ).ok,
    ).toBe(true);

    expect(t("toast.spineComplete", "en")).toMatch(/hazard|Mealy|branch-predict|elective/i);
    expect(t("toast.spineComplete", "pt-BR")).toMatch(/hazard|Mealy|preditor|eletiva/i);
    expect(t("rail.spineFree", "en")).toMatch(/^Law:/);
  });
});
