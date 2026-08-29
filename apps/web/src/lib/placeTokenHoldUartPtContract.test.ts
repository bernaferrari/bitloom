import { describe, expect, it } from "vitest";
import { placeWhatCopy } from "./placeTokenCopy";
import { coachToastCopy } from "./coachToastCopy";
import { missionCopy } from "./missionCopy";

describe("place token hold/UART + priority/hazard PT labels", () => {
  it("register hold and UART chain tokens", () => {
    expect(placeWhatCopy("REGISTER hold wired", "pt-BR")).toMatch(
      /hold de registrador|retenção|registrador/i,
    );
    expect(placeWhatCopy("REGISTER hold wired", "pt-BR")).not.toMatch(/^REGISTER hold/i);
    expect(placeWhatCopy("Register hold wired", "pt-BR")).toMatch(/registrador/i);
    expect(placeWhatCopy("UART shift chain assembled", "pt-BR")).toMatch(/UART|shift/i);
    expect(placeWhatCopy("UART shift chain assembled", "pt-BR")).toMatch(/cadeia|montada/i);
    expect(placeWhatCopy("UART shift chain assembled", "pt-BR")).not.toMatch(
      /shift chain montado/i,
    );
    expect(placeWhatCopy("REGISTER hold wired", "en")).toMatch(/REGISTER hold/i);
  });

  it("priority toast + cmp-eq iff + hazard notes", () => {
    expect(
      coachToastCopy("Priority enc — place NOT+AND+OR: Y1=A, Y0=¬A∧B, V=A∨B", "pt-BR"),
    ).toMatch(/prioridade/i);
    expect(
      coachToastCopy("Priority enc — place NOT+AND+OR: Y1=A, Y0=¬A∧B, V=A∨B", "pt-BR"),
    ).not.toMatch(/^Priority enc/i);
    expect(coachToastCopy("Hazard notes pass — CPI next", "pt-BR")).toMatch(/risco/i);
    expect(coachToastCopy("Hazard notes pass — CPI next", "pt-BR")).not.toMatch(/\bhazard\b/i);
    const eq = missionCopy("sf.cmp-eq", "pt-BR", {
      title: "Equal bits",
      desire: "x",
      goal: "Y = 1 iff A == B (XNOR)",
      blurb: "z",
    });
    expect(eq.goal.toLowerCase()).toMatch(/sse/);
    expect(eq.goal.toLowerCase()).not.toMatch(/\biff\b/);
  });
});
