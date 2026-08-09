import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("foundry capsule Living Device blurbs lead with Law:", () => {
  it("no instructional Living Device blurb lacks Law: prefix; hazard goals keep Law", () => {
    const fc = readFileSync(join(__dirname, "foundryCurriculum.ts"), "utf8");
    const blurbs = [...fc.matchAll(/blurb:\s*"([^"]+)"/g)].flatMap((m) => (m[1] ? [m[1]] : []));
    const living = blurbs.filter((b) => /Living Device/i.test(b));
    expect(living.length).toBeGreaterThan(80);
    for (const b of living) {
      expect(b, b.slice(0, 60)).toMatch(/^Law:/);
    }
    expect(fc).toMatch(/Law:.*2:1 mux|Law:.*single-cycle writeback|Law:.*one-hot lamps/);
    expect(fc).toMatch(/Law:.*data-hazard forward mux|Law:.*control-hazard root|Law:.*load-use hazard/);
  });
});
