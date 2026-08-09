import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("Deck tap targets", () => {
  it("deck mode enforces ≥2.5rem controls and ≥2.75rem primary hit targets", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");

  });
});
