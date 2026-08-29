import { describe, expect, it } from "vitest";
import { missionWantsPinValues, missionWantsSeqLabels } from "./missionTrack";

/** Spine labs strangers hit early must surface pin 0/1/X/Z or D/Q edge labels. */
describe("mission pin/seq pedagogy covers MIT spine gaps", () => {
  it("early bool + path + capture labs want pin values", () => {
    const pinIds = [
      "g1.bool.not",
      "g1.bool.and_or",
      "g1.bool.truth",
      "g1.bool.minimize",
      "g1.bool.cmp",
      "g1.bool.cmp_gt",
      "g1.abs.compose",
      "g1.abs.valid_levels",
      "g1.hdl.code_block",
      "g1.mem.bit",
      "g1.path.alu",
      "g1.path.alu_or",
      "g1.path.rv_build",
      "g1.path.branch_ctrl",
      "g1.path.synth",
      "sf.blink",
      "sf.code-and",
      "sf.setup-live",
      "sf.seq-10",
    ];
    for (const id of pinIds) {
      expect(missionWantsPinValues({ id }), id).toBe(true);
    }
  });

  it("setup-live / seq-10 / meta-sync want sequential edge labels", () => {
    expect(missionWantsSeqLabels({ id: "sf.setup-live", title: "Capture window" })).toBe(true);
    expect(missionWantsSeqLabels({ id: "sf.seq-10", title: "Catch the 10" })).toBe(true);
    expect(missionWantsSeqLabels({ id: "sf.meta-sync", title: "Why two flops?" })).toBe(true);
    expect(missionWantsSeqLabels({ id: "g1.seq.reg" })).toBe(true);
    // pure static explain without seq words stays calm
    expect(
      missionWantsSeqLabels({ id: "sf.fp-order", kind: "static_cert", scaffold: "blueprint" }),
    ).toBe(false);
  });
});
