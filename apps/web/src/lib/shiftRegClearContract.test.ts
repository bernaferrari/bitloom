
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById, MISSIONS } from "./missions";
import {
  canAwardMissionClear,
  recommendedPlaceType,
  shouldArmWireAfterPlace,
} from "./firstHour";
import { nextMissionAfterClear } from "./nextMission";
import { setPredDraft, setPredLocked, resetPredGate } from "./predGate";

const here = dirname(fileURLToPath(import.meta.url));
const seeds = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");

describe("sf.shift-reg cert spine", () => {
  it("seed is I/O-only and arms REGISTER", () => {
    const b = seeds.split('kind === "shift-reg"')[1]?.split("if (kind ===")[0] ?? "";
    expect(b).toMatch(/Q0/);
    expect(b).toMatch(/Q1/);
    expect(b).not.toMatch(/placeComponent\([^)]*C-REGISTER/);
    expect(b).toMatch(/armPlaceType/);
  });

  it("two registers; structure clear; next gate1-boss", () => {
    const m = missionById("sf.shift-reg")!;
    resetPredGate(m.requirePrediction === true);
    expect(recommendedPlaceType(m, [])).toBe("C-REGISTER");
    expect(recommendedPlaceType(m, [{ typeId: "C-REGISTER" }])).toBe("C-REGISTER");
    expect(
      recommendedPlaceType(m, [{ typeId: "C-REGISTER" }, { typeId: "C-REGISTER" }]),
    ).toBeNull();
    const comps = [
      { id: "d", typeId: "C-INPUT", x: 120, y: 200, label: "D" },
      { id: "clk", typeId: "C-INPUT", x: 120, y: 300, label: "CLK" },
      { id: "r0", typeId: "C-REGISTER", x: 320, y: 200, label: "r0" },
      { id: "r1", typeId: "C-REGISTER", x: 500, y: 200, label: "r1" },
      { id: "q0", typeId: "C-LED", x: 680, y: 180, label: "Q0" },
      { id: "q1", typeId: "C-LED", x: 680, y: 260, label: "Q1" },
    ] as never[];
    expect(shouldArmWireAfterPlace(m, "C-REGISTER", comps)).toBe(true);
    const wires = [
      { id: "w1", points: [148, 214, 320, 212] },
      { id: "w2", points: [148, 314, 280, 314, 280, 228, 320, 228] },
      { id: "w3", points: [320, 228, 500, 228] },
      { id: "w4", points: [376, 220, 500, 212] },
      { id: "w5", points: [376, 220, 420, 220, 420, 194, 680, 194] },
      { id: "w6", points: [556, 220, 620, 220, 620, 274, 680, 274] },
    ] as never[];
    const structure = checkMission(m, comps, wires);
    expect(structure.ok, structure.message).toBe(true);
    setPredDraft({ Q0: "0", Q1: "0" });
    setPredLocked(false);
    expect(
      canAwardMissionClear({
        ...(m.requirePrediction !== undefined ? { requirePrediction: m.requirePrediction } : {}),
        ...(m.scaffold !== undefined ? { scaffold: m.scaffold } : {}),
        ...(m.kind !== undefined ? { kind: m.kind } : {}),
        structureOk: true,
        predictionLocked: false,
      }),
    ).toBe(false);
    setPredLocked(true);
    expect(
      canAwardMissionClear({
        ...(m.requirePrediction !== undefined ? { requirePrediction: m.requirePrediction } : {}),
        ...(m.scaffold !== undefined ? { scaffold: m.scaffold } : {}),
        ...(m.kind !== undefined ? { kind: m.kind } : {}),
        structureOk: true,
        predictionLocked: true,
      }),
    ).toBe(true);
    expect(
      nextMissionAfterClear({
        completed: [
          "sf.blink",
          "sf.and",
          "sf.mux21",
          "sf.half-add",
          "sf.full-add",
          "sf.cmp-eq",
          "sf.code-and",
          "sf.cmos-inv",
          "sf.or-static",
          "sf.voltage",
          "sf.fsm-door",
          "sf.fsm-toggle",
          "sf.shift-reg",
        ],
        currentId: "sf.shift-reg",
        unlockedIds: new Set(MISSIONS.map((x) => x.id)),
        catalogIds: MISSIONS.map((x) => x.id),
      }),
    ).toBe("sf.gate1-boss");
  });
});
