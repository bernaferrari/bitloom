import { describe, expect, it } from "vitest";
import { JsEngine, type Netlist } from "@signal-foundry/simulator-js";
import { demandProfile } from "./demandDial";
import { evaluateDemandEconomy } from "./demandEconomy";
import { displayFrameSamples } from "./displayWorkload";
import { measureFactoryTransactions } from "./factoryTransactions";

/** Identical inverter truth, different circuit depth, actual timed execution. */
function runDisplay(depth: 1 | 3) {
  const netlist: Netlist = {
    nodes: ["source"],
    gates: [{ id: "switch", kind: "INPUT", inputs: [], output: "source", drive: "0" }],
  };
  const outputs: string[] = [];
  for (let pixel = 0; pixel < 64; pixel++) {
    let input = "source";
    for (let stage = 0; stage < depth; stage++) {
      const output = `pixel${pixel}:stage${stage}`;
      netlist.nodes.push(output);
      netlist.gates.push({ id: output, kind: "NOT", inputs: [input], output });
      input = output;
    }
    outputs.push(input);
  }
  const engine = new JsEngine(netlist, { timed: true, defaultDelayPs: 100 });
  engine.setInput("switch", "0");
  const result = engine.settleTimed();
  const metrics = measureFactoryTransactions(
    displayFrameSamples({
      frameId: `depth${depth}`,
      targetPixels: 64,
      orderOpenPs: 0,
      settleAtPs: result.timePs,
      sinks: outputs.map((outputId) => ({ outputId, value: result.values[outputId]! })),
    }),
  );
  return { result, metrics, outputs };
}

describe("display architecture under demand", () => {
  it("lets both circuits fill a display but requires the shorter path for fast refresh", () => {
    const deep = runDisplay(3);
    const shallow = runDisplay(1);
    expect(deep.outputs.every((id) => deep.result.values[id] === "1")).toBe(true);
    expect(shallow.outputs.every((id) => shallow.result.values[id] === "1")).toBe(true);
    expect(evaluateDemandEconomy(demandProfile(4), deep.metrics).state).toBe("flowing");
    expect(evaluateDemandEconomy(demandProfile(5), deep.metrics)).toMatchObject({
      state: "backpressured",
      lateTransactions: 64,
    });
    expect(evaluateDemandEconomy(demandProfile(5), shallow.metrics).state).toBe("flowing");
    expect(shallow.result.timePs).toBeLessThan(deep.result.timePs!);
  });
});
