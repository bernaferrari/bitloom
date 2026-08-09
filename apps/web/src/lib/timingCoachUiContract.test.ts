import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDelaySnap, stepDelayTime } from "./delayCoach";
import { buildSetupHoldSnap } from "./setupHoldCoach";
import { preferredLabCoachTab } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));

describe("timing spine coach UI", () => {
  it("delay walks hold then X then settle", () => {
    const s0 = buildDelaySnap({ a: 1, t: 0 });
    expect(s0.phase).toBe("hold");
    expect(s0.yNow).not.toBe("X");
    const s1 = buildDelaySnap({ a: 1, t: 1 });
    expect(s1.phase).toBe("contaminate");
    expect(s1.yNow).toBe("X");
    const s3 = buildDelaySnap({ a: 1, t: 3 });
    expect(s3.phase).toBe("settled");
    expect(stepDelayTime(3, 3)).toBe(-1);
  });

  it("setup/hold fails are labeled", () => {
    expect(buildSetupHoldSnap("hold_fail").holdOk).toBe(false);
    expect(buildSetupHoldSnap("setup_fail").setupOk).toBe(false);
    expect(preferredLabCoachTab("sf.setup-hold")).toBe("su");
    expect(preferredLabCoachTab("sf.timing-delay")).toBe("delay");
  });

});
