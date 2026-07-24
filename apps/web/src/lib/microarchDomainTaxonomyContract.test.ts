import { describe, expect, it } from "vitest";
import { DOMAINS, GATE1_SKILLS, SIGNAL_FOUNDRY } from "./foundryCurriculum";

describe("microarchitecture domain taxonomy (MIT path honesty)", () => {
  it("pipeline/hazard/RV path skills leave combinational_hdl; cache lives under memory_systems", () => {
    const byId = Object.fromEntries(DOMAINS.map((d) => [d.id, d]));
    expect(byId.microarchitecture).toBeTruthy();
    expect(byId.memory_systems).toBeTruthy();
    expect(byId.microarchitecture.blurb).toMatch(/Living Device|pipeline|hazard/i);
    expect(byId.memory_systems.blurb).toMatch(/Living Device|cache|memory/i);

    const caps = SIGNAL_FOUNDRY;
    const mustMicro = [
      "sf.pipe-hazard",
      "sf.cpi-reflect",
      "sf.path-synth",
      "sf.branch-pc",
      "sf.rv32i-sum",
      "sf.rv32i-build",
    ];
    for (const id of mustMicro) {
      const c = caps.find((x) => x.id === id);
      expect(c, id).toBeTruthy();
      expect(c!.domainId, id).toBe("microarchitecture");
    }
    const cache = caps.find((x) => x.id === "sf.cache-hit");
    expect(cache?.domainId).toBe("memory_systems");

    for (const sid of ["g1.path.hazard", "g1.path.branch_ctrl", "g1.path.single_cycle", "g1.path.rv_build", "g1.path.synth"]) {
      const s = GATE1_SKILLS.find((x) => x.id === sid);
      expect(s, sid).toBeTruthy();
      expect(s!.domainId, sid).toBe("microarchitecture");
    }
    const mem = GATE1_SKILLS.find((x) => x.id === "g1.mem.cache");
    expect(mem?.domainId).toBe("memory_systems");

    expect(caps.find((x) => x.id === "sf.pipe-hazard")!.domainId).not.toBe("combinational_hdl");
  });
});
