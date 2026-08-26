import { describe, expect, it } from "vitest";
import {
  buildKMapSnap,
  emptyKMap,
  findKGroups,
  sopFromGroups,
  toggleKCell,
  type KMapCells,
} from "./kmapCoach";
import { missionWantsPinValues } from "./missionTrack";

describe("2-var K-map SOP pedagogy on Living Device", () => {
  it("Gray groups, power-of-two SOP, Living Device match language", () => {
    expect(missionWantsPinValues({ id: "sf.kmap2" })).toBe(true);

    let cells = emptyKMap();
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
