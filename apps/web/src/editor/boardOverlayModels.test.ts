import { describe, expect, it } from "vitest";
import { missionById } from "../lib/missions";
import {
  buildBuildRescueModel,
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
});
