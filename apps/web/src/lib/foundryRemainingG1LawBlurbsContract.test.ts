import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const IDS = [
  "g1.arith.fp",
  "g1.seq.uart",
  "g1.mem.regfile",
  "g1.path.alu_or",
  "g1.path.synth",
  "g1.arith.cla",
  "g1.seq.jk",
  "g1.bool.decoder",
  "g1.seq.sr",
  "g1.bool.cmp_gt",
  "g1.bool.cmp",
  "g1.seq.shift",
  "g1.mem.rom",
  "g1.fsm.traffic",
  "g1.seq.edge",
  "g1.seq.counter",
  "g1.path.alu",
] as const;

describe("remaining g1 foundry blurbs lead with Law on Living Device", () => {
  it("every leftover g1 node blurb is Law-prefixed and names Living Device", () => {
    const fc = readFileSync(join(__dirname, "foundryCurriculum.ts"), "utf8");
    for (const id of IDS) {
      const m = fc.match(new RegExp(`id:\\s*"${id}"[\\s\\S]*?blurb:\\s*"([^"]+)"`));
      expect(m, id).toBeTruthy();
      expect(m![1], id).toMatch(/^Law:/);
      expect(m![1], id).toMatch(/Living Device/);
    }
    expect(fc).toMatch(/data-hazard forward mux|control-hazard root|load-use hazard|clk-to-q/);
    const gl = readFileSync(join(__dirname, "glossary.ts"), "utf8");
    expect(gl.toLowerCase()).toMatch(/clk-to-q/);
  });
});
