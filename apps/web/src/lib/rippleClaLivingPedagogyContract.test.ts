import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildRippleSnap, rippleAdd4 } from "./rippleCoach";
import { bitGP, buildClaSnap } from "./claCoach";
import { missionWantsPinValues } from "./missionTrack";

const here = dirname(fileURLToPath(import.meta.url));
const rip = readFileSync(join(here, "./rippleCoach.ts"), "utf8");
const cla = readFileSync(join(here, "./claCoach.ts"), "utf8");

describe("ripple depth + CLA generate/propagate on Living Device", () => {
  it("contrasts serial carry hops with GP parallel depth", () => {
    const r = rippleAdd4(0xf, 0x1);
    expect(r.cout).toBe(1);
    expect(r.sum).toBe(0);
    const rs = buildRippleSnap(0xf, 0x1, "en");
    expect(rs.blurb).toMatch(/Living Device/i);
    expect(rs.blurb).toMatch(/depth|width|Cout/i);
    expect(rs.formula).toMatch(/Living Device/i);
    expect(buildRippleSnap(1, 1, "pt-BR").blurb).toMatch(/Dispositivo Vivo/i);

    expect(bitGP(1, 1)).toEqual({ g: 1, p: 0 });
    expect(bitGP(1, 0)).toEqual({ g: 0, p: 1 });
    const all1 = buildClaSnap({
      aBits: [1, 1, 1, 1],
      bBits: [1, 1, 1, 1],
      c0: 0,
      locale: "en",
    });
    expect(all1.groupG).toBe(1);
    expect(all1.blurb).toMatch(/Living Device/i);
    expect(all1.blurb).toMatch(/Ripple|CLA|depth|G=/i);
    const prop = buildClaSnap({
      aBits: [1, 0, 1, 0],
      bBits: [0, 1, 0, 1],
      c0: 1,
      locale: "en",
    });
    expect(prop.blurb).toMatch(/Living Device/i);
    expect(
      buildClaSnap({
        aBits: [1, 0],
        bBits: [0, 1],
        locale: "pt-BR",
      }).blurb,
    ).toMatch(/Dispositivo Vivo/i);

    expect(missionWantsPinValues({ id: "sf.add-w4" })).toBe(true);
    expect(missionWantsPinValues({ id: "sf.cla-idea" })).toBe(true);
    expect(rip).toMatch(/Living Device/);
    expect(cla).toMatch(/Living Device/);
    expect(cla).toMatch(/g=A|generate|G=/i);
  });
});
