import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  hasPrimaryAssembleCoach,
  needsOrCoverAssemble,
  needsOrCoverWireBridge,
  orCoverBridgeSegments,
  orCoverTextbookPlan,
  recommendedPlaceType,
  scaffoldMissingTaughtGate,
} from "./firstHour";
import { missionById } from "./missions";

describe("or-cover living assemble coach (MIT boolean beat)", () => {
  it("recommends OR and detects missing taught gate", () => {
    expect(hasPrimaryAssembleCoach("sf.or-cover")).toBe(true);
    expect(missionById("sf.or-cover")?.scaffold).toBe("living");
    expect(recommendedPlaceType(missionById("sf.or-cover")!, [])).toBe("C-OR");
    expect(
      scaffoldMissingTaughtGate(missionById("sf.or-cover")!, [
        { typeId: "C-INPUT" },
        { typeId: "C-INPUT" },
        { typeId: "C-OUTPUT" },
      ]),
    ).toBe(true);
    expect(
      scaffoldMissingTaughtGate(missionById("sf.or-cover")!, [
        { typeId: "C-INPUT" },
        { typeId: "C-INPUT" },
        { typeId: "C-OR" },
        { typeId: "C-OUTPUT" },
      ]),
    ).toBe(false);
  });

  it("builds textbook OR bridge segments and assemble flags", () => {
    const comps = [
      { id: "a", typeId: "C-INPUT", x: 40, y: 100, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 40, y: 180, label: "B" },
      { id: "y", typeId: "C-OUTPUT", x: 420, y: 140, label: "Y" },
    ];
    expect(needsOrCoverAssemble("sf.or-cover", comps as any, [])).toBe(true);
    const plan = orCoverTextbookPlan(comps as any)!;
    expect(plan.places.some((p) => p.typeId === "C-OR")).toBe(true);
    const withOr = [
      ...comps,
      { id: "or", typeId: "C-OR", x: 300, y: 180, label: "" },
    ];
    expect(needsOrCoverWireBridge("sf.or-cover", withOr as any, [])).toBe(true);
    const segs = orCoverBridgeSegments(withOr as any)!;
    expect(segs.aToOr.length).toBeGreaterThan(1);
    expect(segs.bToOr.length).toBeGreaterThan(1);
    expect(segs.orToY.length).toBeGreaterThan(1);
  });

  it("wires studio coach paths for or-cover bridge + textbook", () => {
    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/needsOrCoverWireBridge/);
    expect(app).toMatch(/orCoverBridgeSegments/);
    expect(app).toMatch(/orCoverTextbookPlan/);
    expect(app).toMatch(/mid === "sf\.or-cover"/);
  });
});
