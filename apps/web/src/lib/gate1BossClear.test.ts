import { describe, expect, it } from "vitest";
import {
  checkMission,
  missionById,
  buildScaffoldHint,
  scoreBlueprintAnswer,
  MISSIONS,
} from "./missions";
import {
  recommendedPlaceType,
  shouldArmWireAfterPlace,
  scaffoldMissingTaughtGate,
  canAwardMissionClear,
} from "./firstHour";
import { nextMissionAfterClear } from "./nextMission";
import { setPredDraft, setPredLocked, resetPredGate } from "./predGate";
import { seedForMissionId } from "./missionSeed";

describe("sf.gate1-boss living contract", () => {
  it("seed is I/O only — no free NAND", () => {
    expect(seedForMissionId("sf.gate1-boss")).toBe("gate1-boss");
    const m = missionById("sf.gate1-boss")!;
    expect(recommendedPlaceType(m, [])).toBe("C-NAND");
    expect(
      scaffoldMissingTaughtGate(m, [
        { typeId: "C-INPUT" },
        { typeId: "C-INPUT" },
        { typeId: "C-LED" },
      ]),
    ).toBe(true);
  });

  it("sequences NAND place; I/O fails; full NAND can pass table", () => {
    const m = missionById("sf.gate1-boss")!;
    expect(buildScaffoldHint(m)).toMatch(/NAND/i);
    expect(recommendedPlaceType(m, [])).toBe("C-NAND");
    expect(
      scaffoldMissingTaughtGate(m, [
        { typeId: "C-INPUT" },
        { typeId: "C-INPUT" },
        { typeId: "C-LED" },
      ]),
    ).toBe(true);
    const io = [
      { id: "a", typeId: "C-INPUT", x: 180, y: 200, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 180, y: 300, label: "B" },
      { id: "y", typeId: "C-LED", x: 560, y: 246, label: "Y" },
    ] as never[];
    const fail = checkMission(m, io, [] as never[]);
    expect(fail.ok).toBe(false);
    expect(fail.message || "").toMatch(/NAND|Boss living/i);

    const comps = [...io, { id: "n", typeId: "C-NAND", x: 380, y: 240, label: "" }] as never[];
    const wires = [
      {
        id: "w1",
        points: [
          { x: 208, y: 214 },
          { x: 380, y: 252 },
        ],
      },
      {
        id: "w2",
        points: [
          { x: 208, y: 314 },
          { x: 380, y: 268 },
        ],
      },
      {
        id: "w3",
        points: [
          { x: 428, y: 260 },
          { x: 560, y: 260 },
        ],
      },
    ] as never[];
    expect(shouldArmWireAfterPlace(m, "C-NAND", [{ typeId: "C-NAND" }])).toBe(true);
    const ok = checkMission(m, comps, wires);
    expect(ok.ok, ok.message).toBe(true);
  });

  it("living needs prediction lock; static finale then next reg-hold", () => {
    const m = missionById("sf.gate1-boss")!;
    resetPredGate(!!m.requirePrediction);
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 180, y: 200, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 180, y: 300, label: "B" },
      { id: "y", typeId: "C-LED", x: 560, y: 246, label: "Y" },
      { id: "n", typeId: "C-NAND", x: 380, y: 240, label: "" },
    ] as never[];
    const wires = [
      {
        id: "w1",
        points: [
          { x: 208, y: 214 },
          { x: 380, y: 252 },
        ],
      },
      {
        id: "w2",
        points: [
          { x: 208, y: 314 },
          { x: 380, y: 268 },
        ],
      },
      {
        id: "w3",
        points: [
          { x: 428, y: 260 },
          { x: 560, y: 260 },
        ],
      },
    ] as never[];
    expect(checkMission(m, comps, wires).ok).toBe(true);
    setPredDraft({ Y: "1" });
    setPredLocked(false);
    expect(
      canAwardMissionClear({
        requirePrediction: true,
        ...(m.scaffold !== undefined ? { scaffold: m.scaffold } : {}),
        ...(m.kind !== undefined ? { kind: m.kind } : {}),
        structureOk: true,
        predictionLocked: false,
      }),
    ).toBe(false);
    setPredLocked(true);
    expect(
      canAwardMissionClear({
        requirePrediction: true,
        ...(m.scaffold !== undefined ? { scaffold: m.scaffold } : {}),
        ...(m.kind !== undefined ? { kind: m.kind } : {}),
        structureOk: true,
        predictionLocked: true,
      }),
    ).toBe(true);

    const staticOk = scoreBlueprintAnswer(
      "De Morgan: NOT(A AND B) = NOT A OR NOT B. Static CMOS NAND2 uses four FETs. Holding Y needs a register for state/memory. VOH=3.0 is illegal vs VIH=3.5 (noise margin).",
      m.blueprint!,
    );
    expect(staticOk.ok).toBe(true);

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
        ],
        currentId: "sf.gate1-boss",
        unlockedIds: new Set(MISSIONS.map((x) => x.id)),
        catalogIds: MISSIONS.map((x) => x.id),
      }),
    ).toBe("sf.reg-hold");
  });
});
