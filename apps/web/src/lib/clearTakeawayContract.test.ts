
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { missionById } from "./missions";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("clear toast MIT takeaway", () => {
  it("wires desire/goal into celebration toast", () => {
    expect(app).toMatch(/data-clear-takeaway/);
    expect(app).toMatch(/clearTakeaway/);
    expect(app).toMatch(/Why it holds|clear\.whyHolds|Por que se sustenta/);
    expect(app).toMatch(/takeaway:\s*clearTakeaway\(m\)/);
    const and = missionById("sf.and")!;
    expect(and.desire || and.blurb).toBeTruthy();
    expect(and.goal).toMatch(/AND/i);
  });
});
