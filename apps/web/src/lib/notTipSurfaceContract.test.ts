import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("notTip stranger surfaces", () => {
  it("primary strip shows goal + truth", () => {
    expect(app).toMatch(/data-not-tip-primary/);
    expect(app).toMatch(/data-not-tip-primary-goal/);
    expect(app).toMatch(/data-not-tip-primary-truth/);
    expect(app).toMatch(/data-not-tip-primary-mission/);
  });

  it("quest/stuck card shows place, truth, blurb", () => {
    expect(app).toMatch(/data-not-tip-goal/);
    expect(app).toMatch(/data-not-tip-place/);
    expect(app).toMatch(/data-not-tip-truth/);
    expect(app).toMatch(/data-not-tip-blurb/);
    expect(app).toMatch(/data-not-tip-mission/);
  });
});
