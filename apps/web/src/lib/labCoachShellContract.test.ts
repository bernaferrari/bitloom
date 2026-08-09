import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));

describe("lab coach shell stranger chrome", () => {
  it("keeps first-hour dock quiet for blink", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
    expect(labCoachDockAllowed("sf.and", 1)).toBe(false);
  });

});
