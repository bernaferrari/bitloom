import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildAddSnap, halfAdd, fullAdd } from "./addCoach";
import { missionWantsPinValues, missionWantsSeqLabels } from "./missionTrack";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const ac = readFileSync(join(here, "./addCoach.ts"), "utf8");
const mt = readFileSync(join(here, "./missionTrack.ts"), "utf8");

describe("half/full add pin values + Living Device formulas", () => {
  it("forces pin values on adder labs and teaches S/C lamps", () => {
    expect(missionWantsPinValues({ id: "sf.half-add" })).toBe(true);
    expect(missionWantsPinValues({ id: "sf.full-add" })).toBe(true);
    expect(missionWantsPinValues({ id: "g1.seq.setup_hold" })).toBe(true);
    expect(missionWantsSeqLabels({ id: "sf.half-add" })).toBe(false);
    expect(missionWantsPinValues({ id: "sf.and", scaffold: "living" })).toBe(true);
    expect(missionWantsPinValues({ id: "sf.or", scaffold: "living" })).toBe(false);
    expect(halfAdd(1, 1)).toEqual({ sum: 0, cout: 1 });
    expect(fullAdd(1, 1, 1)).toEqual({ sum: 1, cout: 1 });
    const ha = buildAddSnap({ mode: "half", a: 1, b: 1, locale: "en" });
    expect(ha.formula).toMatch(/XOR|AND/);
    expect(ha.blurb).toMatch(/Living Device/i);
    const fa = buildAddSnap({ mode: "full", a: 1, b: 0, cin: 1, locale: "en" });
    expect(fa.blurb).toMatch(/Living Device/i);
    const pt = buildAddSnap({ mode: "half", a: 1, b: 0, locale: "pt-BR" });
    expect(pt.blurb).toMatch(/Dispositivo Vivo/i);
    expect(mt).toMatch(/missionWantsPinValues/);
    expect(app).toMatch(/missionWantsPinValues/);
    expect(app).toMatch(/dataset\.pinValues/);
    expect(app).toMatch(/setShowValues\(true\)/);
    expect(ac).toMatch(/Living Device/);
  });
});
