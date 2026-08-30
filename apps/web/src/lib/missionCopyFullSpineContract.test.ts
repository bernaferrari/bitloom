import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import {
  missionCopy,
  missionCopyCoverageIds,
  scaffoldHintCopy,
  scaffoldHintCoverageIds,
} from "./missionCopy";
import { buildScaffoldHint, missionById } from "./missions";

describe("mission copy full spine i18n", () => {
  it("covers every foundry capsule in PT overlay", () => {
    const ids = SIGNAL_FOUNDRY.map((c) => c.id);
    const covered = new Set(missionCopyCoverageIds());
    const missing = ids.filter((id) => !covered.has(id));
    expect(missing, `missing PT mission copy: ${missing.join(",")}`).toEqual([]);
    // sample teaching quality — non-empty desire/goal
    for (const id of ids) {
      const base = missionById(id)!;
      const pt = missionCopy(id, "pt-BR", {
        title: base.title,
        ...(base.desire !== undefined ? { desire: base.desire } : {}),
        goal: base.goal,
        blurb: base.blurb,
      });
      expect(pt.title.length).toBeGreaterThan(2);
      expect((pt.desire || pt.goal).length).toBeGreaterThan(4);
      // PT should differ from EN on title for first-light style capsules
    }
    const blink = missionCopy("sf.blink", "pt-BR", {
      title: "First light",
      desire: "x",
      goal: "y",
      blurb: "z",
    });
    expect(blink.title).toMatch(/Primeira luz/);
  });

  it("scaffold hints localize into clean, actionable teaching copy", () => {
    const hints = new Set(scaffoldHintCoverageIds());
    expect(hints.has("sf.and")).toBe(true);
    expect(hints.has("sf.rv32i-build")).toBe(true);
    const en = buildScaffoldHint(missionById("sf.and"));
    const pt = scaffoldHintCopy("sf.and", "pt-BR", en);
    expect(pt).not.toBe(en);
    expect(pt.toLowerCase()).toMatch(/and/);
    const presentedEn = scaffoldHintCopy("sf.and", "en", en);
    expect(presentedEn).not.toMatch(/^(?:Law|Lei):|board|placa/i);
    expect(presentedEn).toMatch(/AND|Wire|prediction/i);
  });
});
