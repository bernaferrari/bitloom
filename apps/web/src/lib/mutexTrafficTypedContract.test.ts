import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildTrafficPhaseSnap } from "./mutexCoach";

const here = dirname(fileURLToPath(import.meta.url));

describe("mutex traffic typed coach", () => {
  it("Q00 is G phase one-hot", () => {
    const s = buildTrafficPhaseSnap(0, 0);
    expect(s.phaseLabel).toMatch(/G/);
    expect(s.safe).toBe(1);
    expect(s.decodeLine).toMatch(/G=/);
  });

});
