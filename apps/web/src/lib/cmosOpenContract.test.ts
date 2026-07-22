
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
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appSrcCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appSrcAll = appSrc + "\n" + appSrcCoach;

const missionSrc = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");

describe("CMOS open the inverter", () => {
  const board = [
    { id: "a", typeId: "C-INPUT", x: 200, y: 260, label: "A" },
    { id: "n", typeId: "C-NOT", x: 360, y: 260 },
    { id: "y", typeId: "C-OUTPUT", x: 520, y: 260, label: "Y" },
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
    expect(appSrcAll).toMatch(/Wire NOT \+ open CMOS depth|open CMOS depth/);
    expect(appSrcAll).toMatch(/markCmosForgeOpened/);
    expect(appSrcAll).toMatch(/setImplLevel\("cmos"\)/);
    expect(missionSrc).toMatch(/data-pred-suggest-cmos/);
  });
});
