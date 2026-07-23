import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildMutexSnap, mutexKind } from "./mutexCoach";
import { buildDelaySnap } from "./delayCoach";
import { buildShiftSnap, shift2 } from "./shiftCoach";
import { missionWantsPinValues } from "./missionTrack";

const here = dirname(fileURLToPath(import.meta.url));
const mu = readFileSync(join(here, "./mutexCoach.ts"), "utf8");
const de = readFileSync(join(here, "./delayCoach.ts"), "utf8");
const sh = readFileSync(join(here, "./shiftCoach.ts"), "utf8");

describe("mutex one-hot, tcd/tpd delay, shift wiring on Living Device", () => {
  it("names SAFE multi-hot, contamination window, and wiring shift", () => {
    expect(mutexKind({ g: 1, y: 1, r: 0 })).toBe("multi");
    const multi = buildMutexSnap({ g: 1, y: 1, r: 0 }, "en");
    expect(multi.safe).toBe(0);
    expect(multi.blurb).toMatch(/Living Device/i);
    expect(multi.blurb).toMatch(/multi-hot|two-green/i);
    const one = buildMutexSnap({ g: 1, y: 0, r: 0 }, "en");
    expect(one.safe).toBe(1);
    expect(one.blurb).toMatch(/Living Device/i);
    expect(buildMutexSnap({ g: 0, y: 0, r: 0 }, "pt-BR").blurb).toMatch(/Dispositivo Vivo/i);

    const cont = buildDelaySnap({ a: 1, t: 2, tcd: 1, tpd: 3, locale: "en" });
    expect(cont.blurb).toMatch(/Living Device/i);
    expect(cont.blurb).toMatch(/tcd|X|sample/i);
    const settled = buildDelaySnap({ a: 1, t: -1, locale: "en" });
    expect(settled.blurb).toMatch(/Living Device/i);
    expect(buildDelaySnap({ a: 0, t: 4, tpd: 3, locale: "pt-BR" }).blurb).toMatch(
      /Dispositivo Vivo/i,
    );

    expect(shift2(1, 1, 1)).toEqual({ y1: 1, y0: 0 });
    const left = buildShiftSnap(1, 1, 1, "en");
    expect(left.blurb).toMatch(/Living Device/i);
    expect(left.blurb).toMatch(/wiring|ALU/i);
    expect(buildShiftSnap(1, 0, 0, "pt-BR").blurb).toMatch(/Dispositivo Vivo/i);

    expect(missionWantsPinValues({ id: "sf.mutex-light" })).toBe(true);
    expect(missionWantsPinValues({ id: "sf.shift2" })).toBe(true);
    expect(mu).toMatch(/Living Device/);
    expect(de).toMatch(/Living Device/);
    expect(sh).toMatch(/Living Device/);
  });
});
