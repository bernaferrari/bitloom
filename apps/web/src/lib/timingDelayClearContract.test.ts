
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

describe("sf.timing-delay cert spine", () => {
  it("seed is I/O-only and arms NOT", () => {
    const b = seeds.split('kind === "timing-not"')[1]?.split("if (kind ===")[0] ?? "";
    expect(b).toMatch(/C-INPUT/);
    expect(b).toMatch(/C-LED/);
    expect(b).not.toMatch(/placeComponent\([^)]*C-NOT/);
    expect(b).toMatch(/armPlaceType/);
    expect(missionById("sf.timing-delay")!.seed).toBe("timing-not");
  });

  it("timed settle passes; next rv32i-sum", () => {
    const m = missionById("sf.timing-delay")!;
    resetPredGate(!!m.requirePrediction);
    expect(recommendedPlaceType(m, [])).toBe("C-NOT");
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 200, y: 220, label: "A" },
      { id: "n", typeId: "C-NOT", x: 380, y: 220 },
      { id: "y", typeId: "C-LED", x: 560, y: 220, label: "Y" },
    ] as never[];
    expect(shouldArmWireAfterPlace(m, "C-NOT", comps)).toBe(true);
    const wires = [
      { id: "w1", points: [228, 234, 380, 234] },
      { id: "w2", points: [420, 234, 560, 234] },
    ] as never[];
    const structure = checkMission(m, comps, wires);
    expect(structure.ok, structure.message).toBe(true);
    setPredDraft({ Y: "1" });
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
          "sf.timing-delay",
        ],
        currentId: "sf.timing-delay",
        unlockedIds: new Set(MISSIONS.map((x) => x.id)),
        catalogIds: MISSIONS.map((x) => x.id),
      }),
    ).toBe("sf.rv32i-sum");
  });
});
