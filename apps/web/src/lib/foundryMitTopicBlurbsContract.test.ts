import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("foundry curriculum MIT topic blurbs on Living Device", () => {
  it("names tri-state/open-drain, static-1/dynamic hazard, fanout, branch-predict, De Morgan", () => {
    const fc = readFileSync(join(__dirname, "foundryCurriculum.ts"), "utf8");
    expect(fc).toMatch(/tri-state/i);
    expect(fc).toMatch(/open-drain/i);
    expect(fc).toMatch(/static-1/i);
    expect(fc).toMatch(/dynamic hazard/i);
    expect(fc).toMatch(/fanout/i);
    expect(fc).toMatch(/branch-predict|branch predict/i);
    expect(fc).toMatch(/De Morgan/);
    expect(fc).toMatch(/noise margin/i);
    // key nodes lead with Law:
    for (const id of [
      "g1.abs.valid_levels",
      "g1.seq.timing",
      "g1.path.hazard",
      "g1.bool.and_or",
      "g1.seq.meta",
      "g1.fsm.mutex",
    ]) {
      const m = fc.match(new RegExp(`id:\\s*"${id}"[\\s\\S]*?blurb:\\s*"([^"]+)"`));
      expect(m, id).toBeTruthy();
      expect(m![1], id).toMatch(/^Law:/);
      expect(m![1], id).toMatch(/Living Device/);
    }
  });
});
