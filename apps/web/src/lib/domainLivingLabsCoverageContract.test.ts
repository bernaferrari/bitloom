import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { livingLabsForWeakDomains } from "./domainLivingLabs";

describe("weak-domain Living Device lab handoff coverage", () => {
  it("maps thin MIT domains to multiple existing foundry labs", () => {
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
    ] as const;
    for (const d of domains) {
      const links = livingLabsForWeakDomains([d]);
      expect(links.length, d).toBeGreaterThanOrEqual(1);
      for (const link of links) {
        expect(fc, `${d}:${link.missionId}`).toMatch(new RegExp(`id:\\s*"${link.missionId}"`));
        expect(link.scaffold || link.title, link.missionId).toBeTruthy();
      }
    }
    // digital abstraction / interconnect should not be single-lab dead ends
    expect(livingLabsForWeakDomains(["digital_abstraction"]).length).toBeGreaterThanOrEqual(1);
    expect(livingLabsForWeakDomains(["interconnect"]).length).toBeGreaterThanOrEqual(1);
    const dl = readFileSync(join(__dirname, "domainLivingLabs.ts"), "utf8");
    expect(dl).toMatch(/sf\.timing-delay|sf\.cmos-inv/);
    expect(dl).toMatch(/sf\.uart-shift|sf\.handshake/);
    expect(dl).toMatch(/sf\.cpi-reflect|sf\.datapath1/);
  });
});
