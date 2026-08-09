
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
import { setPredLocked, setPredDraft, resetPredGate } from "./predGate";

const here = dirname(fileURLToPath(import.meta.url));
const seeds = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");

describe("half-add cert spine contract", () => {
  it("seed is I/O-only and arms XOR first", () => {
    const b = seeds.split('kind === "half-add"')[1]?.split("if (kind ===")[0] ?? "";
    expect(b).toMatch(/Sum/);
    expect(b).toMatch(/Carry/);
    expect(b).not.toMatch(/placeComponent\([^)]*C-XOR/);
    expect(b).not.toMatch(/placeComponent\([^)]*C-AND/);
    expect(b).toMatch(/armPlaceType/);
  });

  it("XOR then AND place sequence and next is full-add", () => {
    const m = missionById("sf.half-add")!;
    resetPredGate(!!m.requirePrediction);
    expect(recommendedPlaceType(m, [])).toBe("C-XOR");
    expect(recommendedPlaceType(m, [{ typeId: "C-XOR" }])).toBe("C-AND");

    const comps = [
      { id: "a", typeId: "C-INPUT", x: 180, y: 200, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 180, y: 300, label: "B" },
      { id: "x", typeId: "C-XOR", x: 360, y: 200, label: "" },
      { id: "g", typeId: "C-AND", x: 360, y: 300, label: "" },
      { id: "s", typeId: "C-LED", x: 560, y: 194, label: "Sum" },
      { id: "c", typeId: "C-LED", x: 560, y: 294, label: "Carry" },
    ];

    // Wire arm only after AND exists (not on first XOR alone)
    expect(shouldArmWireAfterPlace(m, "C-XOR", comps.filter((c) => c.typeId !== "C-AND"))).toBe(false);
    expect(shouldArmWireAfterPlace(m, "C-AND", comps)).toBe(true);

    const wires = [
      { id: "w1", points: [{ x: 208, y: 214 }, { x: 360, y: 214 }] },
      { id: "w2", points: [{ x: 208, y: 314 }, { x: 360, y: 226 }] },
      { id: "w3", points: [{ x: 408, y: 220 }, { x: 560, y: 208 }] },
      { id: "w4", points: [{ x: 208, y: 214 }, { x: 360, y: 314 }] },
      { id: "w5", points: [{ x: 208, y: 314 }, { x: 360, y: 326 }] },
      { id: "w6", points: [{ x: 408, y: 320 }, { x: 560, y: 308 }] },
    ] as never[];

    const structure = checkMission(m, comps as never[], wires);
    expect(structure.ok, structure.message).toBe(true);
    setPredDraft({ Sum: "0", Carry: "0" });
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
        completed: ["sf.blink", "sf.and", "sf.mux21", "sf.half-add"],
        currentId: "sf.half-add",
        unlockedIds: new Set(MISSIONS.map((x) => x.id)),
        catalogIds: MISSIONS.map((x) => x.id),
      }),
    ).toBe("sf.full-add");
  });
});
