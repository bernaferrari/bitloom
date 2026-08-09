import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildRingSnap, seedRing } from "./ringCoach";
import { buildHsSnap, phaseOf } from "./handshakeCoach";
import { buildRegfileSnap, emptySlots, writeRegfile } from "./regfileCoach";
import { missionWantsPinValues } from "./missionTrack";

const here = dirname(fileURLToPath(import.meta.url));
const ring = readFileSync(join(here, "./ringCoach.ts"), "utf8");
const hs = readFileSync(join(here, "./handshakeCoach.ts"), "utf8");
const rf = readFileSync(join(here, "./regfileCoach.ts"), "utf8");

describe("ring token, VALID/READY, regfile SEL on Living Device", () => {
  it("names one-hot token, fire/stall, and mux-read hold", () => {
    const q = seedRing(3);
    const tok = buildRingSnap({ mode: "ring", q, locale: "en" });
    expect(tok.oneHot).toBe(true);
    expect(tok.blurb).toMatch(/Living Device/i);
    expect(tok.blurb).toMatch(/Token|rotate|one-hot/i);
    const multi = buildRingSnap({ mode: "ring", q: [1, 1, 0], locale: "en" });
    expect(multi.oneHot).toBe(false);
    expect(multi.blurb).toMatch(/Living Device|Multi-hot|corrupted/i);
    expect(buildRingSnap({ mode: "shift", q: [0, 0, 0], si: 1, locale: "pt-BR" }).blurb).toMatch(
      /Dispositivo Vivo/i,
    );

    expect(phaseOf(true, true)).toBe("transfer");
    const fire = buildHsSnap({
      valid: true,
      ready: true,
      transfers: 0,
      stallBeats: 0,
      locale: "en",
    });
    expect(fire.blurb).toMatch(/Living Device/i);
    expect(fire.blurb).toMatch(/FIRE|beat|payload/i);
    const stall = buildHsSnap({
      valid: true,
      ready: false,
      transfers: 0,
      stallBeats: 0,
      locale: "en",
    });
    expect(stall.blurb).toMatch(/Living Device|STALL|backpressure/i);
    expect(
      buildHsSnap({
        valid: false,
        ready: false,
        transfers: 0,
        stallBeats: 0,
        locale: "pt-BR",
      }).blurb,
    ).toMatch(/Dispositivo Vivo/i);

    let slots = emptySlots(4);
    slots = writeRegfile(slots, { sel: 2, we: 1, d: 1 }).slots;
    const snap = buildRegfileSnap({
      width: 4,
      sel: 2,
      we: 0,
      d: 0,
      slots,
      locale: "en",
    });
    expect(snap.blurb).toMatch(/Living Device/i);
    expect(snap.blurb).toMatch(/hold|mux|slot/i);
    const wr = buildRegfileSnap({
      width: 4,
      sel: 1,
      we: 1,
      d: 1,
      slots,
      locale: "en",
    });
    expect(wr.blurb).toMatch(/Living Device/i);
    expect(buildRegfileSnap({ width: 2, sel: 0, we: 0, d: 0, slots: [0, 1], locale: "pt-BR" }).blurb).toMatch(
      /Dispositivo Vivo/i,
    );

    expect(missionWantsPinValues({ id: "sf.ring3" }) || missionWantsPinValues({ id: "g1.seq.ring" })).toBe(
      true,
    );
    expect(ring).toMatch(/Living Device/);
    expect(hs).toMatch(/Living Device/);
    expect(rf).toMatch(/Living Device/);
  });
});
