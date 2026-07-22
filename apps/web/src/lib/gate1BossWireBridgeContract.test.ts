
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  gate1BossNandBridgeSegments,
  needsBuildRescue,
  needsGate1BossWireBridge,
} from "./firstHour";
import { missionById, modelBlueprintAnswer, scoreBlueprintAnswer } from "./missions";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const missionSrc = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");

describe("gate1-boss living wire + static model", () => {
  const board = [
    { id: "a", typeId: "C-INPUT", x: 180, y: 200, label: "A" },
    { id: "b", typeId: "C-INPUT", x: 180, y: 300, label: "B" },
    { id: "n", typeId: "C-NAND", x: 380, y: 240 },
    { id: "y", typeId: "C-OUTPUT", x: 560, y: 246, label: "Y" },
  ];

  it("NAND bridge geometry + rescue", () => {
    expect(needsGate1BossWireBridge("sf.gate1-boss", board, [])).toBe(true);
    const segs = gate1BossNandBridgeSegments(board)!;
    expect(segs.aToN[0]).toEqual({ x: 208, y: 214 });
    expect(segs.nToY.at(-1)).toEqual({ x: 560, y: 260 });
    expect(
      needsBuildRescue({
        mission: { id: "sf.gate1-boss", requirePrediction: true } as never,
        components: board,
        predictionLocked: true,
        wireCount: 1,
      }),
    ).toBe(true);
  });

  it("static finale model passes minPhrases 5", () => {
    const m = missionById("sf.gate1-boss")!;
    const ans = modelBlueprintAnswer(m.blueprint!);
    expect(scoreBlueprintAnswer(ans, m.blueprint!).ok).toBe(true);
    expect(appSrc).toMatch(/Wire boss NAND/);
    expect(appSrc).toMatch(/boss static finale|STATIC FINALE/i);
    expect(missionSrc).toMatch(/data-pred-suggest-boss/);
  });
});
