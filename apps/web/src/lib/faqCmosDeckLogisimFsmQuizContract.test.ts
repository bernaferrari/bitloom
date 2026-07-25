import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {supportFaqItems, gate2TransferCatalog } from "./supportFaq";
import { livingLabsForWeakDomains } from "./domainLivingLabs";
import { generatePathQuiz, pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const FAQ_IDS = ["deck", "logisim", "testStructure", "hierarchy"] as const;
const PATH_IDS = ["path.mealy_glitch", "path.mutex_onehot", "path.setup_window"] as const;

describe("Deck/Logisim/Test/Hierarchy CMOS depth + FSM path quiz", () => {
  it("FAQs name CMOS guts; FSM handoff + path items grade", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      const DEPTH_FAQ = new Set(["mit", "pathChoice", "exam", "emptyEndgame", "factory"]);
    for (const id of FAQ_IDS) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(500);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
        expect(row.a, id).toMatch(/CMOS|pMOS|nMOS|átomos CMOS|miolo CMOS/i);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "deck")!.a).toMatch(
      /Steam Input|thumb-safe|CMOS|Law:/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "logisim")!.a).toMatch(
      /classification honesty|CMOS|Predict/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "testStructure")!.a).toMatch(
      /one honest row|pMOS|nMOS|Predict/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "hierarchy")!.a).toMatch(
      /seal once|pMOS|nMOS|tri-state/i,
    );

    const fsm = livingLabsForWeakDomains(["fsm"], 5).map((l) => l.missionId);
    expect(fsm.some((id) => id.includes("mealy") || id.includes("fsm"))).toBe(true);
    expect(fsm.some((id) => /mutex|edge|gray|traffic|seq/.test(id))).toBe(true);

    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const id of PATH_IDS) {
      expect(src, id).toMatch(new RegExp(`bankId:\\s*"${id}"`));
      expect(src.slice(src.indexOf(id) - 40, src.indexOf(id) + 340), id).toMatch(/Living Device/);
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const wide = [...generatePathQuiz(10, 40), ...generatePathQuiz(44, 40)];
    const blob = wide.map((i) => `${i.bankId} ${i.prompt}`).join("\n");
    expect(blob).toMatch(/Mealy|Moore|mutex|one-hot|setup|clk-to-q/i);

    const sample =
      pathQuizItemByBankId("path.mealy_glitch") ||
      wide.find((i) => i.bankId === "path.mealy_glitch") ||
      (() => {
        for (const seed of [5, 11, 17, 23, 29, 37, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271, 307, 353]) {
          const hit = generatePathQuiz(seed, 160).find((i) => i.bankId === "path.mealy_glitch");
          if (hit) return hit;
        }
        return undefined;
      })();
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "Mealy Y can glitch same cycle as input; Moore waits state update",
      ).ok,
    ).toBe(true);
  });
});
