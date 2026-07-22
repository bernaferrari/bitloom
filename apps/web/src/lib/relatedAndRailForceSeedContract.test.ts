import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("related chips + rail onSelect forceSeed", () => {
  it("routes related and free-play picks through openMissionById forceSeed", () => {
    expect(app).toMatch(/data-related-chip[\s\S]{0,500}?openMissionById\(r\.id, \{ forceSeed: true \}\)/);
    expect(app).not.toMatch(/data-related-chip[\s\S]{0,400}?setActiveMission\(m\)/);
    expect(app).toMatch(/onSelect=\{\(m\) => \{\s*\/\/ Free-play rail/);
    expect(app).toMatch(/onSelect=\{\(m\) => \{[\s\S]{0,200}?openMissionById\(m\.id, \{ forceSeed: true \}\)/);
  });
});
