
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  halfAddBridgeSegments,
  needsBuildRescue,
  needsHalfAddWireBridge,
} from "./firstHour";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appSrcCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appSrcAll = appSrc + "\n" + appSrcCoach;

const missionSrc = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");

describe("half-adder wire bridge", () => {
  const board = [
    { id: "a", typeId: "C-INPUT", x: 180, y: 200, label: "A" },
    { id: "b", typeId: "C-INPUT", x: 180, y: 300, label: "B" },
    { id: "x", typeId: "C-XOR", x: 360, y: 180 },
    { id: "d", typeId: "C-AND", x: 360, y: 280 },
    { id: "s", typeId: "C-OUTPUT", x: 560, y: 194, label: "Sum" },
    { id: "c", typeId: "C-OUTPUT", x: 560, y: 294, label: "Carry" },
  ];

  it("needs 6 nets and fans A/B to both gates", () => {
    expect(needsHalfAddWireBridge("sf.half-add", board, [])).toBe(true);
    expect(
      needsHalfAddWireBridge(
        "sf.half-add",
        board,
        Array.from({ length: 6 }, () => ({ points: [0] })),
      ),
    ).toBe(false);
    const segs = halfAddBridgeSegments(board)!;
    expect(segs.aToXor[0]).toEqual({ x: 208, y: 214 });
    expect(segs.xorToSum.at(-1)).toEqual({ x: 560, y: 208 });
    expect(segs.andToCarry.at(-1)).toEqual({ x: 560, y: 308 });
  });

  it("UI + rescue + dual-output pred chip", () => {
    expect(
      needsBuildRescue({
        mission: { id: "sf.half-add", requirePrediction: true } as never,
        components: board,
        predictionLocked: true,
        wireCount: 2,
      }),
    ).toBe(true);
    expect(appSrcAll).toMatch(/needsHalfAddWireBridge/);
    expect(appSrcAll).toMatch(/Wire half-adder/);
    expect(missionSrc).toMatch(/data-pred-suggest-half/);
    expect(missionSrc).toMatch(/Sum=0 Carry=0|pred\.sum_0_carry_0/);
  });
});
