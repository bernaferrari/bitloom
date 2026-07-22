import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("fail haptic wiring", () => {
  it("CircuitStudioApp pulses fail haptics near setFailKind", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");
    const src = readFileSync(join(root, "src/editor/CircuitStudioApp.tsx"), "utf8");
    expect(src).toContain("function playFailPulse");
    expect(src).toContain('pulseHaptic("fail")');
    // at least one call site beside the definition
    expect((src.match(/playFailPulse\(\)/g) ?? []).length).toBeGreaterThanOrEqual(2);
    expect(src).toMatch(/playFailPulse\(\);\s*\n\s*setFailKind\(/);
  });
});
