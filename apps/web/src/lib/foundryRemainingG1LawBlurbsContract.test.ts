import { describe, expect, it } from "vitest";
import { GATE1_SKILLS } from "./foundryCurriculum";
import { skillCopy } from "./skillCopy";
import { GLOSSARY } from "./glossary";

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
    for (const id of IDS) {
      const skill = GATE1_SKILLS.find((s) => s.id === id);
      expect(skill, id).toBeTruthy();
      const en = skillCopy(id, "en", { title: skill!.title, blurb: skill!.blurb });
      expect(en.blurb, id).toMatch(/^Law:/);
      expect(en.blurb, id).toMatch(/Living Device/);
    }
    const blob = GATE1_SKILLS.map((s) => `${s.id} ${s.blurb}`).join("\n");
    expect(blob).toMatch(/control-hazard|pipeline hazards|load-use|clk-to-q|forward/i);
    expect(GLOSSARY["clk-to-q"]?.def.toLowerCase()).toMatch(/clk-to-q|clock-to-q/);
  });
});
