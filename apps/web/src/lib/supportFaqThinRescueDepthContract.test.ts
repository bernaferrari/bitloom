import { describe, expect, it } from "vitest";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq";

describe("softlock/crash/language/progress thin FAQ depth", () => {
  it("names closed-tool dark desk, Core lamp truth, and CMOS locale switch", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const id of ["softlock", "crash", "language", "progress"] as const) {
        const row = supportFaqItems(locale).find((x) => x.id === id)!;
        expect(row.a.length, id).toBeGreaterThan(430);
        expect(row.a, id).toMatch(/Living Device|Dispositivo Vivo/);
      }
    }
    expect(supportFaqItems("en").find((x) => x.id === "softlock")!.a).toMatch(
      /closed-tool|not a softlock|escape the trap/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "crash")!.a).toMatch(
      /Core lab|closed-tool|export before hard reset/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "language")!.a).toMatch(
      /pMOS|nMOS|two-flop|same profile/i,
    );
    expect(supportFaqItems("en").find((x) => x.id === "progress")!.a).toMatch(
      /closed-tool|local-first|Predict/i,
    );
  });
});
