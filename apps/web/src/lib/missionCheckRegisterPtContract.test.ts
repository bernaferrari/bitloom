import { describe, expect, it } from "vitest";
import { missionCheckMessageCopy } from "./missionCheckCopy";

describe("missionCheck PT uses REGISTRADOR not bare REGISTER", () => {
  it("sequential structure messages", () => {
    const samples = [
      "Toggle FF needs XOR (T⊕Q) feeding a REGISTER",
      "Edge detect needs REGISTER (delay A) + NOT + AND so Y = A ∧ ¬prev",
      "2-bit counter needs 2×REGISTER + NOT + XOR (D0=¬Q0, D1=Q0⊕Q1)",
      "Mem bit needs REGISTER + NOT + 2×AND + OR (write-enable mux into D)",
      "Regfile2 needs 2×REGISTER + MUX2 + NOT + 2×AND (write decode + read)",
      "Equality needs XNOR (or XOR→NOT): Y=1 iff A==B",
    ];
    for (const en of samples) {
      const pt = missionCheckMessageCopy(en, "pt-BR");
      expect(pt, en).not.toMatch(/\bREGISTER\b/);
      if (en.includes("REGISTER")) {
        expect(pt, en).toMatch(/REGISTRADOR/i);
      }
      if (en.includes("iff")) {
        expect(pt, en).toMatch(/sse|⇔|se e somente/i);
        expect(pt, en).not.toMatch(/\biff\b/);
      }
      if (en.includes("Regfile2")) {
        expect(pt, en).toMatch(/banco de regs|Banco de regs/i);
      }
      if (en.includes("Mem bit")) {
        expect(pt, en).toMatch(/memória|Bit de memória/i);
      }
    }
    // EN identity
    expect(
      missionCheckMessageCopy("Toggle FF needs XOR (T⊕Q) feeding a REGISTER", "en"),
    ).toMatch(/REGISTER/);
  });
});
