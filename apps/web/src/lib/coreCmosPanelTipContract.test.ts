import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));

describe("core lab + cmos forge tips", () => {
  it("keeps early dock calm and fixes core locale", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);

  });

});
