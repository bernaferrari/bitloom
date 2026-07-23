import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildKMapSnap,
  emptyKMap,
  findKGroups,
  sopFromGroups,
  toggleKCell,
  type KMapCells,
} from "./kmapCoach";
import { missionWantsPinValues } from "./missionTrack";

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(here, "./kmapCoach.ts"), "utf8");
const mt = readFileSync(join(here, "./missionTrack.ts"), "utf8");

describe("2-var K-map SOP pedagogy on Living Device", () => {
  it("Gray groups, power-of-two SOP, Living Device match language", () => {
    expect(src).toMatch(/Gray order|ordem Gray/i);
    expect(src).toMatch(/Living Device|Dispositivo Vivo/);
    expect(missionWantsPinValues({ id: "sf.kmap2" })).toBe(true);
    expect(mt).toMatch(/kmap/);

    let cells = emptyKMap();
    // three 1s classic A+B: 01, 11, 10 (not 00)
    for (const i of [1, 2, 3]) cells = toggleKCell(cells, i);
    const snap = buildKMapSnap(cells, "en");
    expect(snap.sop.replace(/\s/g, "")).toMatch(/A\+B|B\+A/);
    expect(snap.blurb).toMatch(/Living Device/i);
    expect(snap.blurb).toMatch(/A \+ B|A=B=0/i);
    expect(snap.title).toMatch(/SOP/i);

    const pt = buildKMapSnap(cells, "pt-BR");
    expect(pt.blurb).toMatch(/Dispositivo Vivo/i);

    const empty = buildKMapSnap(emptyKMap(), "en");
    expect(empty.sop).toBe("0");
    expect(empty.blurb).toMatch(/Living Device/i);

    const all1 = [1, 1, 1, 1] as KMapCells;
    const taut = buildKMapSnap(all1, "en");
    expect(taut.sop).toBe("1");
    expect(findKGroups(all1)[0]?.size).toBe(4);
    expect(sopFromGroups(findKGroups(cells))).toMatch(/A|B/);
  });
});
