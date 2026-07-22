
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { nextMissionAfterClear } from "./nextMission";
import { MISSIONS } from "./missions";
import { checkMission, missionById, buildScaffoldHint } from "./missions";
import { recommendedPlaceType, shouldArmWireAfterPlace, scaffoldMissingTaughtGate } from "./firstHour";

const wired = {
  comps: [
    { id: "a", typeId: "C-INPUT", x: 180, y: 200, label: "A" },
    { id: "b", typeId: "C-INPUT", x: 180, y: 280, label: "B" },
    { id: "x", typeId: "C-XOR", x: 360, y: 220, label: "" },
    { id: "n", typeId: "C-NOT", x: 480, y: 228, label: "" },
    { id: "y", typeId: "C-OUTPUT", x: 620, y: 228, label: "Y" },
  ] as never[],
  wires: [
    { id: "w1", points: [{ x: 208, y: 214 }, { x: 360, y: 232 }] },
    {
      id: "w2",
      points: [
        { x: 208, y: 294 },
        { x: 300, y: 294 },
        { x: 300, y: 248 },
        { x: 360, y: 248 },
      ],
    },
    { id: "w3", points: [{ x: 408, y: 240 }, { x: 480, y: 242 }] },
    { id: "w4", points: [{ x: 520, y: 242 }, { x: 620, y: 242 }] },
  ] as never[],
};

describe("sf.cmp-eq clear contract", () => {
  it("seed is I/O-only and arms XNOR", () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const seeds = readFileSync(join(here, "../editor/starterSeeds.ts"), "utf8");
    const b = seeds.split('kind === "cmp-eq"')[1]?.split("if (kind ===")[0] ?? "";
    expect(b).toMatch(/C-INPUT/);
    expect(b).not.toMatch(/placeComponent\([^)]*C-XOR/);
    expect(b).not.toMatch(/placeComponent\([^)]*C-NOT/);
    expect(b).toMatch(/armPlaceType/);
    expect(b).toMatch(/C-XNOR/);
  });

  it("after clear next cert is code-and", () => {
    expect(
      nextMissionAfterClear({
        completed: [
          "sf.blink",
          "sf.and",
          "sf.mux21",
          "sf.half-add",
          "sf.full-add",
          "sf.cmp-eq",
        ],
        currentId: "sf.cmp-eq",
        unlockedIds: new Set(MISSIONS.map((m) => m.id)),
        catalogIds: MISSIONS.map((m) => m.id),
      }),
    ).toBe("sf.code-and");
  });

  it("sequences XNOR (or XOR→NOT) before wire", () => {
    const m = missionById("sf.cmp-eq")!;
    expect(recommendedPlaceType(m, [])).toBe("C-XNOR");
    expect(recommendedPlaceType(m, [{ typeId: "C-XNOR" }])).toBeNull();
    expect(recommendedPlaceType(m, [{ typeId: "C-XOR" }])).toBe("C-NOT");
    expect(shouldArmWireAfterPlace(m, "C-XNOR", [{ typeId: "C-XNOR" }])).toBe(true);
    expect(shouldArmWireAfterPlace(m, "C-XOR", [{ typeId: "C-XOR" }])).toBe(false);
    expect(
      shouldArmWireAfterPlace(m, "C-NOT", [{ typeId: "C-XOR" }, { typeId: "C-NOT" }]),
    ).toBe(true);
    expect(buildScaffoldHint(m)).toMatch(/XNOR/i);
  });

  it("I/O-only fails structure; full XNOR passes", () => {
    const m = missionById("sf.cmp-eq")!;
    const io = wired.comps.filter((c: { typeId: string }) =>
      c.typeId === "C-INPUT" || c.typeId === "C-OUTPUT",
    ) as never[];
    expect(scaffoldMissingTaughtGate(m, io)).toBe(true);
    const fail = checkMission(m, io, [] as never[]);
    expect(fail.ok).toBe(false);
    expect(fail.message || "").toMatch(/XOR|XNOR|Equality/i);
    const ok = checkMission(m, wired.comps, wired.wires);
    expect(ok.ok, ok.message).toBe(true);
    const xnorComps = [
      { id: "a", typeId: "C-INPUT", x: 180, y: 200, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 180, y: 280, label: "B" },
      { id: "g", typeId: "C-XNOR", x: 360, y: 220, label: "" },
      { id: "y", typeId: "C-OUTPUT", x: 620, y: 228, label: "Y" },
    ] as never[];
    const xnorWires = [
      { id: "w1", points: [{ x: 208, y: 214 }, { x: 360, y: 232 }] },
      { id: "w2", points: [{ x: 208, y: 294 }, { x: 360, y: 248 }] },
      { id: "w3", points: [{ x: 408, y: 240 }, { x: 620, y: 242 }] },
    ] as never[];
    expect(scaffoldMissingTaughtGate(m, xnorComps)).toBe(false);
    const okX = checkMission(m, xnorComps, xnorWires);
    expect(okX.ok, okX.message).toBe(true);
  });
});
