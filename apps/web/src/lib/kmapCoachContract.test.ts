import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildKMapSnap,
  emptyKMap,
  findKGroups,
  isKMapCoachMission,
  paintAorB,
  sopFromGroups,
  toggleKCell,
} from "./kmapCoach";

const here = dirname(fileURLToPath(import.meta.url));

describe("K-map coach", () => {
  it("A+B pattern groups to A + B", () => {
    const cells = paintAorB(); // 0,1,1,1
    const g = findKGroups(cells);
    const sop = sopFromGroups(g);
    // accept A+B or B+A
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
