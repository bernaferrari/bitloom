import { describe, expect, it } from "vitest";
import { missionCopy } from "./missionCopy";

describe("pipe-hazard blurb PT", () => {
  it("uses honestidade de pipeline word order", () => {
    const m = missionCopy("sf.pipe-hazard", "pt-BR", {
      title: "t",
      desire: "d",
      goal: "g",
      blurb: "Pipeline honesty.",
    });
    expect(m.blurb.toLowerCase()).toMatch(/honestidade de pipeline|pipeline/);
    expect(m.blurb).not.toMatch(/^Pipeline honestidade/);
    expect(m.goal.toLowerCase()).toMatch(/encaminhamento|bolha|load-use/);

    const path = missionCopy("sf.path-synth", "pt-BR", {
      title: "t",
      desire: "d",
      goal: "g",
      blurb: "Transfer check of the path.",
    });
    expect(path.blurb.toLowerCase()).toMatch(/transfer|caminho|checagem/);
    expect(path.blurb.toLowerCase()).not.toMatch(/transfer check do path/);
  });
});
