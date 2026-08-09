import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("fail haptic wiring", () => {
  it("CircuitStudioApp pulses fail haptics near setFailKind", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");

    // at least one call site beside the definition

  });
});
