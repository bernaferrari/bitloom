import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildCounterSnap, maskFor } from "./counterCoach";
import { buildNandSnap, bitNand } from "./nandCoach";
import { missionWantsPinValues, missionWantsSeqLabels } from "./missionTrack";

const here = dirname(fileURLToPath(import.meta.url));
const ctr = readFileSync(join(here, "./counterCoach.ts"), "utf8");
const nand = readFileSync(join(here, "./nandCoach.ts"), "utf8");
const mt = readFileSync(join(here, "./missionTrack.ts"), "utf8");

describe("counter wrap + NAND De Morgan on Living Device", () => {
  it("names modular time and De Morgan lamp match", () => {
    const wrap = buildCounterSnap({ width: 2, q: 3, locale: "en" });
    expect(wrap.next).toBe(0);
    expect(wrap.blurb).toMatch(/Living Device/i);
    expect(wrap.blurb).toMatch(/Wrap|mod/i);
    expect(wrap.formula).toMatch(/Living Device/i);
    const mid = buildCounterSnap({ width: 4, q: 7, locale: "en" });
    expect(mid.nextBits).toBe("1000");
    expect(mid.blurb).toMatch(/Living Device|Gray/i);
    const pt = buildCounterSnap({ width: 2, q: 3, locale: "pt-BR" });
    expect(pt.blurb).toMatch(/Dispositivo Vivo/i);

    expect(bitNand(1, 1)).toBe(0);
    const kill = buildNandSnap(1, 1, "en");
    expect(kill.nand).toBe(0);
    expect(kill.match).toBe(true);
    expect(kill.blurb).toMatch(/Living Device/i);
    expect(kill.blurb).toMatch(/De Morgan/i);
    const live = buildNandSnap(0, 1, "en");
    expect(live.nand).toBe(1);
    expect(live.blurb).toMatch(/Living Device/i);
    expect(buildNandSnap(1, 1, "pt-BR").blurb).toMatch(/Dispositivo Vivo/i);

    expect(missionWantsSeqLabels({ id: "sf.counter4" })).toBe(true);
    expect(missionWantsPinValues({ id: "sf.gate1-boss" })).toBe(true);
    expect(maskFor(4)).toBe(15);
    expect(ctr).toMatch(/Living Device/);
    expect(nand).toMatch(/Living Device/);
    expect(mt).toMatch(/counter|nand/);
  });
});
