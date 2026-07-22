import { describe, expect, it } from "vitest";
import { missionCopy } from "./missionCopy";

describe("alu-bit / pipe-hazard / edge-rise PT goals", () => {
  it("avoids bare SUM/pass/forward/posedge/datapath loanwords", () => {
    const alu = missionCopy("sf.alu-bit", "pt-BR", {
      title: "t",
      desire: "d",
      goal: "Y = A XOR B if OP=0 (bit SUM), Y = B if OP=1 (pass)",
      blurb: "Datapath atom.",
    });
    expect(alu.goal.toLowerCase()).toMatch(/soma|passa/);
    expect(alu.goal).not.toMatch(/\bSUM\b|\bpass\b/);
    expect(alu.blurb.toLowerCase()).toMatch(/caminho de dados/);
    expect(alu.blurb.toLowerCase()).not.toMatch(/\bdatapath\b/);

    const pipe = missionCopy("sf.pipe-hazard", "pt-BR", {
      title: "t",
      desire: "d",
      goal: "Explain load-use and why bubble (or forward) is needed",
      blurb: "b",
    });
    expect(pipe.goal.toLowerCase()).toMatch(/encaminhamento|bolha|load-use/);
    expect(pipe.goal.toLowerCase()).not.toMatch(/\bforward\b/);

    const edge = missionCopy("sf.edge-rise", "pt-BR", {
      title: "t",
      desire: "d",
      goal: "Mealy rise: Y = A AND NOT Q where Q is A delayed one posedge",
      blurb: "b",
    });
    expect(edge.goal.toLowerCase()).toMatch(/borda de subida/);
    expect(edge.goal.toLowerCase()).not.toMatch(/\bposedge\b/);
  });
});
