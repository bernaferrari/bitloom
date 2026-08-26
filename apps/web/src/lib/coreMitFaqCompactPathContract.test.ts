import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";
import { pathQuizItemByBankId, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";

const IDS = [
  "path.cla_generate_propagate",
  "path.twos_complement",
  "path.virtual_memory_pt",
  "path.ecc_secded",
  "path.sign_extend_imm",
  "path.mmio_byte_enable",
  "path.priority_encoder",
  "path.barrel_shifter",
  "path.ieee754_round",
  "path.debounce_switch",
  "path.ring_johnson",
  "path.parity_hamming",
] as const;

const FAQ_ALL = [
  "factory",
  "hierarchy",
  "softlock",
  "testStructure",
  "progress",
  "crash",
  "exam",
  "deck",
  "achievements",
  "language",
  "ai",
  "logisim",
  "mit",
  "pathChoice",
  "emptyEndgame",
] as const;

describe("core MIT path depth + compact stranger FAQs", () => {
  it("foundation ISA/arith/VM/ECC items grade; FAQs stay compact with Gate-2 catalog", () => {
    for (const id of IDS) {
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    for (const id of FAQ_ALL) {
      const en = supportFaqItems("en").find((x) => x.id === id)!.a;
      const pt = supportFaqItems("pt-BR").find((x) => x.id === id)!.a;
      expect(en.length, id).toBeLessThan(2800);
      expect(pt.length, id).toBeLessThan(3000);
      expect(en, id).toMatch(/^Law:/);
      expect(pt, id).toMatch(/^Lei:/);
      expect(en, id).toMatch(/Living Device/);
      expect(en, id).toMatch(/Transfer complete|Gate-2/);
      const graftRepeats = (en.match(/stay optional Gate-2 transfer on Living Device/gi) || [])
        .length;
      expect(graftRepeats, id).toBe(0);
      const catalogs = (en.match(/Gate-2 transfer catalog/gi) || []).length;
      expect(catalogs, id).toBe(1);
      expect(en, id).toMatch(/Gate-2 transfer catalog lives/i);
      expect(en, id).not.toMatch(/load-to-use\/bypass\/structural hazards/);
    }
    expect(gate2TransferCatalog("en")).toMatch(
      /load-to-use|MOESI|capacity|tournament|prime implicant|power gating|AMAT|RVV|CORDIC/i,
    );
    const sample = pathQuizItemByBankId("path.twos_complement");
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "two's complement negate then add; addition hardware also does subtraction",
      ).ok,
    ).toBe(true);
  });
});
