import { describe, expect, it } from "vitest";
import { missionById } from "./missions";

describe("half-adder primary coach locks Sum/Carry", () => {
  it("uses mission output names and labels both bits", () => {
    const mission = missionById("sf.half-add")!;
    expect(mission.outputs).toEqual(["Sum", "Carry"]);
  });
});
