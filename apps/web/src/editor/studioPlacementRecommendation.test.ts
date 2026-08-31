import { describe, expect, it } from "vitest";
import { resolvePlacementRecommendation } from "./studioPlacementRecommendation";

describe("resolvePlacementRecommendation", () => {
  it("cancels an automatically armed part once hydration reveals a fulfilled scaffold", () => {
    expect(
      resolvePlacementRecommendation({
        missionId: "sf.blink",
        recommendedType: null,
        lastArmKey: "sf.blink:C-NOT",
        currentPlaceType: "C-NOT",
        currentTool: "place",
      }),
    ).toEqual({ kind: "cancel", nextArmKey: "sf.blink:done" });
  });

  it("does not cancel deliberate Place mode after the recommendation is already settled", () => {
    expect(
      resolvePlacementRecommendation({
        missionId: "sf.blink",
        recommendedType: null,
        lastArmKey: "sf.blink:done",
        currentPlaceType: "C-AND",
        currentTool: "place",
      }),
    ).toEqual({ kind: "idle", nextArmKey: "sf.blink:done" });
  });

  it("arms a new recommendation once and then keeps it stable", () => {
    const first = resolvePlacementRecommendation({
      missionId: "sf.half-add",
      recommendedType: "C-XOR",
      lastArmKey: "",
      currentPlaceType: "C-AND",
      currentTool: "select",
    });
    expect(first).toEqual({
      kind: "arm",
      nextArmKey: "sf.half-add:C-XOR",
      typeId: "C-XOR",
    });
    expect(
      resolvePlacementRecommendation({
        missionId: "sf.half-add",
        recommendedType: "C-XOR",
        lastArmKey: first.nextArmKey,
        currentPlaceType: "C-XOR",
        currentTool: "place",
      }),
    ).toEqual({ kind: "keep", nextArmKey: "sf.half-add:C-XOR" });
  });
});
