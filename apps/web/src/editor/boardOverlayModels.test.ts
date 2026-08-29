import { describe, expect, it } from "vitest";
import { missionById } from "../lib/missions";
import {
  buildBuildRescueModel,
  buildCollapseFailureModel,
  buildMissionClearedModel,
  buildWireBridgeModel,
  type BoardOverlayModelInput,
} from "./boardOverlayModels";

const input = (): BoardOverlayModelInput => ({
  mission: missionById("sf.blink") ?? null,
  components: [
    { id: "in", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
    { id: "not", typeId: "C-NOT", x: 100, y: 0, label: "NOT" },
    { id: "out", typeId: "C-LED", x: 200, y: 0, label: "Y" },
  ],
  wireCount: 0,
  completedIds: [],
  predictionLocked: false,
  failCount: 0,
  forgeOpened: false,
  implLevel: "behavioral",
  coreLabOk: false,
  hasPrimaryAssembleCoach: false,
  bossStatic: false,
});

describe("board overlay models", () => {
  it("keeps the rescue and wire bridge visible for an incomplete first-light board", () => {
    const build = buildBuildRescueModel(input());
    const wire = buildWireBridgeModel(input());

    expect(build.visible).toBe(true);
    expect(build.wireReady).toBe(true);
    expect(build.recommendedType).toBeNull();
    expect(wire.visible).toBe(true);
  });

  it("does not show the bridge after the mission is already complete", () => {
    expect(buildWireBridgeModel({ ...input(), completedIds: ["sf.blink"] }).visible).toBe(false);
  });

  it("normalizes optional completion fields into the toast contract", () => {
    expect(
      buildMissionClearedModel({
        cleared: { title: "AND complete", nextId: "sf.or", offerFold: true },
        nextTrack: "lab",
        nextLabel: "Next mission",
        pathChoiceNeeded: false,
        tip: null,
      }),
    ).toEqual({
      title: "AND complete",
      nextTitle: null,
      nextId: "sf.or",
      nextTrack: "lab",
      nextLabel: "Next mission",
      takeaway: null,
      pathChoiceNeeded: false,
      offerFold: true,
      spineDone: false,
      tip: null,
    });
    expect(
      buildMissionClearedModel({
        cleared: null,
        nextTrack: "lab",
        nextLabel: "Next mission",
        pathChoiceNeeded: false,
        tip: null,
      }),
    ).toBeNull();
  });

  it("normalizes a failed check without leaking mutable check state", () => {
    const check = {
      message: "Y is low",
      budgetFail: true,
      failRow: 2,
      failIn: { A: "1" },
      failOutputs: ["Y"],
    } as const;
    const model = buildCollapseFailureModel({
      kind: "budget",
      title: "Budget check",
      coach: "Reduce gates",
      questHint: "Open the mission rail",
      check,
      notTip: null,
      cmosForgeAvailable: false,
      board: { gates: 4, wires: 2, delay: 3 },
      factory: { label: "Workshop", total: 6, capacity: 10, blurb: "Compact" },
      focusLabel: "Focus auto",
      budget: { maxGates: 3 },
    });
    expect(model).toMatchObject({
      message: "Y is low",
      budgetFail: true,
      failRow: 2,
      failInputs: { A: "1" },
      failOutputs: ["Y"],
    });
    expect(model.failOutputs).not.toBe(check.failOutputs);
  });
});
