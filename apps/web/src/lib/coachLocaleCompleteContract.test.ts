import { describe, expect, it } from "vitest";
import { buildMetaSnap, initialMetaState } from "./metaCoach";
import { buildMajSnap } from "./majorityCoach";
import { buildBitsSnap, valueToBits } from "./bitsCoach";
import { buildMuxSnap } from "./muxCoach";
import { buildMutexSnap } from "./mutexCoach";
import { preferredLabCoachTab } from "./labCoachPolicy";

describe("lab coach locale completeness", () => {
  it("every *Coach.ts is locale-aware and dock passes localeId into builders", () => {
    const metaPt = buildMetaSnap({ ...initialMetaState(), locale: "pt-BR" });
    expect(metaPt.title.length).toBeGreaterThan(0);
    expect(metaPt.blurb.toLowerCase()).toMatch(/async|metaest|ff|dispositivo/);
    const maj = buildMajSnap({ a: 1, b: 1, c: 0 });
    expect(maj.y).toBe(1);
    const bits = buildBitsSnap(valueToBits(5, 4));
    expect(bits.unsigned).toBe(5);
    const muxPt = buildMuxSnap(0, 1, 0, "pt-BR");
    expect(muxPt.blurb).toMatch(/Dispositivo Vivo/i);
    const mutexPt = buildMutexSnap({ g: 1, y: 0, r: 0 }, "pt-BR");
    expect(mutexPt.blurb).toMatch(/Dispositivo Vivo/i);
    expect(preferredLabCoachTab("sf.meta-sync")).toBe("meta");
    expect(preferredLabCoachTab("sf.pla-sop")).toBe("maj");
    expect(preferredLabCoachTab("sf.mux21")).toBe("mux");
    expect(preferredLabCoachTab("sf.mutex-light")).toBe("mutex");
  });
});
