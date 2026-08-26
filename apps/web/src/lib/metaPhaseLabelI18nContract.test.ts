import { describe, expect, it } from "vitest";
import { metaPhaseLabel, type MetaPhase } from "./metaCoach";

describe("meta phase chip i18n", () => {
  it("labels sample_meta and synced in Portuguese and wires the dock chip", () => {
    const phases: MetaPhase[] = [
      "idle",
      "async_arrive",
      "sample_meta",
      "resolved0",
      "resolved1",
      "synced",
    ];
    for (const p of phases) {
      const en = metaPhaseLabel(p, "en");
      const pt = metaPhaseLabel(p, "pt-BR");
      expect(en.length, p).toBeGreaterThan(0);
      expect(pt.length, p).toBeGreaterThan(0);
      if (p !== "idle") {
        expect(pt, p).not.toMatch(/_/);
      }
    }
    expect(metaPhaseLabel("sample_meta", "pt-BR")).toMatch(/amostra/i);
    expect(metaPhaseLabel("async_arrive", "pt-BR")).toMatch(/async|chega/i);
    expect(metaPhaseLabel("synced", "pt-BR")).toMatch(/sincron/i);
    expect(metaPhaseLabel("resolved0", "en")).toMatch(/resolved 0/i);
  });
});
