import { describe, expect, it } from "vitest";
import {
  createStudioBoardOverlayOwner,
  missionStructureReadyForTest,
} from "./studioBoardOverlayOwner";
import type { StudioBoardOverlayPorts } from "./studioBoardOverlayOwner";
import type { Mission } from "../lib/missions";

function basePorts(over: Partial<StudioBoardOverlayPorts> = {}): StudioBoardOverlayPorts {
  return {
    activeMission: () => null,
    locale: () => "en",
    clearedToast: () => null,
    clearAdvanceLeft: () => 0,
    pathChoiceNeeded: () => false,
    missionCheck: () => null,
    boardBudget: () => ({ gates: 0, wires: 0, area: 0, delay: 0 }),
    factoryScore: () => ({ label: "", total: 0, capacity: 0, blurb: "" }),
    failKind: () => "test",
    focusPref: () => "auto",
    hasCmosForgeOpened: () => false,
    onboard: () => ({}),
    predLockedUi: () => false,
    components: () => [],
    setHierarchyBlock: () => {},
    boardCostSnap: () => ({ gates: 0, wires: 0, area: 0, delay: 0, modules: 0 }),
    foundryFloor: () => ({ modules: [] }) as never,
    wireCount: () => 0,
    stuckState: () => ({ fails: 0 }) as never,
    implLevel: () => "gate",
    bossPhase: () => "living",
    ...over,
  };
}

describe("studioBoardOverlayOwner", () => {
  it("yields a null cleared model without a toast and a primary action for an empty board", () => {
    const owner = createStudioBoardOverlayOwner(basePorts());
    expect(owner.missionClearedModel()).toBeNull();
    const next = owner.primaryNext();
    expect(next === null || typeof next!.id === "string").toBe(true);
    expect(owner.boardRescueModel().visible).toBe(false);
  });

  it("clears the hierarchy block when no mission is open", () => {
    let blocked: unknown = "unset";
    createStudioBoardOverlayOwner(
      basePorts({
        setHierarchyBlock: (gate) => {
          blocked = gate;
        },
      }),
    );
    expect(blocked).toBeNull();
  });

  it("builds the collapse failure model with structure-failed copy when idle", () => {
    const owner = createStudioBoardOverlayOwner(basePorts());
    const model = owner.collapseFailureModel();
    expect(typeof model.title).toBe("string");
    expect(model.title.length).toBeGreaterThan(0);
  });

  it("reports prediction-locked needs through primaryNext", () => {
    const mission = {
      id: "m1",
      title: "T",
      requirePrediction: true,
    } as unknown as Mission;
    const owner = createStudioBoardOverlayOwner(
      basePorts({
        activeMission: () => mission,
        predLockedUi: () => true,
        onboard: () => ({ done: ["a"] }),
      }),
    );
    const action = owner.primaryNext();
    expect(action).not.toBeNull();
  });

  it("keeps First light on build guidance until NOT and both bridge nets exist", () => {
    const mission = { id: "sf.first-light", title: "First light" } as Mission;
    const input = { id: "a", typeId: "C-INPUT", label: "A" } as never;
    const output = { id: "y", typeId: "C-OUTPUT", label: "Y" } as never;
    const not = { id: "not", typeId: "C-NOT" } as never;
    const onboard = () => ({ done: ["open_quest", "predict", "place_or_seed"] });

    const building = createStudioBoardOverlayOwner(
      basePorts({
        activeMission: () => mission,
        onboard,
        components: () => [input, output],
      }),
    );
    expect(building.primaryNext()).toMatchObject({ id: "place_or_seed", verb: "arm_build" });
    expect(missionStructureReadyForTest(mission, [input, output], 0)).toBe(false);

    const ready = createStudioBoardOverlayOwner(
      basePorts({
        activeMission: () => mission,
        onboard,
        components: () => [input, not, output],
        wireCount: () => 2,
      }),
    );
    expect(missionStructureReadyForTest(mission, [input, not, output], 2)).toBe(true);
    expect(ready.primaryNext()).toMatchObject({ id: "test_structure", verb: "run_check" });
  });
});
