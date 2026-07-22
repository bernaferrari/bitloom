
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  firstLightBridgeSegments,
  needsBuildRescue,
  needsFirstLightWireBridge,
} from "./firstHour";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("first-light wire bridge (stranger 5‑min cliff)", () => {
  const board = [
    { id: "a", typeId: "C-INPUT", x: 200, y: 260, label: "A" },
    { id: "n", typeId: "C-NOT", x: 360, y: 260 },
    { id: "y", typeId: "C-OUTPUT", x: 520, y: 260, label: "Y" },
  ];

  it("needs bridge when NOT placed and wires thin", () => {
    expect(needsFirstLightWireBridge("sf.blink", board, [])).toBe(true);
    expect(needsFirstLightWireBridge("sf.blink", board, [{ points: [1, 2, 3, 4] }])).toBe(true);
    expect(
      needsFirstLightWireBridge("sf.blink", board, [
        { points: [1, 2, 3, 4] },
        { points: [5, 6, 7, 8] },
      ]),
    ).toBe(false);
    expect(needsFirstLightWireBridge("sf.and", board, [])).toBe(false);
  });

  it("segments connect A out → NOT in and NOT out → Y in", () => {
    const segs = firstLightBridgeSegments(board)!;
    expect(segs.aToNot[0]).toEqual({ x: 228, y: 274 });
    expect(segs.aToNot.at(-1)).toEqual({ x: 360, y: 274 });
    expect(segs.notToY[0]).toEqual({ x: 400, y: 274 });
    expect(segs.notToY.at(-1)).toEqual({ x: 520, y: 274 });
    expect(appSrc).toMatch(/data-wire-bridge/);
    expect(appSrc).toMatch(/Wire A→NOT→Y/);
    expect(appSrc).toMatch(/runMissionCheckRef|runMissionCheck\(\)/);
    expect(appSrc).toMatch(/Bridge wired A→NOT→Y/);
  });

  it("build rescue stays up after NOT until wires exist", () => {
    expect(
      needsBuildRescue({
        mission: { id: "sf.blink", requirePrediction: true } as never,
        components: board,
        predictionLocked: true,
        wireCount: 0,
      }),
    ).toBe(true);
    expect(
      needsBuildRescue({
        mission: { id: "sf.blink", requirePrediction: true } as never,
        components: board,
        predictionLocked: true,
        wireCount: 2,
      }),
    ).toBe(false);
    expect(appSrc).toMatch(/wireCount:\s*wireCount\(\)/);
  });
});
