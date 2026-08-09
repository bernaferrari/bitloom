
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

describe("sf.reg-hold cert spine", () => {
  it("seed is I/O-only and arms REGISTER", () => {
    const b = seeds.split('kind === "reg-hold"')[1]?.split("if (kind ===")[0] ?? "";
    expect(b).toMatch(/label: "D"/);
    expect(b).toMatch(/CLK/);
    expect(b).not.toMatch(/placeComponent\([^)]*C-REGISTER/);
    expect(b).toMatch(/armPlaceType/);
  });

  it("structure clear with predict; next timing-delay", () => {
    const m = missionById("sf.reg-hold")!;
    resetPredGate(m.requirePrediction === true);
    expect(recommendedPlaceType(m, [])).toBe("C-REGISTER");
    const comps = [
      { id: "d", typeId: "C-INPUT", x: 180, y: 200, label: "D" },
      { id: "clk", typeId: "C-INPUT", x: 180, y: 280, label: "CLK" },
      { id: "r", typeId: "C-REGISTER", x: 360, y: 202, label: "hold" },
      { id: "q", typeId: "C-LED", x: 560, y: 208, label: "Q" },
    ] as never[];
    expect(shouldArmWireAfterPlace(m, "C-REGISTER", comps)).toBe(true);
    const wires = [
      { id: "w1", points: [208, 214, 360, 214] },
      { id: "w2", points: [208, 294, 360, 230] },
      { id: "w3", points: [416, 222, 560, 222] },
    ] as never[];
    const structure = checkMission(m, comps, wires);
    expect(structure.ok, structure.message).toBe(true);
    setPredDraft({ Q: "0" });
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
          "sf.gate1-boss",
          "sf.reg-hold",
        ],
        currentId: "sf.reg-hold",
        unlockedIds: new Set(MISSIONS.map((x) => x.id)),
        catalogIds: MISSIONS.map((x) => x.id),
      }),
    ).toBe("sf.timing-delay");
  });
});
