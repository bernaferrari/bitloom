import { describe, expect, it } from "vitest";
import { missionById } from "../../lib/missions";
import { resolvePlacementFollowup } from "./placementFollowup";

describe("resolvePlacementFollowup", () => {
  it("walks a half-adder through XOR, AND, then wiring", () => {
    const mission = missionById("sf.half-add");
    expect(mission).toBeTruthy();
    expect(resolvePlacementFollowup({ mission, placedTypeId: "C-XOR", components: [] })).toEqual({
      kind: "place",
      typeId: "C-XOR",
    });
    expect(
      resolvePlacementFollowup({
        mission,
        placedTypeId: "C-XOR",
        components: [{ typeId: "C-XOR" }],
      }),
    ).toEqual({ kind: "place", typeId: "C-AND" });
    expect(
      resolvePlacementFollowup({
        mission,
        placedTypeId: "C-AND",
        components: [{ typeId: "C-XOR" }, { typeId: "C-AND" }],
      }),
    ).toEqual({ kind: "wire" });
  });

  it("uses the mission policy for ordinary gates and stops when complete", () => {
    const mission = missionById("sf.blink");
    expect(resolvePlacementFollowup({ mission, placedTypeId: "C-INPUT", components: [] })).toEqual({
      kind: "place",
      typeId: "C-NOT",
    });
    expect(
      resolvePlacementFollowup({
        mission,
        placedTypeId: "C-NOT",
        components: [{ typeId: "C-NOT" }],
      }),
    ).toEqual({ kind: "wire" });
  });

  it("does not invent a follow-up without an active mission", () => {
    expect(
      resolvePlacementFollowup({ mission: null, placedTypeId: "C-AND", components: [] }),
    ).toEqual({ kind: "idle" });
  });
});
