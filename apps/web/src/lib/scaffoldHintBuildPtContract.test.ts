import { describe, expect, it } from "vitest";
import { buildScaffoldHint, missionById } from "./missions";
import { scaffoldHintCopy } from "./missionCopy";

const BUILD_IDS = [
  "sf.and",
  "sf.mux21",
  "sf.half-add",
  "sf.full-add",
  "sf.gate1-boss",
  "sf.add2",
  "sf.path-synth",
  "sf.rv32i-sum",
] as const;

describe("scaffold hints are build guidance not unlock toasts", () => {
  it("pt-BR first-hour/build hints teach placement", () => {
    for (const id of BUILD_IDS) {
      const m = missionById(id)!;
      const en = buildScaffoldHint(m);
      expect(en.length, id).toBeGreaterThan(10);
      const pt = scaffoldHintCopy(id, "pt-BR", en);
      expect(pt, id).not.toBe(en);
      expect(pt.toLowerCase(), id).not.toMatch(/cristaliza|desbloqueado|conclu[ií]d/);
      // still actionable
      expect(pt.toLowerCase(), id).toMatch(
        /monte|coloque|ligue|edite|esqueleto|lab central|nand|mux|soma|carry|and|xor|arq/,
      );
    }
    const and = scaffoldHintCopy("sf.and", "pt-BR", buildScaffoldHint(missionById("sf.and")!));
    expect(and.toLowerCase()).toMatch(/and|portas/);
    expect(and.toLowerCase()).toMatch(/previs[aã]o|trave|ligue/);
    const half = scaffoldHintCopy(
      "sf.half-add",
      "pt-BR",
      buildScaffoldHint(missionById("sf.half-add")!),
    );
    expect(half.toLowerCase()).toMatch(/soma|carry|vai-um|xor|and/);
  });
});
