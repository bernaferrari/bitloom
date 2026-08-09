
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkMission, missionById, MISSIONS } from "./missions";
import {
  canAwardMissionClear,
  fullAddScaffoldReady,
  recommendedPlaceType,
  shouldArmWireAfterPlace,
} from "./firstHour";
import { nextMissionAfterClear } from "./nextMission";
import { setPredLocked, setPredDraft, resetPredGate } from "./predGate";

const here = dirname(fileURLToPath(import.meta.url));
const seeds = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");

function W(id: string, points: { x: number; y: number }[]) {
  return { id, points };
}

describe("full-add cert spine contract", () => {
  it("seed is I/O-only and arms XOR", () => {
    const b = seeds.split('kind === "full-add"')[1]?.split("if (kind ===")[0] ?? "";
    expect(b).toMatch(/Cin/);
    expect(b).toMatch(/Cout/);
    expect(b).not.toMatch(/placeComponent\([^)]*C-XOR/);
    expect(b).not.toMatch(/placeComponent\([^)]*C-OR/);
    expect(b).toMatch(/armPlaceType/);
  });

  it("place sequence XOR×2 → AND×2 → OR then clear → cmp-eq", () => {
    resetPredGate(true);
    const m = missionById("sf.full-add")!;
    expect(recommendedPlaceType(m, [])).toBe("C-XOR");
    expect(recommendedPlaceType(m, [{ typeId: "C-XOR" }])).toBe("C-XOR");
    expect(
      recommendedPlaceType(m, [{ typeId: "C-XOR" }, { typeId: "C-XOR" }]),
    ).toBe("C-AND");
    const almost = [
      { typeId: "C-XOR" },
      { typeId: "C-XOR" },
      { typeId: "C-AND" },
      { typeId: "C-AND" },
    ];
    expect(recommendedPlaceType(m, almost)).toBe("C-OR");
    expect(fullAddScaffoldReady([...almost, { typeId: "C-OR" }])).toBe(true);
    expect(shouldArmWireAfterPlace(m, "C-OR", [...almost, { typeId: "C-OR" }])).toBe(
      true,
    );

    const comps = [
      { id: "a", typeId: "C-INPUT", x: 100, y: 140, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 100, y: 220, label: "B" },
      { id: "c", typeId: "C-INPUT", x: 100, y: 300, label: "Cin" },
      { id: "x0", typeId: "C-XOR", x: 280, y: 140, label: "" },
      { id: "x1", typeId: "C-XOR", x: 440, y: 160, label: "" },
      { id: "a0", typeId: "C-AND", x: 280, y: 240, label: "" },
      { id: "a1", typeId: "C-AND", x: 280, y: 320, label: "" },
      { id: "o", typeId: "C-OR", x: 440, y: 280, label: "" },
      { id: "sum", typeId: "C-LED", x: 600, y: 166, label: "Sum" },
      { id: "cout", typeId: "C-LED", x: 600, y: 286, label: "Cout" },
    ] as never[];
    const wires = [
      W("w1", [{ x: 128, y: 154 }, { x: 280, y: 152 }]),
      W("w2", [{ x: 128, y: 234 }, { x: 280, y: 168 }]),
      W("w3", [{ x: 128, y: 154 }, { x: 280, y: 252 }]),
      W("w4", [{ x: 128, y: 234 }, { x: 280, y: 268 }]),
      W("w5", [{ x: 328, y: 160 }, { x: 440, y: 172 }]),
      W("w6", [{ x: 128, y: 314 }, { x: 440, y: 188 }]),
      W("w7", [{ x: 328, y: 160 }, { x: 280, y: 332 }]),
      W("w8", [{ x: 128, y: 314 }, { x: 280, y: 348 }]),
      W("w9", [{ x: 488, y: 180 }, { x: 600, y: 180 }]),
      W("w10", [{ x: 328, y: 260 }, { x: 440, y: 292 }]),
      W("w11", [{ x: 328, y: 340 }, { x: 440, y: 308 }]),
      W("w12", [{ x: 488, y: 300 }, { x: 600, y: 300 }]),
    ] as never[];

    const structure = checkMission(m, comps, wires);
    expect(structure.ok, structure.message).toBe(true);
    setPredDraft({ Sum: "0", Cout: "0" });
    setPredLocked(false);
    const awardOpts: {
      predictionLocked: boolean;
      structureOk: boolean;
      requirePrediction?: boolean;
      scaffold?: string;
      kind?: string;
    } = { structureOk: true, predictionLocked: false };
    if (m.requirePrediction !== undefined) awardOpts.requirePrediction = m.requirePrediction;
    if (m.scaffold !== undefined) awardOpts.scaffold = m.scaffold;
    if (m.kind !== undefined) awardOpts.kind = m.kind;
    expect(canAwardMissionClear(awardOpts)).toBe(false);
    setPredLocked(true);
    awardOpts.predictionLocked = true;
    expect(canAwardMissionClear(awardOpts)).toBe(true);

    expect(
      nextMissionAfterClear({
        completed: [
          "sf.blink",
          "sf.and",
          "sf.mux21",
          "sf.half-add",
          "sf.full-add",
        ],
        currentId: "sf.full-add",
        unlockedIds: new Set(MISSIONS.map((x) => x.id)),
        catalogIds: MISSIONS.map((x) => x.id),
      }),
    ).toBe("sf.cmp-eq");
  });
});
