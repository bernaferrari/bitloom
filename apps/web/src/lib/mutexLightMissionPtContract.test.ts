import { describe, expect, it } from "vitest";
import { missionCopy } from "./missionCopy";
import { t } from "./i18n";

describe("mutex-light mission PT", () => {
  it("uses acesa/sse not quente/iff", () => {
    const m = missionCopy("sf.mutex-light", "pt-BR", {
      title: "Check one-hot lamps",
      desire: "Exactly one of G/Y/R may be hot — mark SAFE.",
      goal: "SAFE=1 iff exactly one lamp is hot",
      blurb: "x",
    });
    expect(m.desire.toLowerCase()).toMatch(/acesa|one-hot|safe/);
    expect(m.desire.toLowerCase()).not.toMatch(/quente/);
    expect(m.goal.toLowerCase()).toMatch(/sse|exactly|one-hot|acesa|lâmpada|lampada/);
    expect(m.goal.toLowerCase()).not.toMatch(/\biff\b/);
    expect(t("coach.mutexMultiHot", "pt-BR").toLowerCase()).toMatch(/acesa|multi-hot/);
    expect(t("coach.mutexMultiHot", "pt-BR").toLowerCase()).not.toMatch(/quente/);
    const ring = missionCopy("sf.ring3", "pt-BR", {
      title: "t",
      desire: "A hot token walks Q0→Q1→Q2→Q0 each edge.",
      goal: "g",
      blurb: "b",
    });
    expect(ring.desire.toLowerCase()).toMatch(/aceso|token|borda/);
    expect(ring.desire.toLowerCase()).not.toMatch(/quente/);
  });
});
