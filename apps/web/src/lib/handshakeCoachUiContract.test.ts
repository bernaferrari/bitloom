import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildHsSnap, phaseOf, stepHandshake } from "./handshakeCoach";

const here = dirname(fileURLToPath(import.meta.url));

describe("handshake coach UI pedagogy", () => {
  it("models fire vs stall", () => {
    expect(phaseOf(true, true)).toBe("transfer");
    expect(phaseOf(true, false)).toBe("stall");
    expect(buildHsSnap({ valid: true, ready: true, transfers: 0, stallBeats: 0 }).fire).toBe(true);
    const r = stepHandshake({ valid: true, ready: false, transfers: 0, stallBeats: 0 });
    expect(r.phase).toBe("stall");
    expect(r.stallBeats).toBe(1);
  });

});
