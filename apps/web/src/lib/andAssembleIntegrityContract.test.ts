
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { andTextbookPlan } from "./firstHour";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("AND coach assemble integrity", () => {
  it("plan places AND and coach verifies gate before test", () => {
    const io = [
      { id: "a", typeId: "C-INPUT", x: 200, y: 200, label: "A" },
      { id: "b", typeId: "C-INPUT", x: 200, y: 280, label: "B" },
      { id: "y", typeId: "C-OUTPUT", x: 560, y: 238, label: "Y" },
    ];
    const plan = andTextbookPlan(io);
    expect(plan).toBeTruthy();
    expect(plan!.places.some((p) => p.typeId === "C-AND")).toBe(true);
    expect(plan!.wires.length).toBeGreaterThanOrEqual(3);
    expect(app).toMatch(/Could not place AND|status\.couldNotPlaceAnd/);
    expect(app).toMatch(/comps2\.some\(\(c\) => c\.typeId === "C-AND"\)/);
    expect(app).toMatch(/data-design-empty/);
    expect(app).toMatch(/data-code-empty/);
  });
});
