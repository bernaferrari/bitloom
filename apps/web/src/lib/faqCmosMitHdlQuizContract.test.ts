import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {supportFaqItems, gate2TransferCatalog } from "./supportFaq";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const HDL = ["path.kmap_cover", "path.pla_and_or", "path.mux_select"] as const;
const FAQ_CMOS = ["mit", "factory", "emptyEndgame", "exam", "progress", "crash", "softlock"] as const;

describe("FAQ CMOS specialty depth + combinational HDL path quiz", () => {
  it("MIT/factory/exam/progress/crash name CMOS; HDL path items grade", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      const DEPTH_FAQ = new Set(["mit", "pathChoice", "exam", "emptyEndgame", "factory"]);
    for (const id of FAQ_CMOS) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(500);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
        if (id === "mit" || id === "factory" || id === "emptyEndgame" || id === "exam") {
          expect(row.a, id).toMatch(/CMOS|pMOS|nMOS|átomos CMOS/i);
        }
        if (id === "progress" || id === "crash" || id === "softlock") {
          expect(row.a, id).toMatch(/CMOS|hazard|Mealy|predict|closed-tool|ferramenta fechada/i);
        }
      }
    }
    const mit = supportFaqItems("en").find((x) => x.id === "mit")!.a;
    expect(mit).toMatch(/Not MIT|6\.1910|CMOS|hazard|Mealy|branch/i);
    expect(mit).toMatch(/^Law:/);
    expect(supportFaqItems("en").find((x) => x.id === "factory")!.a).toMatch(/pMOS|nMOS|seal once/i);
    expect(supportFaqItems("en").find((x) => x.id === "emptyEndgame")!.a).toMatch(
      /opens the factory|not a credits wall|CMOS|First light/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "exam")!.a).toMatch(/17\/17|CMOS|readiness/i);

    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const id of HDL) {
      expect(src, id).toMatch(new RegExp(`bankId:\\s*"${id}"`));
      expect(src.slice(src.indexOf(id) - 40, src.indexOf(id) + 340), id).toMatch(/Living Device/);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const wide = [...generatePathQuiz(1, 40), ...generatePathQuiz(33, 40)];
    const blob = wide.map((i) => `${i.bankId} ${i.prompt}`).join("\n");
    expect(blob).toMatch(/K-map|PLA|mux|don't care|SOP|select/i);

    const sample =
      pathQuizItemByBankId("path.kmap_cover") ||
      wide.find((i) => i.bankId === "path.kmap_cover") ||
      (() => {
        for (const seed of [5, 11, 17, 23, 29, 37, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271, 307, 353]) {
          const hit = generatePathQuiz(seed, 160).find((i) => i.bankId === "path.kmap_cover");
          if (hit) return hit;
        }
        return undefined;
      })();
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "largest power-of-two K-map cover; don't care can enlarge consensus cover",
      ).ok,
    ).toBe(true);
  });
});
