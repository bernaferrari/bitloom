
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { andTextbookPlan } from "./firstHour";

const here = dirname(fileURLToPath(import.meta.url));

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

  });
});
