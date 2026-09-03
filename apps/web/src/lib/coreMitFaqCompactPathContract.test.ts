import { describe, expect, it } from "vitest";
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

describe("core MIT path depth + compact stranger FAQs", () => {
  it("foundation ISA/arith/VM/ECC items grade; FAQs stay compact with Gate-2 catalog", () => {
    for (const id of IDS) {
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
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
