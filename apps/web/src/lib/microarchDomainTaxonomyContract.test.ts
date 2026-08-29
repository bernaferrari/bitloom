import { describe, expect, it } from "vitest";
import { DOMAINS, GATE1_SKILLS, SIGNAL_FOUNDRY } from "./foundryCurriculum";

describe("microarchitecture domain taxonomy (MIT path honesty)", () => {
  it("pipeline/hazard/RV/x86/ALU path leave combinational_hdl; handshake→interconnect; cache→memory", () => {
    const byId = Object.fromEntries(DOMAINS.map((d) => [d.id, d]));
    expect(byId.microarchitecture).toBeDefined();
    expect(byId.microarchitecture!.blurb).toMatch(/Living Device|pipeline|hazard/i);
    expect(byId.memory_systems).toBeDefined();
    expect(byId.memory_systems!.blurb).toMatch(/Living Device|cache|memory/i);
    expect(byId.interconnect).toBeDefined();
    expect(byId.interconnect!.blurb).toMatch(/Living Device|handshake|ready/i);
    expect(byId.computer_org).toBeDefined();
    expect(byId.computer_org!.blurb).toMatch(/Living Device|datapath|cycle/i);

    const caps = SIGNAL_FOUNDRY;
    const mustMicro = [
      "sf.forward-mux",
      "sf.load-use-stall",
      "sf.pipe-hazard",
      "sf.stall-tax",
      "sf.cpi-reflect",
      "sf.path-synth",
      "sf.branch-pc",
      "sf.rv32i-sum",
      "sf.rv32i-build",
      "sf.x86-micro",
      "sf.alu-bit",
      "sf.alu-or",
    ];
    for (const id of mustMicro) {
      const c = caps.find((x) => x.id === id);
      expect(c, id).toBeTruthy();
      expect(c!.domainId, id).toBe("microarchitecture");
    }
    expect(caps.find((x) => x.id === "sf.cache-hit")?.domainId).toBe("memory_systems");
    expect(caps.find((x) => x.id === "sf.handshake")?.domainId).toBe("interconnect");
    expect(caps.find((x) => x.id === "sf.fp-order")?.domainId).toBe("computer_org");

    for (const sid of [
      "g1.path.hazard",
      "g1.path.branch_ctrl",
      "g1.path.single_cycle",
      "g1.path.rv_build",
      "g1.path.synth",
      "g1.path.alu",
      "g1.path.alu_or",
      "g1.path.width",
    ]) {
      const s = GATE1_SKILLS.find((x) => x.id === sid);
      expect(s, sid).toBeTruthy();
      expect(s!.domainId, sid).toBe("microarchitecture");
    }
    expect(GATE1_SKILLS.find((x) => x.id === "g1.path.handshake")?.domainId).toBe("interconnect");
    expect(GATE1_SKILLS.find((x) => x.id === "g1.mem.cache")?.domainId).toBe("memory_systems");
    expect(GATE1_SKILLS.find((x) => x.id === "g1.arith.fp")?.domainId).toBe("computer_org");

    expect(caps.find((x) => x.id === "sf.pipe-hazard")!.domainId).not.toBe("combinational_hdl");
    expect(caps.find((x) => x.id === "sf.x86-micro")!.domainId).not.toBe("combinational_hdl");
  });
});
