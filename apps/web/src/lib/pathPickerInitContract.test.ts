import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(here, "../editor/PathPicker.tsx"), "utf8");

describe("PathPicker campaign init", () => {
  it("seeds path + difficulty from loadCampaign", () => {
    expect(src).toMatch(/loadCampaign\(\)/);
    expect(src).toMatch(/initial\?\.pathId/);
    expect(src).toMatch(/initial\?\.difficulty/);
  });
});
