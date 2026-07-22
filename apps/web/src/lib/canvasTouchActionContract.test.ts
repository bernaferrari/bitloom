import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("canvas touch-action for Deck", () => {
  it("circuit-canvas disables browser gestures (touch-action/touch-none)", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");
    const css = [
      readFileSync(join(root, "src/index.css"), "utf8"),
      readFileSync(join(root, "src/app.css"), "utf8"),
    ].join("\n");
    // Tailwind touch-none and/or explicit touch-action: none on .circuit-canvas
    expect(
      /\.circuit-canvas[^{]*\{[^}]*touch-none/.test(css) ||
        /\.circuit-canvas[^{]*\{[^}]*touch-action:\s*none/.test(css),
    ).toBe(true);
  });
});
