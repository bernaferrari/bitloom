import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildCmosSnap, inverterVout } from "./cmosCoach";
import { buildMembitSnap, membitDNext } from "./membitCoach";
import { missionWantsPinValues } from "./missionTrack";

const here = dirname(fileURLToPath(import.meta.url));
const cmos = readFileSync(join(here, "./cmosCoach.ts"), "utf8");
const mem = readFileSync(join(here, "./membitCoach.ts"), "utf8");

describe("CMOS restoring levels + WE load/hold on Living Device", () => {
  it("names pull-up/down rails and recirculate hold", () => {
    expect(inverterVout(0)).toBeGreaterThan(0.7);
    const lo = buildCmosSnap(0, "en");
    expect(lo.blurb).toMatch(/Living Device/i);
    expect(lo.blurb).toMatch(/pull-up|VDD|valid 1/i);
    const hi = buildCmosSnap(1, "en");
    expect(hi.blurb).toMatch(/Living Device/i);
    expect(hi.blurb).toMatch(/pull-down|GND|valid 0/i);
    const mid = buildCmosSnap(0.5, "en");
    expect(mid.blurb).toMatch(/Living Device|forbidden|mushy|crowbar|midrail/i);
    expect(buildCmosSnap(0, "pt-BR").blurb).toMatch(/Dispositivo Vivo/i);

    expect(membitDNext(1, 1, 0)).toBe(1);
    expect(membitDNext(0, 1, 0)).toBe(0);
    const we = buildMembitSnap({ we: 1, din: 1, q: 0, locale: "en" });
    expect(we.blurb).toMatch(/Living Device/i);
    expect(we.blurb).toMatch(/load|overwrite|Din/i);
    const hold = buildMembitSnap({ we: 0, din: 1, q: 0, locale: "en" });
    expect(hold.dNext).toBe(0);
    expect(hold.blurb).toMatch(/Living Device/i);
    expect(hold.blurb).toMatch(/hold|recirculate|ignored/i);
    expect(buildMembitSnap({ we: 0, din: 0, q: 1, locale: "pt-BR" }).blurb).toMatch(
      /Dispositivo Vivo/i,
    );

    expect(missionWantsPinValues({ id: "sf.cmos-nand" }) || missionWantsPinValues({ id: "sf.mem-bit" })).toBe(
      true,
    );
    expect(cmos).toMatch(/Living Device/);
    expect(mem).toMatch(/Living Device/);
  });
});
