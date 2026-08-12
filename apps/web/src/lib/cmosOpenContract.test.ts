
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  cmosInvInspectSatisfied,
  needsBuildRescue,
  needsCmosOpen,
  needsFirstLightWireBridge,
} from "./firstHour";

const here = dirname(fileURLToPath(import.meta.url));

const appSrcCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs

describe("CMOS open the inverter", () => {
  const board = [
    { id: "a", typeId: "C-INPUT", x: 200, y: 260, label: "A" },
    { id: "n", typeId: "C-NOT", x: 360, y: 260 },
    { id: "y", typeId: "C-LED", x: 520, y: 260, label: "Y" },
  ];

  it("needs open until forge; wire cliff shared with first light", () => {
    expect(
      needsCmosOpen({
        missionId: "sf.cmos-inv",
        components: board,
        wires: [
          { points: [0] },
          { points: [1] },
        ],
        forgeOpened: false,
      }),
    ).toBe(true);
    expect(
      needsCmosOpen({
        missionId: "sf.cmos-inv",
        components: board,
        wires: [
          { points: [0] },
          { points: [1] },
        ],
        forgeOpened: true,
      }),
    ).toBe(false);
    expect(needsFirstLightWireBridge("sf.cmos-inv", board, [])).toBe(true);
    expect(
      cmosInvInspectSatisfied({ structureOk: true, forgeOpened: true }),
    ).toBe(true);
  });

  it("UI + rescue", () => {
    expect(
      needsBuildRescue({
        mission: { id: "sf.cmos-inv", requirePrediction: true } as never,
        components: board,
        predictionLocked: true,
        wireCount: 2,
        forgeOpened: false,
      }),
    ).toBe(true);

  });
});
