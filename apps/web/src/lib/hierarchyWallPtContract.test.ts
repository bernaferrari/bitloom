import { describe, expect, it } from "vitest";
import { localizeHierarchyMessage } from "./hierarchyWallCopy";
import type { HierarchyGateResult } from "./foundryFloor";

function wall(blurb: string): HierarchyGateResult {
  return {
    ok: false,
    code: "need_modules",
    message: "need modules (have 0)",
    wall: {
      jobTitle: "Nibble adder contract",
      wallBlurb: blurb,
      requireModules: 1,
      requireFoldedInventory: 0,
      maxFlatGates: 14,
    },
  } as HierarchyGateResult;
}

describe("hierarchy wall PT blurbs", () => {
  it("fully translates former half-English blurbs", () => {
    const a = localizeHierarchyMessage(
      wall("If the board balloons past 14 gates flat, fold the half-adder and reuse it."),
      "pt-BR",
    );
    expect(a.toLowerCase()).toMatch(/meio-somador|14 portas/);
    expect(a).not.toMatch(/balloons past|reuse it/);

    const b = localizeHierarchyMessage(
      wall("Serial is a stamped shift chain under a clock — fold the FF leaf."),
      "pt-BR",
    );
    expect(b.toLowerCase()).toMatch(/deslocamento|carimb/);
    expect(b).not.toMatch(/carimboed|under a clock/);

    const c = localizeHierarchyMessage(
      wall("Flat 4-bit spaghetti won't ship — fold a bit-slice module first."),
      "pt-BR",
    );
    expect(c.toLowerCase()).toMatch(/espaguete|bit-slice|embar/);
    expect(c).not.toMatch(/won't ship/);

    const d = localizeHierarchyMessage(
      wall("Stage blocks as modules before you wire the highway."),
      "pt-BR",
    );
    expect(d.toLowerCase()).toMatch(/módul|rodovia|estag/);
    expect(d).not.toMatch(/wire the highway/);
  });
});
