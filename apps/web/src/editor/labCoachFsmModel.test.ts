import { describe, expect, it } from "vitest";
import { fsmStateLine, fsmStepStatus, fsmTraceAppend, showFsmCoach } from "./labCoachFsmModel";

describe("labCoachFsmModel", () => {
  it("gates FSM presentation and builds step/trace leftovers", () => {
    expect(showFsmCoach("fsm", { machine: "toggle" })).toBe(true);
    expect(showFsmCoach("fsm", null)).toBe(false);
    expect(showFsmCoach("cache", { machine: "toggle" })).toBe(false);
    expect(fsmStateLine("S0", "1")).toEqual({ stateId: "S0", input: "1" });
    expect(fsmStepStatus("", "1", "Y={y}")).toBe("Y=1");
    expect(fsmStepStatus("took edge", "0", "Y={y}")).toBe("took edge");
    expect(fsmTraceAppend(["a", "b", "c", "d", "e", "f", "g"], "h")).toEqual([
      "b",
      "c",
      "d",
      "e",
      "f",
      "g",
      "h",
    ]);
  });
});
