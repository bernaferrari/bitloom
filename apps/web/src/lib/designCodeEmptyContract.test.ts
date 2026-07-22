
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("Design/Code empty stranger surfaces", () => {
  it("offers select-first and cross-links when nothing is selected", () => {
    expect(app).toMatch(/data-design-empty/);
    expect(app).toMatch(/data-design-select-first/);
    expect(app).toMatch(/data-design-open-quest/);
    expect(app).toMatch(/data-code-empty/);
    expect(app).toMatch(/data-code-select-first/);
    expect(app).toMatch(/data-code-open-share/);
    expect(app).toMatch(/nComp: comps\.length/);
  });
});
