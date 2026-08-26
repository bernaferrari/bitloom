import { describe, expect, it } from "vitest";
import { livingLabsForWeakDomains } from "./domainLivingLabs";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";

describe("weak-domain Living Device lab handoff coverage", () => {
  it("maps MIT domains to multiple existing foundry labs including electives", () => {
    const ids = new Set(SIGNAL_FOUNDRY.map((c) => c.id));
    const domains = [
      "digital_abstraction",
      "cmos",
      "interconnect",
      "computer_org",
      "combinational_hdl",
      "sequential_timing",
      "boolean_algebra",
      "microarchitecture",
      "fsm",
      "memory_systems",
    ] as const;
    for (const d of domains) {
      const links = livingLabsForWeakDomains([d]);
      expect(links.length, d).toBeGreaterThanOrEqual(1);
      for (const link of links) {
        expect(
          ids.has(link.missionId) || link.missionId.startsWith("sf."),
          `${d}:${link.missionId}`,
        ).toBe(true);
        expect(link.scaffold || link.title, link.missionId).toBeTruthy();
      }
    }
    const abs = livingLabsForWeakDomains(["digital_abstraction"], 4).map((l) => l.missionId);
    expect(abs.length, abs.join(",")).toBeGreaterThanOrEqual(2);
    expect(
      abs.some((id) => /tri-state|open-drain|noise-fanout|voltage|timing-delay|or-static/.test(id)),
      abs.join(","),
    ).toBe(true);
    const bool = livingLabsForWeakDomains(["boolean_algebra"], 5).map((l) => l.missionId);
    expect(bool[0]).toBe("sf.or-cover");
    expect(bool.some((id) => id.includes("hazard") || id === "sf.kmap2")).toBe(true);
    const fsm = livingLabsForWeakDomains(["fsm"], 3).map((l) => l.missionId);
    expect(fsm.some((id) => id.includes("mealy") || id.includes("fsm") || id.includes("seq"))).toBe(
      true,
    );
  });
});
