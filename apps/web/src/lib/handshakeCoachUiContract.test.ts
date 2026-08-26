import { describe, expect, it } from "vitest";
import { buildHsSnap, phaseOf, stepHandshake } from "./handshakeCoach";

describe("handshake coach UI pedagogy", () => {
  it("models fire vs stall", () => {
    expect(phaseOf(true, true)).toBe("transfer");
    expect(phaseOf(true, false)).toBe("stall");
    expect(buildHsSnap({ valid: true, ready: true, transfers: 0, stallBeats: 0 }).fire).toBe(true);
    const result = stepHandshake({ valid: true, ready: false, transfers: 0, stallBeats: 0 });
    expect(result.phase).toBe("stall");
    expect(result.stallBeats).toBe(1);
  });
});
