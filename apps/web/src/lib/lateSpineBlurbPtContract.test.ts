import { describe, expect, it } from "vitest";
import { missionCopy } from "./missionCopy";
import { blueprintCopy } from "./blueprintCopy";

describe("late-spine blurbs PT", () => {
  it("cpi/meta/setup blurbs and counter4 blueprint avoid EN word order", () => {
    const cpi = missionCopy("sf.cpi-reflect", "pt-BR", {
      title: "t",
      desire: "d",
      goal: "g",
      blurb: "Honest performance.",
    });
    expect(cpi.blurb.toLowerCase()).toMatch(/desempenho honesto/);
    expect(cpi.blurb).not.toMatch(/^Performance /);

    const meta = missionCopy("sf.meta-sync", "pt-BR", {
      title: "t",
      desire: "d",
      goal: "g",
      blurb: "Honest clock domains.",
    });
    expect(meta.blurb.toLowerCase()).toMatch(/dom[ií]nios de clock|clock/);
    expect(meta.blurb).not.toMatch(/^Clock domains/);

    const live = missionCopy("sf.setup-live", "pt-BR", {
      title: "t",
      desire: "d",
      goal: "g",
      blurb: "Live setup.",
    });
    expect(live.blurb.toLowerCase()).toMatch(/setup|hold|vivo/);

    const bp = blueprintCopy("sf.counter4", "pt-BR", {
      prompt: "Why not clock-gate each bit?",
      hint: "x",
    });
    expect(bp.prompt.toLowerCase()).toMatch(/gate de clock|enable|contador/);
    expect(bp.prompt.toLowerCase()).not.toMatch(/clock-gate/);
  });
});
