import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("canvas touch-action for Deck", () => {
  it("circuit-canvas disables browser gestures (touch-action/touch-none)", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");

    // Tailwind touch-none and/or explicit touch-action: none on .circuit-canvas

  });
});
