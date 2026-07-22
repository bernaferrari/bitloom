import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("Deck tap targets", () => {
  it("deck mode enforces ≥2.5rem controls and ≥2.75rem primary hit targets", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");
    const css = readFileSync(join(root, "src/index.css"), "utf8");
    expect(css).toMatch(/\[data-deck-mode="true"\][^{]*\.cs-btn[\s\S]*?min-height:\s*2\.5rem/);
    expect(css).toMatch(/\[data-deck-mode="true"\][\s\S]*?\.cs-palette-item[\s\S]*?min-height:\s*2\.75rem/);
    expect(css).toMatch(/\[data-deck-mode="true"\][\s\S]*?\[data-stuck-help\] button[\s\S]*?min-height:\s*2\.75rem/);
  });
});
