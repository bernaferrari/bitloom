import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("deck UI scale first-run default", () => {
  it("defaults uiScale to 130 on Deck when unset", () => {
    expect(app).toMatch(/defaultDeckMode\(\)/);
    expect(app).toMatch(/return "130"/);
    expect(app).toMatch(/circuit-studio\.uiScale/);
  });
});
