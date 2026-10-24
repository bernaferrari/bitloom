import { describe, expect, it } from "vitest";
import { PULSE_MS, pulseShape } from "../sim/physics";

describe("clock rings in 3D", () => {
  it("keeps a slow clock's ring long and clear", () => {
    expect(pulseShape(Infinity)).toEqual({ life: PULSE_MS, peak: 0.7 });
    expect(pulseShape(1000).life).toBe(PULSE_MS);
  });

  it("never lets a fast clock stack rings into a thick band", () => {
    const fast = pulseShape(1000 / 32);
    // At 32 Hz at most three rings overlap, each much fainter than a slow one.
    expect(Math.ceil(fast.life / (1000 / 32))).toBeLessThanOrEqual(3);
    expect(fast.peak).toBeLessThan(0.35);
  });
});
