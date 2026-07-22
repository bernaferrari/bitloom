
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  needsBuildRescue,
  needsShiftRegWireBridge,
  shiftRegBridgeSegments,
} from "./firstHour";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appSrcCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appSrcAll = appSrc + "\n" + appSrcCoach;

const missionSrc = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");

describe("shift-reg wire bridge", () => {
  const board = [
    { id: "d", typeId: "C-INPUT", x: 120, y: 200, label: "D" },
    { id: "c", typeId: "C-INPUT", x: 120, y: 300, label: "CLK" },
    { id: "r0", typeId: "C-REGISTER", x: 320, y: 190 },
    { id: "r1", typeId: "C-REGISTER", x: 480, y: 190 },
    { id: "q0", typeId: "C-OUTPUT", x: 680, y: 206, label: "Q0" },
    { id: "q1", typeId: "C-OUTPUT", x: 680, y: 280, label: "Q1" },
  ];

  it("needs 6 nets D→r0→r1", () => {
    expect(needsShiftRegWireBridge("sf.shift-reg", board, [])).toBe(true);
    expect(
      needsShiftRegWireBridge(
        "sf.shift-reg",
        board,
        Array.from({ length: 6 }, () => ({ points: [0] })),
      ),
    ).toBe(false);
    const segs = shiftRegBridgeSegments(board)!;
    expect(segs.dToR0[0]).toEqual({ x: 148, y: 214 });
    expect(segs.r1ToQ1.at(-1)).toEqual({ x: 680, y: 294 });
    expect(segs.r0Id).toBe("r0");
  });

  it("UI + rescue + pred", () => {
    expect(
      needsBuildRescue({
        mission: { id: "sf.shift-reg", requirePrediction: true } as never,
        components: board,
        predictionLocked: true,
        wireCount: 2,
      }),
    ).toBe(true);
    expect(appSrcAll).toMatch(/Wire shift chain/);
    expect(appSrcAll).toMatch(/shiftRegBridgeSegments/);
    expect(missionSrc).toMatch(/data-pred-suggest-shift/);
  });
});
