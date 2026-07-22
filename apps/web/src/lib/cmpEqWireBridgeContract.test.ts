
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { cmpEqBridgeSegments, needsBuildRescue, needsCmpEqWireBridge } from "./firstHour";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const missionSrc = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");

describe("cmp-eq XNOR wire bridge", () => {
  const board = [
    { id: "a", typeId: "C-INPUT", x: 180, y: 200, label: "A" },
    { id: "b", typeId: "C-INPUT", x: 180, y: 280, label: "B" },
    { id: "x", typeId: "C-XOR", x: 360, y: 220 },
    { id: "n", typeId: "C-NOT", x: 480, y: 220 },
    { id: "y", typeId: "C-OUTPUT", x: 620, y: 228, label: "Y" },
  ];

  it("needs 4 nets A/B→XOR→NOT→Y", () => {
    expect(needsCmpEqWireBridge("sf.cmp-eq", board, [])).toBe(true);
    expect(
      needsCmpEqWireBridge(
        "sf.cmp-eq",
        board,
        Array.from({ length: 4 }, () => ({ points: [0] })),
      ),
    ).toBe(false);
    const segs = cmpEqBridgeSegments(board)!;
    expect(segs.aToXor[0]).toEqual({ x: 208, y: 214 });
    expect(segs.notToY.at(-1)).toEqual({ x: 620, y: 242 });
  });

  it("accepts direct C-XNOR with 3 nets", () => {
    const xnorBoard = [
      { id: "a", typeId: "C-INPUT", x: 180, y: 200, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 180, y: 280, label: "B" },
      { id: "g", typeId: "C-XNOR", x: 360, y: 220 },
      { id: "y", typeId: "C-OUTPUT", x: 620, y: 228, label: "Y" },
    ];
    expect(needsCmpEqWireBridge("sf.cmp-eq", xnorBoard, [])).toBe(true);
    expect(
      needsCmpEqWireBridge(
        "sf.cmp-eq",
        xnorBoard,
        Array.from({ length: 3 }, () => ({ points: [0] })),
      ),
    ).toBe(false);
    const segs = cmpEqBridgeSegments(xnorBoard)!;
    expect(segs.xorToNot).toEqual([]);
    expect(segs.aToXor[0]).toEqual({ x: 208, y: 214 });
    expect(segs.notToY.at(-1)).toEqual({ x: 620, y: 242 });
  });

  it("UI + rescue + pred chip", () => {
    expect(
      needsBuildRescue({
        mission: { id: "sf.cmp-eq", requirePrediction: true } as never,
        components: board,
        predictionLocked: true,
        wireCount: 1,
      }),
    ).toBe(true);
    expect(appSrc).toMatch(/needsCmpEqWireBridge/);
    expect(appSrc).toMatch(/Wire XNOR/);
    expect(missionSrc).toMatch(/data-pred-suggest-cmp/);
    expect(missionSrc).toMatch(/Y=1 if A=B=0 \(equal\)|pred\.y_1_if_a_b_0_equal/);
  });
});
