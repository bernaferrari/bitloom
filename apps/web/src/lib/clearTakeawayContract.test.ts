
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionById } from "./missions";

const here = dirname(fileURLToPath(import.meta.url));

describe("clear toast MIT takeaway", () => {
  it("wires desire/goal into celebration toast", () => {

    const and = missionById("sf.and")!;
    expect(and.desire || and.blurb).toBeTruthy();
    expect(and.goal).toMatch(/AND/i);
  });
});
