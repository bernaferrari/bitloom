import { describe, expect, it } from "vitest";
import {
  buildKMapSnap,
  emptyKMap,
  findKGroups,
  isKMapCoachMission,
  paintAorB,
  sopFromGroups,
  toggleKCell,
} from "./kmapCoach";

describe("K-map coach", () => {
  it("A+B pattern groups to A + B", () => {
    const cells = paintAorB();
    const g = findKGroups(cells);
    const sop = sopFromGroups(g);
    expect(sop.replace(/\s/g, "")).toMatch(/^(A\+B|B\+A)$/);
    const snap = buildKMapSnap(cells);
    expect(snap.blurb).toMatch(/A \+ B|group/i);
  });

  it("empty and full maps", () => {
    expect(buildKMapSnap(emptyKMap()).sop).toBe("0");
    expect(buildKMapSnap([1, 1, 1, 1]).sop).toBe("1");
  });

  it("toggle and mission gate", () => {
    let c = emptyKMap();
    c = toggleKCell(c, 2);
    expect(c[2]).toBe(1);
    expect(isKMapCoachMission("sf.kmap2")).toBe(true);
    expect(isKMapCoachMission("sf.and")).toBe(false);
  });
});
