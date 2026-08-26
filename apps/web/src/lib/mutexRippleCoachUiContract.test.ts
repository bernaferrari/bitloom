import { describe, expect, it } from "vitest";
import { buildMutexSnap } from "./mutexCoach";
import { buildRippleSnap } from "./rippleCoach";
import { preferredLabCoachTab } from "./labCoachPolicy";

describe("mutex + ripple coach UI", () => {
  it("exactly-one is safe; multi is not", () => {
    expect(buildMutexSnap({ g: 1, y: 0, r: 0 }).safe).toBe(1);
    expect(buildMutexSnap({ g: 1, y: 1, r: 0 }).kind).toBe("multi");
    expect(buildMutexSnap({ g: 0, y: 0, r: 0 }).kind).toBe("zero");
  });

  it("ripple depth is width; Cout on F+F", () => {
    const s = buildRippleSnap(15, 15);
    expect(s.depth).toBe(4);
    expect(s.cout).toBe(1);
    expect(s.carries.length).toBe(5);
  });

  it("dock surfaces SAFE, bool, carry chips", () => {
    expect(preferredLabCoachTab("sf.mutex-light")).toBe("mutex");
  });
});
