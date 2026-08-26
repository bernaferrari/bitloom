import { describe, expect, it } from "vitest";
import { buildMuxSnap, muxY } from "./muxCoach";
import { missionWantsPinValues } from "./missionTrack";
import { t } from "./i18n";

describe("mux select-is-control pedagogy + mute chrome", () => {
  it("teaches Y=S?B:A on Living Device and forces pin values on mux labs", () => {
    expect(muxY(0, 1, 0)).toBe(0);
    expect(muxY(0, 1, 1)).toBe(1);
    const s0 = buildMuxSnap(0, 1, 0, "en");
    expect(s0.formula).toMatch(/S \? B : A|control/i);
    expect(s0.blurb).toMatch(/Living Device/i);
    expect(s0.blurb).toMatch(/select|path|owns/i);
    const s1 = buildMuxSnap(0, 1, 1, "en");
    expect(s1.blurb).toMatch(/B=1|follows B/i);
    const pt = buildMuxSnap(1, 0, 0, "pt-BR");
    expect(pt.blurb).toMatch(/Dispositivo Vivo/i);
    expect(pt.formula).toMatch(/controle/i);
    expect(missionWantsPinValues({ id: "sf.mux21" })).toBe(true);
    expect(missionWantsPinValues({ id: "g1.bool.mux" })).toBe(true);
    expect(t("status.soundOn", "en")).toMatch(/Living Device/i);
    expect(t("status.soundMuted", "en")).toMatch(/Living Device/i);
    expect(t("status.soundOn", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});
