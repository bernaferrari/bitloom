
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("early-cert rail chrome compact", () => {
  it("collapses spine/syllabus behind Details on primary coach beats", () => {
    expect(app).toMatch(/data-rail-chrome-compact/);
    expect(app).toMatch(/data-rail-chrome-toggle/);
    expect(app).toMatch(/showFullRailChrome/);
    expect(app).toMatch(/hasPrimaryAssembleCoach\(activeMission\(\)\?\.id\)/);
    expect(app).toMatch(/data-syllabus-hours/);
    // syllabus gated
    expect(app).toMatch(/Show when=\{showFullRailChrome\(\)\}>[\s\S]*data-syllabus-hours/);
  });
});
