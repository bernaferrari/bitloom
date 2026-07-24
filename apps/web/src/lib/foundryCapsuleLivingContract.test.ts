import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { missionCopy } from "./missionCopy";

describe("foundry capsule desire/blurb name Living Device", () => {
  it("living + blueprint capsules teach on Living Device fabric", () => {
    const sampleIds = [
      "sf.blink",
      "sf.and",
      "sf.half-add",
      "sf.cmos-inv",
      "sf.alu-or",
      "sf.pipe-hazard",
      "sf.rv32i-sum",
      "sf.mux21",
      "sf.voltage",
    ];
    for (const id of sampleIds) {
      const c = SIGNAL_FOUNDRY.find((x) => x.id === id);
      expect(c, id).toBeTruthy();
      const hay = `${c!.desire} ${c!.blurb}`;
      expect(hay, id).toMatch(/Living Device/i);
      const en = missionCopy(id, "en", c!);
      expect(`${en.desire} ${en.blurb}`, id).toMatch(/Living Device/i);
      const pt = missionCopy(id, "pt-BR", c!);
      expect(`${pt.desire} ${pt.blurb}`, id).toMatch(/Dispositivo Vivo/i);
    }
    // no double suffix on already-tagged
    const blink = SIGNAL_FOUNDRY.find((x) => x.id === "sf.blink")!;
    expect(blink.desire.match(/Living Device/gi)?.length ?? 0).toBeLessThanOrEqual(1);
  });
});
