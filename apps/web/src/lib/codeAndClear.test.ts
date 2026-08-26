import { describe, expect, it } from "vitest";
import { layoutCodeBlock, parseCodeBlock } from "@signal-foundry/simulator-js";
import { checkMission, missionById, buildScaffoldHint, MISSIONS } from "./missions";
import { nextMissionAfterClear } from "./nextMission";
import { recommendedPlaceType, scaffoldMissingTaughtGate } from "./firstHour";
import { seedForMissionId } from "./missionSeed";

function board(code: string) {
  const box = layoutCodeBlock(parseCodeBlock(code));
  const cx = 340,
    cy = 220;
  const pin = (name: string) => {
    const p = box.pins.find((x) => x.id === name || (x as { name?: string }).name === name)!;
    return { x: cx + p.offset.x, y: cy + p.offset.y };
  };
  const comps = [
    { id: "a", typeId: "C-INPUT", x: 160, y: 200, label: "A" },
    { id: "b", typeId: "C-INPUT", x: 160, y: 280, label: "B" },
    { id: "c", typeId: "C-CODE", x: cx, y: cy, label: "CODE", code },
    { id: "y", typeId: "C-LED", x: 560, y: 234, label: "Y" },
  ] as never[];
  const pa = pin("a"),
    pb = pin("b"),
    py = pin("y");
  const wires = [
    { id: "w1", points: [{ x: 188, y: 214 }, pa] },
    { id: "w2", points: [{ x: 188, y: 294 }, pb] },
    { id: "w3", points: [py, { x: 560, y: 248 }] },
  ] as never[];
  return { comps, wires };
}

describe("sf.code-and clear contract", () => {
  it("stub y=a does not clear; body must teach AND", () => {
    const m = missionById("sf.code-and")!;
    expect(buildScaffoldHint(m)).toMatch(/a and b/i);
    const { comps, wires } = board("def block(a, b) -> (y):\n  y = a\n");
    const stub = checkMission(m, comps, wires);
    expect(stub.ok).toBe(false);
    expect(stub.message || "").toMatch(/a and b|Edit the Code/i);
    expect(scaffoldMissingTaughtGate(m, comps)).toBe(true);
    expect(recommendedPlaceType(m, comps)).toBeNull();
  });

  it("good y = a and b clears with pin wires", () => {
    const m = missionById("sf.code-and")!;
    const { comps, wires } = board("def block(a, b) -> (y):\n  y = a and b\n");
    const good = checkMission(m, comps, wires);
    expect(good.ok, good.message).toBe(true);
    expect(scaffoldMissingTaughtGate(m, comps)).toBe(false);
  });

  it("next after code-and is cmos-inv", () => {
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
        ],
        currentId: "sf.code-and",
        unlockedIds: new Set(MISSIONS.map((x) => x.id)),
        catalogIds: MISSIONS.map((x) => x.id),
      }),
    ).toBe("sf.cmos-inv");
  });

  it("seed ships stub body, not free y = a and b", () => {
    expect(seedForMissionId("sf.code-and")).toBe("code-and");
    const m = missionById("sf.code-and")!;
    expect(buildScaffoldHint(m)).toMatch(/a and b/i);
    const { comps, wires } = board("def block(a, b) -> (y):\n  y = a\n");
    expect(checkMission(m, comps, wires).ok).toBe(false);
    const free = board("def block(a, b) -> (y):\n  y = a and b\n");
    expect(checkMission(m, free.comps, free.wires).ok).toBe(true);
  });
});
