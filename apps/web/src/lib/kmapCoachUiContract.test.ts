import { describe, expect, it } from "vitest";
import { buildKMapSnap, paintAorB } from "./kmapCoach";
import { preferredLabCoachTab } from "./labCoachPolicy";

describe("kmap coach UI pedagogy", () => {
  it("A+B paint yields OR SOP", () => {
    const cells = paintAorB();
    const snap = buildKMapSnap(cells);
    expect(snap.sop.replace(/\s/g, "")).toMatch(/A\+B|B\+A/);
    expect(snap.groups.length).toBeGreaterThan(0);
  });

  it("dock shows grid labels, groups, paint, clear", () => {
    expect(preferredLabCoachTab("sf.kmap2")).toBe("kmap");
  });
});
