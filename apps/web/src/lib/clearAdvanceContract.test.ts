import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CLEAR_AUTO_ADVANCE_MS,
  clearAdvanceLabel,
  shouldAutoAdvanceClear,
} from "./clearAdvance";

const here = dirname(fileURLToPath(import.meta.url));
const appOnly = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");
const app = appOnly + "\n" + dock;

describe("clear auto-advance", () => {
  it("gates on stayOnClear and nextId", () => {
    expect(
      shouldAutoAdvanceClear({ stayOnClear: false, nextId: "sf.and" }),
    ).toBe(true);
    expect(
      shouldAutoAdvanceClear({ stayOnClear: true, nextId: "sf.and" }),
    ).toBe(false);
    expect(shouldAutoAdvanceClear({ stayOnClear: false, nextId: null })).toBe(
      false,
    );
    expect(CLEAR_AUTO_ADVANCE_MS).toBeGreaterThan(1000);
    expect(clearAdvanceLabel(3, "Next")).toBe("Next · 3");
  });

  it("studio wires countdown and enter", () => {
    expect(app).toMatch(/startClearAdvance/);
    expect(app).toMatch(/clearAdvanceLeft/);
    expect(app).toMatch(/clear-advance-effect/);
    expect(app).toMatch(/clear-advance-enter/);
    expect(app).toMatch(/clearAdvanceLabel/);
  });
});
