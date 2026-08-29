import { describe, expect, it } from "vitest";
import { hierarchyReliefHint, type HierarchyGateResult } from "./foundryFloor";
import { localizeHierarchyReliefHint } from "./hierarchyWallCopy";

function fail(
  relief: "place_module" | "inventory" | "fold",
): Extract<HierarchyGateResult, { ok: false }> {
  return {
    ok: false,
    code:
      relief === "place_module"
        ? "need_modules"
        : relief === "inventory"
          ? "need_inventory"
          : "flat_cap",
    message: "test",
    wall: {
      missionId: "sf.test",
      jobTitle: "Test job",
      wallBlurb: "blurb on Living Device",
    } as any,
    relief,
  };
}

describe("hierarchy wall relief points Support FAQ hierarchy", () => {
  it("EN+pt-BR relief hints keep Living Device Make Chip and Support FAQ hierarchy", () => {
    for (const relief of ["place_module", "inventory", "fold"] as const) {
      const h = hierarchyReliefHint(fail(relief));
      expect(h, relief).toMatch(/Living Device/i);
      expect(h, relief).toMatch(/Make Chip|Stamp|stamp/i);
      expect(h, relief).toMatch(/Support FAQ → hierarchy/i);
      const pt = localizeHierarchyReliefHint(h, "pt-BR");
      expect(pt, relief).toMatch(/Dispositivo Vivo/i);
      expect(pt, relief).toMatch(/Make Chip|Carimb|carimb/i);
      expect(pt, relief).toMatch(/FAQ de Suporte → hierarquia/i);
      expect(pt, relief).not.toMatch(/\bQuest\b/);
    }
  });
});
