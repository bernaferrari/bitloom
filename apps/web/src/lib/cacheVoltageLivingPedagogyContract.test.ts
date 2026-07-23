import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  accessCache,
  buildCacheSnap,
  cacheStats,
  emptyCacheLines,
} from "./cacheCoach";
import { buildVoltageSnap } from "./voltageCoach";
import { missionWantsPinValues } from "./missionTrack";
import { coachFaceHasPt } from "./coachFaceCopy";

const here = dirname(fileURLToPath(import.meta.url));
const cache = readFileSync(join(here, "./cacheCoach.ts"), "utf8");
const volt = readFileSync(join(here, "./voltageCoach.ts"), "utf8");

describe("direct-mapped cache hit/miss + voltage levels on Living Device", () => {
  it("names tag compare, AMAT, and VIL/VIH contract", () => {
    let lines = emptyCacheLines();
    const a1 = accessCache(lines, 0);
    lines = a1.lines;
    expect(a1.hit).toBe(false);
    const a2 = accessCache(lines, 0);
    expect(a2.hit).toBe(true);
    const snap = buildCacheSnap({
      lines: a2.lines,
      hits: 1,
      misses: 1,
      last: { addr: 0, hit: true, index: 0, tag: 0 },
      locale: "en",
    });
    expect(snap.blurb).toMatch(/Living Device/i);
    expect(snap.blurb).toMatch(/HIT|tag/i);
    const miss = buildCacheSnap({
      lines: a2.lines,
      hits: 0,
      misses: 1,
      last: { addr: 1, hit: false, index: 1, tag: 0 },
      locale: "en",
    });
    expect(miss.blurb).toMatch(/Living Device|MISS/i);
    const st = cacheStats(3, 1, { locale: "en" });
    expect(st.amatBlurb).toMatch(/Living Device/i);
    expect(buildCacheSnap({ lines: emptyCacheLines(), hits: 0, misses: 0, locale: "pt-BR" }).blurb).toMatch(
      /Dispositivo Vivo/i,
    );

    const lo = buildVoltageSnap({ family: "ttl", v: 0.4, locale: "en" });
    expect(lo.blurb).toMatch(/Living Device/i);
    expect(lo.blurb).toMatch(/valid 0|VIL|NML/i);
    const inv = buildVoltageSnap({ family: "ttl", v: 1.5, locale: "en" });
    expect(inv.blurb).toMatch(/Living Device|forbidden|not a legal/i);
    expect(buildVoltageSnap({ family: "cmos5", v: 4.5, locale: "pt-BR" }).blurb).toMatch(
      /Dispositivo Vivo/i,
    );
    expect(
      coachFaceHasPt(
        "Digital levels are a contract on Living Device: receivers define VIL/VIH; drivers promise VOL/VOH.",
      ),
    ).toBe(true);

    expect(missionWantsPinValues({ id: "sf.cache-hit" }) || missionWantsPinValues({ id: "sf.voltage" })).toBe(
      true,
    );
    expect(cache).toMatch(/Living Device/);
    expect(volt).toMatch(/Living Device/);
  });
});
