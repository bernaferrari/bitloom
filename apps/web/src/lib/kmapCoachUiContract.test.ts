import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildKMapSnap, paintAorB } from "./kmapCoach";
import { preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("kmap coach UI pedagogy", () => {
  it("A+B paint yields OR SOP", () => {
    const cells = paintAorB();
    const snap = buildKMapSnap(cells);
    expect(snap.sop.replace(/\s/g, "")).toMatch(/A\+B|B\+A/);
    expect(snap.groups.length).toBeGreaterThan(0);
  });

  it("dock shows grid labels, groups, paint, clear", () => {
    expect(preferredLabCoachTab("sf.kmap2")).toBe("kmap");
    expect(dock).toMatch(/data-kmap-grid/);
    expect(dock).toMatch(/data-kmap-groups/);
    expect(dock).toMatch(/data-kmap-sop/);
    expect(dock).toMatch(/data-kmap-paint-aorb/);
    expect(dock).toMatch(/data-kmap-clear/);
    expect(dock).toMatch(/KMAP_LABELS/);
  });
});
