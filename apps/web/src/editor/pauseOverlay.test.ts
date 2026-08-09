
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

describe("Steam pause overlay", () => {
  it("exposes resume CTA and Esc pause affordance", () => {
    const here = dirname(fileURLToPath(import.meta.url));

  });
});
