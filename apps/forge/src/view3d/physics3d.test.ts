import { describe, expect, it } from "vitest";
import { PhysicsOverlay3D } from "./physics3d";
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

it("removes active clock rings immediately when leaving Timing view", () => {
  const overlay = new PhysicsOverlay3D(1, () => 0);
  const rects = [{ id: "clock", x0: 0, x1: 2, y0: 0, y1: 1 }];
  try {
    overlay.pulse(rects, new Set(["clock"]), 0);
    expect(overlay.frame(10, false)).toBe(true);
    overlay.clearPulses();
    expect(overlay.frame(11, false)).toBe(false);
    expect(overlay.group.children.every((group) => group.children.length === 0)).toBe(true);
  } finally {
    overlay.dispose();
  }
});
