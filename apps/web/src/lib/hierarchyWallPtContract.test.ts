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
  it("fully translates Make Chip wall blurbs", () => {
    const a = localizeHierarchyMessage(
      wall(
        "If the board balloons past 14 gates flat, Make Chip the half-adder and stamp it on Living Device.",
      ),
      "pt-BR",
    );
    expect(a.toLowerCase()).toMatch(/meio-somador|make chip|carimb/);
    expect(a).not.toMatch(/balloons past|reuse it/);

    const b = localizeHierarchyMessage(
      wall(
        "Serial is a stamped shift chain under a clock — Make Chip the FF leaf on Living Device.",
      ),
      "pt-BR",
    );
    expect(b.toLowerCase()).toMatch(/deslocamento|carimb|make chip/);
    expect(b).not.toMatch(/under a clock — fold/);

    const c = localizeHierarchyMessage(
      wall("Flat 4-bit spaghetti won't ship — Make Chip a bit-slice first on Living Device."),
      "pt-BR",
    );
    expect(c.toLowerCase()).toMatch(/espaguete|bit-slice|embar|make chip/);
    expect(c).not.toMatch(/won't ship/);

    const d = localizeHierarchyMessage(
      wall("Stage blocks as sealed chips before you wire the highway on Living Device."),
      "pt-BR",
    );
    expect(d.toLowerCase()).toMatch(/chip|rodovia|estag/);
    expect(d).not.toMatch(/wire the highway/);
  });
});
