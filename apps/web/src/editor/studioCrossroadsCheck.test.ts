import { describe, expect, it } from "vitest";
import type { Netlist } from "@signal-foundry/simulator-js";
import { runCrossroadsProbeCheck } from "./studioCrossroadsCheck";

const wideNetlist: Netlist = {
  nodes: ["a", "stamp-a/y", "stamp-b/y"],
  gates: [
    { id: "in", kind: "INPUT", inputs: [], output: "a" },
    { id: "stamp-a/not", kind: "NOT", inputs: ["a"], output: "stamp-a/y" },
    { id: "stamp-b/not", kind: "NOT", inputs: ["a"], output: "stamp-b/y" },
    { id: "lamp", kind: "OUTPUT", inputs: ["stamp-a/y"], output: "stamp-a/y" },
  ],
};

const mission = {
  id: "sf.factory-crossroads",
  title: "Crossroads",
  blurb: "",
  goal: "",
  reward: "",
  inputs: ["A"],
  outputs: ["Y"],
  rows: [{ in: { A: "0" }, out: { Y: "1" } }],
} as const;

describe("studio Crossroads mission check", () => {
  it("cannot pass from topology alone, then passes from an executed sink trace", () => {
    const noRun = runCrossroadsProbeCheck(mission, {
      buildNetlist: () => wideNetlist,
      executedTransitions: () => [],
    });
    expect(noRun?.ok).toBe(false);
    expect(noRun?.crossroads.measurement?.delivered).toBe(0);

    const checked = runCrossroadsProbeCheck(mission, {
      buildNetlist: () => wideNetlist,
      executedTransitions: () =>
        [40, 80, 120, 160].map((atPs) => ({
          atPs,
          node: "stamp-a/y",
          value: "1" as const,
        })),
    });
    expect(checked?.ok).toBe(true);
    expect(checked?.crossroads.strategy).toBe("wide-stamp");
    expect(checked?.crossroads.measurement?.delivered).toBe(4);
    expect(checked?.passed).toBe(checked?.total);
  });

  it("honors the mission's measured demand target instead of a completion flag", () => {
    const checked = runCrossroadsProbeCheck(
      { ...mission, throughputGoal: 5 },
      {
        buildNetlist: () => wideNetlist,
        executedTransitions: () =>
          [40, 80, 120, 160].map((atPs) => ({
            atPs,
            node: "stamp-a/y",
            value: "1" as const,
          })),
      },
    );
    expect(checked?.ok).toBe(false);
    expect(checked?.crossroads.targetDelivered).toBe(5);
    expect(checked?.crossroads.measurement?.delivered).toBe(4);
  });
});
