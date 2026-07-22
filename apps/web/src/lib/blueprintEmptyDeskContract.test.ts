
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("static blueprint empty desk", () => {
  it("shows closed-tool empty state even when seededEmpty", () => {
    expect(app).toMatch(/data-board-empty/);
    expect(app).toMatch(/data-blueprint-empty-title/);
    expect(app).toMatch(/data-blueprint-empty-body/);
    expect(app).toMatch(/static_cert/);
    expect(app).toMatch(/Thinking desk|empty\.thinkingDesk/);
    // isEmpty treats blueprint/static as empty with zero components
    const slice = app.slice(app.indexOf("const isEmpty"), app.indexOf("const isEmpty") + 500);
    expect(slice).toMatch(/scaffold === "blueprint"/);
    expect(slice).toMatch(/kind === "static_cert"/);
  });
});
