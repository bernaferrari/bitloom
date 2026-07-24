
import { describe, expect, it } from "vitest";
import { missionById, scoreBlueprintAnswer } from "./missions";

describe("static cert blueprint honesty", () => {
  it("voltage rejects trivial valid/0/no freepass", () => {
    const m = missionById("sf.voltage")!;
    const weak = scoreBlueprintAnswer("valid 0 no", m.blueprint!);
    // may hit valid 0 only — still need 3 substantive hits
    expect(weak.ok).toBe(false);
    const strong = scoreBlueprintAnswer(
      "0.4V is a valid 0 under VOL=0.5. 2.0V is invalid between thresholds. VOH=3.5 cannot meet VIH=4.0 — noise margin fails composition.",
      m.blueprint!,
    );
    expect(strong.ok).toBe(true);
  });

  it("fsm-door rejects single word state", () => {
    const m = missionById("sf.fsm-door")!;
    expect(scoreBlueprintAnswer("state", m.blueprint!).ok).toBe(false);
    expect(
      scoreBlueprintAnswer(
        "Combinational cannot remember a previous input — the door needs state/memory (a register memory history bit) so open depends on history, not A alone.",
        m.blueprint!,
      ).ok,
    ).toBe(true);
  });

  it("or-static still rejects 0 or 1 freepass", () => {
    const m = missionById("sf.or-static")!;
    expect(scoreBlueprintAnswer("0 or 1", m.blueprint!).ok).toBe(false);
  });
});

  it("gate1-boss static rejects or/not/4 freepass", () => {
    const m = missionById("sf.gate1-boss")!;
    expect(scoreBlueprintAnswer("or not 4 no nand", m.blueprint!).ok).toBe(false);
    expect(
      scoreBlueprintAnswer(
        "De Morgan: NOT(A AND B) = NOT A OR NOT B. Static CMOS NAND2 uses four FETs. Holding Y needs a register for state/memory. VOH=3.0 is illegal vs VIH=3.5 (noise margin).",
        m.blueprint!,
      ).ok,
    ).toBe(true);
  });
