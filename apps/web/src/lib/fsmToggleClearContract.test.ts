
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

describe("sf.fsm-toggle cert spine", () => {
  it("seed is I/O-only and arms XOR", () => {
    const b = seeds.split('kind === "fsm-toggle"')[1]?.split("if (kind ===")[0] ?? "";
    expect(b).toMatch(/label: "T"/);
    expect(b).toMatch(/CLK/);
    expect(b).not.toMatch(/placeComponent\([^)]*C-XOR/);
    expect(b).not.toMatch(/placeComponent\([^)]*C-REGISTER/);
    expect(b).toMatch(/armPlaceType/);
  });

  it("XOR then REGISTER; structure clear; next shift-reg", () => {
    resetPredGate();
    const m = missionById("sf.fsm-toggle")!;
    expect(recommendedPlaceType(m, [])).toBe("C-XOR");
    expect(recommendedPlaceType(m, [{ typeId: "C-XOR" }])).toBe("C-REGISTER");
    const comps = [
      { id: "t", typeId: "C-INPUT", x: 140, y: 190, label: "T" },
      { id: "clk", typeId: "C-INPUT", x: 140, y: 290, label: "CLK" },
      { id: "x", typeId: "C-XOR", x: 320, y: 188 },
      { id: "r", typeId: "C-REGISTER", x: 480, y: 192, label: "Qreg" },
      { id: "q", typeId: "C-OUTPUT", x: 640, y: 198, label: "Q" },
    ] as never[];
    expect(shouldArmWireAfterPlace(m, "C-REGISTER", comps)).toBe(true);
    const wires = [
      { id: "w1", points: [168, 204, 320, 200] },
      { id: "w2", points: [168, 304, 480, 220] },
      { id: "w3", points: [368, 208, 480, 204] },
      { id: "w4", points: [536, 212, 640, 212] },
      { id: "w5", points: [536, 212, 320, 216] },
    ] as never[];
    const structure = checkMission(m, comps, wires);
    expect(structure.ok, structure.message).toBe(true);
    setPredDraft({ Q: "0" });
    setPredLocked(false);
    expect(
      canAwardMissionClear({
        requirePrediction: m.requirePrediction,
        scaffold: m.scaffold,
        kind: m.kind,
        structureOk: true,
        predictionLocked: false,
      }),
    ).toBe(false);
    setPredLocked(true);
    expect(
      canAwardMissionClear({
        requirePrediction: m.requirePrediction,
        scaffold: m.scaffold,
        kind: m.kind,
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
        ],
        currentId: "sf.fsm-toggle",
        unlockedIds: new Set(MISSIONS.map((x) => x.id)),
        catalogIds: MISSIONS.map((x) => x.id),
      }),
    ).toBe("sf.shift-reg");
  });
});
