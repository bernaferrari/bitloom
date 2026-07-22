
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { muxBridgeSegments, needsBuildRescue, needsMuxWireBridge } from "./firstHour";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const missionSrc = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");

describe("MUX pick-a-lane wire bridge", () => {
  const board = [
    { id: "a", typeId: "C-INPUT", x: 160, y: 180, label: "A" },
    { id: "b", typeId: "C-INPUT", x: 160, y: 240, label: "B" },
    { id: "s", typeId: "C-INPUT", x: 160, y: 300, label: "S" },
    { id: "m", typeId: "C-MUX2", x: 360, y: 200 },
    { id: "y", typeId: "C-OUTPUT", x: 560, y: 204, label: "Y" },
  ];

  it("needs 4 nets and routes A/B/S/Y", () => {
    expect(needsMuxWireBridge("sf.mux21", board, [])).toBe(true);
    expect(
      needsMuxWireBridge("sf.mux21", board, [
        { points: [0] },
        { points: [1] },
        { points: [2] },
        { points: [3] },
      ]),
    ).toBe(false);
    const segs = muxBridgeSegments(board)!;
    expect(segs.aToM[0]).toEqual({ x: 188, y: 194 });
    expect(segs.mToY.at(-1)).toEqual({ x: 560, y: 218 });
  });

  it("UI + rescue + pred chip", () => {
    expect(
      needsBuildRescue({
        mission: { id: "sf.mux21", requirePrediction: true } as never,
        components: board,
        predictionLocked: true,
        wireCount: 1,
      }),
    ).toBe(true);
    expect(appSrc).toMatch(/needsMuxWireBridge/);
    expect(appSrc).toMatch(/Wire A\/B\/S→MUX→Y/);
    expect(missionSrc).toMatch(/data-pred-suggest-mux/);
  });
});
