import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { aluEval, buildAluSnap } from "./aluCoach";
import { buildBranchPcSnap, nextPc } from "./branchPcCoach";
import { missionWantsPinValues } from "./missionTrack";

const here = dirname(fileURLToPath(import.meta.url));
const alu = readFileSync(join(here, "./aluCoach.ts"), "utf8");
const br = readFileSync(join(here, "./branchPcCoach.ts"), "utf8");

describe("ALU OP lanes + Next-PC mux on Living Device", () => {
  it("OP selects algebra and TAKEN steers NEXT", () => {
    expect(aluEval(1, 1, 0).y).toBe(0);
    expect(aluEval(1, 1, 3)).toEqual({ y: 0, cout: 1 });
    const xor = buildAluSnap(1, 0, 0, "en");
    expect(xor.blurb).toMatch(/Living Device/i);
    expect(xor.formula).toMatch(/Living Device/i);
    const add = buildAluSnap(1, 1, 3, "en");
    expect(add.cout).toBe(1);
    expect(add.blurb).toMatch(/Living Device/i);
    expect(buildAluSnap(1, 1, 2, "pt-BR").blurb).toMatch(/Dispositivo Vivo/i);

    expect(nextPc(0x100, 0x200, true)).toBe(0x200);
    expect(nextPc(0x100, 0x200, false)).toBe(0x104);
    const taken = buildBranchPcSnap({ pc: 0x100, tgt: 0x200, taken: true, locale: "en" });
    expect(taken.next).toBe(0x200);
    expect(taken.blurb).toMatch(/Living Device/i);
    expect(taken.formula).toMatch(/Living Device|TGT/i);
    const fall = buildBranchPcSnap({ pc: 0x100, tgt: 0x200, taken: false, locale: "en" });
    expect(fall.next).toBe(0x104);
    expect(fall.blurb).toMatch(/Living Device/i);
    expect(
      buildBranchPcSnap({ pc: 0, tgt: 8, taken: true, locale: "pt-BR" }).blurb,
    ).toMatch(/Dispositivo Vivo/i);

    expect(missionWantsPinValues({ id: "sf.alu-or" })).toBe(true);
    expect(missionWantsPinValues({ id: "sf.branch-pc" })).toBe(true);
    expect(alu).toMatch(/Living Device/);
    expect(br).toMatch(/Living Device/);
  });
});
