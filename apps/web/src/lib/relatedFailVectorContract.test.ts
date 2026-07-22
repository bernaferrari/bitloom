import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("related lock + fail vector chips", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

  it("shows lock reasons and failing vector chips", () => {
    expect(app).toMatch(/data-concept-graph/);
    expect(app).toMatch(/data-related-chip/);
    expect(app).toMatch(/data-related-locked/);
    expect(app).toMatch(/data-related-lock-tip/);
    expect(app).toMatch(/related\.lockTip/);
    expect(app).toMatch(/capsuleLockedReason/);
    expect(app).toMatch(/data-fail-diag/);
    expect(app).toMatch(/data-fail-vectors/);
    expect(app).toMatch(/data-fail-vector=/);
    expect(app).toMatch(/data-fail-vector-in/);
  });
});
