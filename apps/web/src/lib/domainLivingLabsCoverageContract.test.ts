import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { livingLabsForWeakDomains } from "./domainLivingLabs";

describe("weak-domain Living Device lab handoff coverage", () => {
  it("maps MIT domains to multiple existing foundry labs including electives", () => {
    const fc = readFileSync(join(__dirname, "foundryCurriculum.ts"), "utf8");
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
        expect(fc, `${d}:${link.missionId}`).toMatch(new RegExp(`id:\\s*"${link.missionId}"`));
        expect(link.scaffold || link.title, link.missionId).toBeTruthy();
      }
    }
    // multi-lab rebuild: specialty electives appear after living primary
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

    const dl = readFileSync(join(__dirname, "domainLivingLabs.ts"), "utf8");
    expect(dl).toMatch(/sf\.timing-delay|sf\.cmos-inv/);
    expect(dl).toMatch(/sf\.uart-shift|sf\.handshake/);
    expect(dl).toMatch(/sf\.cpi-reflect|sf\.datapath1/);
    expect(dl).toMatch(/limitPerDomain/);
  });
});
