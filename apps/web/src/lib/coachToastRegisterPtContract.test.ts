import { describe, expect, it } from "vitest";
import { coachToastCopy } from "./coachToastCopy";
import { missionCheckMessageCopy } from "./missionCheckCopy";
import { scaffoldHintCopy } from "./missionCopy";

describe("coach toast + checks PT use REGISTRADOR", () => {
  it("sequential coach toasts", () => {
    const samples = [
      "Register hold — place REGISTER, wire D/CLK → Q, lock prediction",
      "Toggle FF — place XOR+REGISTER so D=T⊕Q, wire CLK, lock prediction",
      "Counter lab — place 2×REGISTER + NOT + XOR for binary up-count on CLK",
      "Mem bit — place NOT+2×AND+OR+REGISTER: D=(WE∧Din)∨(¬WE∧Q)",
      "Edge detect — place REGISTER+NOT+AND so Y pulses only on 0→1 of A",
    ];
    for (const en of samples) {
      const pt = coachToastCopy(en, "pt-BR");
      expect(pt, en).toMatch(/REGISTRADOR/i);
      expect(pt, en).not.toMatch(/\bREGISTER\b/);
    }
    expect(coachToastCopy(samples[0], "en")).toMatch(/REGISTER/);
  });

  it("missionCheck + scaffold hints", () => {
    expect(
      missionCheckMessageCopy("Branch PC needs MUX2 (NEXT = TAKEN ? TGT : PC4)", "pt-BR"),
    ).toMatch(/Próx\.-PC|Prox\.-PC/i);
    expect(
      missionCheckMessageCopy("Priority enc needs NOT+AND+OR (Y1=A, Y0=¬A∧B, V=A∨B)", "pt-BR"),
    ).toMatch(/prioridade/i);
    const hint = scaffoldHintCopy(
      "sf.reg-hold",
      "pt-BR",
      "Place REGISTER: D and CLK in, Q out.",
    );
    // if overlay exists it should avoid bare REGISTER when PT
    if (hint !== "Place REGISTER: D and CLK in, Q out.") {
      expect(hint).not.toMatch(/\bREGISTER\b/);
    }
  });
});
