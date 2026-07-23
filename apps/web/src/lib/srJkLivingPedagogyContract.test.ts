import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildJkSnap, buildSrSnap, stepSr } from "./srCoach";
import { missionWantsPinValues, missionWantsSeqLabels } from "./missionTrack";

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(here, "./srCoach.ts"), "utf8");
const mt = readFileSync(join(here, "./missionTrack.ts"), "utf8");

describe("SR illegal + JK edge pedagogy on Living Device", () => {
  it("names metastability X and edge-sampled Q", () => {
    const illegal = stepSr({ s: 1, r: 1, q: 0 });
    expect(illegal.mode).toBe("illegal");
    expect(illegal.q).toBe("X");
    const snap = buildSrSnap({ s: 1, r: 1, q: 0, locale: "en" });
    expect(snap.blurb).toMatch(/Living Device/i);
    expect(snap.blurb).toMatch(/illegal|metastab/i);
    expect(snap.norLine).toMatch(/Living Device/i);
    const hold = buildSrSnap({ s: 0, r: 0, q: 1, locale: "en" });
    expect(hold.blurb).toMatch(/Living Device/i);
    const jk = buildJkSnap({ j: 1, k: 1, q: 0, locale: "en" });
    expect(jk.action).toBe("toggle");
    expect(jk.qNext).toBe(1);
    expect(jk.blurb).toMatch(/Living Device/i);
    const pt = buildSrSnap({ s: 1, r: 1, q: 0, locale: "pt-BR" });
    expect(pt.blurb).toMatch(/Dispositivo Vivo/i);
    expect(missionWantsSeqLabels({ id: "sf.sr-nor" })).toBe(true);
    expect(missionWantsPinValues({ id: "sf.jk-ff" })).toBe(true);
    expect(src).toMatch(/Living Device/);
    expect(mt).toMatch(/sr-\?nor|jk/);
  });
});
