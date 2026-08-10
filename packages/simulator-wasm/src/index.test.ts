import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import type { Logic, Netlist } from "@signal-foundry/simulator-js";
import { createWasmEngine, supportsWasmNetlist, tryLoadWasm } from "./index";

beforeAll(async () => {
  expect(await tryLoadWasm()).toMatchObject({ available: true, engine: "wasm" });
});

describe("capability-negotiated WASM simulator", () => {
  it("executes a supported scalar netlist", () => {
    const netlist = {
      nodes: ["a", "y"],
      gates: [
        { id: "a", kind: "INPUT" as const, inputs: [], output: "a", drive: "0" as const },
        { id: "not", kind: "NOT" as const, inputs: ["a"], output: "y" },
      ],
    };
    expect(supportsWasmNetlist(netlist)).toBe(true);
    const engine = createWasmEngine(netlist)!;
    expect(engine.settle().values.y).toBe("1");
    engine.dispose();
  });

  it("refuses gates outside the proven contract", () => {
    const netlist = {
      nodes: ["y"],
      gates: [{ id: "mux", kind: "MUX2" as const, inputs: [], output: "y" }],
    };
    expect(supportsWasmNetlist(netlist)).toBe(false);
    expect(createWasmEngine(netlist)).toBeNull();
  });

  it("replays every flat V1 trace supported by the public WASM action surface", () => {
    const document = JSON.parse(
      readFileSync(new URL("../../../test-vectors/simulation-contract-v1.json", import.meta.url), "utf8"),
    ) as {
      vectors: {
        id: string;
        netlist?: Netlist;
        options?: { defaultDelayPs?: number };
        actions: (
          | { type: "setInput"; gateId: string; value: Logic }
          | { type: "settle" | "settleTimed"; expect: { values?: Record<string, Logic>; timePs?: number } }
          | { type: string }
        )[];
      }[];
    };
    const supported = document.vectors.filter(
      (vector) =>
        vector.netlist &&
        vector.actions.every((action) => ["setInput", "settle", "settleTimed"].includes(action.type)) &&
        supportsWasmNetlist(vector.netlist),
    );
    expect(supported.length).toBeGreaterThanOrEqual(8);
    for (const vector of supported) {
      const engine = createWasmEngine(vector.netlist!, vector.options)!;
      for (const action of vector.actions) {
        if (action.type === "setInput" && "gateId" in action) {
          engine.setInput(action.gateId, action.value);
          continue;
        }
        if ((action.type === "settle" || action.type === "settleTimed") && "expect" in action) {
          const result = action.type === "settleTimed" ? engine.settleTimed() : engine.settle();
          for (const [node, value] of Object.entries(action.expect.values ?? {}))
            expect(result.values[node], `${vector.id}:${node}`).toBe(value);
          if (action.expect.timePs !== undefined)
            expect(result.timePs, `${vector.id}:timePs`).toBe(action.expect.timePs);
        }
      }
      engine.dispose();
    }
  });
});
