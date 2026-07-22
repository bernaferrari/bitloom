
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { andBridgeSegments, needsAndWireBridge, needsBuildRescue } from "./firstHour";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const missionSrc = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");

describe("AND second-beat wire bridge", () => {
  const board = [
    { id: "a", typeId: "C-INPUT", x: 200, y: 200, label: "A" },
    { id: "b", typeId: "C-INPUT", x: 200, y: 280, label: "B" },
    { id: "g", typeId: "C-AND", x: 380, y: 220 },
    { id: "y", typeId: "C-OUTPUT", x: 560, y: 238, label: "Y" },
  ];

  it("needs 3 nets and builds A/B/Y segments", () => {
    expect(needsAndWireBridge("sf.and", board, [])).toBe(true);
    expect(needsAndWireBridge("sf.and", board, [{ points: [0] }, { points: [1] }, { points: [2] }])).toBe(false);
    const segs = andBridgeSegments(board)!;
    expect(segs.aToAnd[0]).toEqual({ x: 228, y: 214 });
    expect(segs.bToAnd[0]).toEqual({ x: 228, y: 294 });
    expect(segs.andToY.at(-1)).toEqual({ x: 560, y: 252 });
  });

  it("build rescue + UI + pred chip", () => {
    expect(
      needsBuildRescue({
        mission: { id: "sf.and", requirePrediction: true } as never,
        components: board,
        predictionLocked: true,
        wireCount: 0,
      }),
    ).toBe(true);
    expect(appSrc).toMatch(/needsAndWireBridge/);
    expect(appSrc).toMatch(/Wire A·B→AND→Y/);
    expect(missionSrc).toMatch(/data-pred-suggest-and/);
    expect(missionSrc).toMatch(/Y=0 if A=B=0 \(AND\)|pred\.y_0_if_a_b_0_and/);
  });
});
