import { describe, expect, it } from "vitest";
import { buildScaffoldHint, missionById } from "./missions";
import { scaffoldHintCopy, scaffoldHintCoverageIds } from "./missionCopy";

describe("scaffold NOT aliases pt-BR", () => {
  it("sf.not and sf.inverter share first-light Portuguese scaffold", () => {
    const ids = ["sf.not", "sf.inverter", "sf.blink", "sf.first-light"] as const;
    for (const id of ids) {
      const m = missionById(id) || ({ id } as any);
      const en =
        buildScaffoldHint(m as any) || "First light: place NOT between A and Y — then toggle A.";
      const pt = scaffoldHintCopy(id, "pt-BR", en);
      expect(pt, id).not.toMatch(/First light: place NOT/i);
      expect(pt.toLowerCase(), id).toMatch(/not|invers|primeira|coloque|luz/);
    }
    const cov = new Set(scaffoldHintCoverageIds());
    expect(cov.has("sf.not")).toBe(true);
    expect(cov.has("sf.inverter")).toBe(true);
  });
});
