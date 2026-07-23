import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildPriSnap, encodePriority } from "./priEncCoach";
import { buildMajSnap, majorityY } from "./majorityCoach";
import { missionWantsPinValues } from "./missionTrack";

const here = dirname(fileURLToPath(import.meta.url));
const pri = readFileSync(join(here, "./priEncCoach.ts"), "utf8");
const maj = readFileSync(join(here, "./majorityCoach.ts"), "utf8");

describe("priority encode + majority PLA on Living Device", () => {
  it("A>B arbiter and AB+AC+BC majority match Living Device Y", () => {
    expect(encodePriority({ a: 1, b: 1 })).toEqual({ y1: 1, y0: 0, v: 1 });
    const both = buildPriSnap({ a: 1, b: 1 }, "en");
    expect(both.blurb).toMatch(/Living Device/i);
    expect(both.blurb).toMatch(/A wins|priority|Y=10/i);
    const none = buildPriSnap({ a: 0, b: 0 }, "en");
    expect(none.v).toBe(0);
    expect(none.blurb).toMatch(/Living Device|don't-care|dont-care|V=0/i);
    expect(buildPriSnap({ a: 0, b: 1 }, "pt-BR").blurb).toMatch(/Dispositivo Vivo/i);

    expect(majorityY({ a: 1, b: 1, c: 0 })).toBe(1);
    expect(majorityY({ a: 1, b: 0, c: 0 })).toBe(0);
    const m2 = buildMajSnap({ a: 1, b: 1, c: 0 }, "en");
    expect(m2.y).toBe(1);
    expect(m2.sop).toMatch(/AB/);
    expect(m2.blurb).toMatch(/Living Device/i);
    expect(m2.blurb).toMatch(/AB|product/i);
    const m1 = buildMajSnap({ a: 1, b: 0, c: 0 }, "en");
    expect(m1.y).toBe(0);
    expect(m1.blurb).toMatch(/Living Device/i);
    expect(buildMajSnap({ a: 0, b: 0, c: 0 }, "pt-BR").blurb).toMatch(/Dispositivo Vivo/i);

    expect(missionWantsPinValues({ id: "sf.pri-enc" })).toBe(true);
    expect(missionWantsPinValues({ id: "sf.pla-sop" })).toBe(true);
    expect(pri).toMatch(/Living Device/);
    expect(maj).toMatch(/Living Device/);
  });
});
