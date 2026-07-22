
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  fsmToggleBridgeSegments,
  needsBuildRescue,
  needsFsmToggleWireBridge,
} from "./firstHour";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const missionSrc = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");

describe("T-FF toggle wire bridge", () => {
  const board = [
    { id: "t", typeId: "C-INPUT", x: 140, y: 190, label: "T" },
    { id: "c", typeId: "C-INPUT", x: 140, y: 290, label: "CLK" },
    { id: "x", typeId: "C-XOR", x: 320, y: 180 },
    { id: "r", typeId: "C-REGISTER", x: 460, y: 180 },
    { id: "q", typeId: "C-OUTPUT", x: 640, y: 198, label: "Q" },
  ];

  it("needs 5 nets for T-FF topology", () => {
    expect(needsFsmToggleWireBridge("sf.fsm-toggle", board, [])).toBe(true);
    expect(
      needsFsmToggleWireBridge(
        "sf.fsm-toggle",
        board,
        Array.from({ length: 5 }, () => ({ points: [0] })),
      ),
    ).toBe(false);
    const segs = fsmToggleBridgeSegments(board)!;
    expect(segs.tToXor[0]).toEqual({ x: 168, y: 204 });
    expect(segs.qToOut.at(-1)).toEqual({ x: 640, y: 212 });
  });

  it("UI + rescue + pred", () => {
    expect(
      needsBuildRescue({
        mission: { id: "sf.fsm-toggle", requirePrediction: true } as never,
        components: board,
        predictionLocked: true,
        wireCount: 2,
      }),
    ).toBe(true);
    expect(appSrc).toMatch(/Wire T-FF/);
    expect(appSrc).toMatch(/fsmToggleBridgeSegments/);
    expect(missionSrc).toMatch(/data-pred-suggest-tff/);
  });
});
