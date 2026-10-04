import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import type { PackedLogicValue } from "@signal-foundry/core";
import type { HierarchicalPackedNetlistV2, Logic, Netlist } from "@signal-foundry/simulator-js";
import {
  createPackedTimedWasmEngine,
  createPackedWasmEngine,
  createWasmEngine,
  supportsWasmNetlist,
  supportsWasmPackedNetlist,
  tryLoadWasm,
} from "./index";

beforeAll(async () => {
  expect(await tryLoadWasm()).toMatchObject({ available: true, engine: "wasm" });
});

describe("capability-negotiated WASM simulator", () => {
  it("advertises only the packaged packed contract", async () => {
    expect(await tryLoadWasm()).toMatchObject({
      packedCapabilities: {
        contract: "SimulationContractV2",
        profiles: ["packed-netlist-v1"],
        timing: "transport",
        explanation: false,
      },
    });
    expect(supportsWasmPackedNetlist()).toBe(true);
  });

  it("replays every packed untimed checkpoint through the real WASM artifact", () => {
    const document = JSON.parse(
      readFileSync(
        new URL(
          "../../../test-vectors/simulation-contract-v2-netlist-execution.json",
          import.meta.url,
        ),
        "utf8",
      ),
    ) as {
      vectors: {
        id: string;
        netlist: HierarchicalPackedNetlistV2;
        actions: (
          | { type: "setInput"; gateId: string; value: PackedLogicValue }
          | { type: "settle"; expect: Record<string, string> }
        )[];
      }[];
    };
    for (const vector of document.vectors) {
      const engine = createPackedWasmEngine(vector.netlist)!;
      for (const action of vector.actions) {
        if (action.type === "setInput") engine.setInput(action.gateId, action.value);
        else {
          const result = engine.settle();
          for (const [node, expected] of Object.entries(action.expect))
            expect(result.values[node]?.bits.join(""), `${vector.id}:${node}`).toBe(expected);
        }
      }
      engine.dispose();
    }
  });

  it("replays every packed timing checkpoint through the real WASM artifact", () => {
    const document = JSON.parse(
      readFileSync(
        new URL("../../../test-vectors/simulation-contract-v2-timing.json", import.meta.url),
        "utf8",
      ),
    ) as {
      vectors: {
        id: string;
        netlist: HierarchicalPackedNetlistV2;
        actions: (
          | { type: "scheduleInput"; gateId: string; timePs: number; value: PackedLogicValue }
          | { type: "settleTimed"; expect: { timePs: number; node: string; value: string }[] }
        )[];
      }[];
    };
    for (const vector of document.vectors) {
      const engine = createPackedTimedWasmEngine(vector.netlist)!;
      for (const action of vector.actions) {
        if (action.type === "scheduleInput")
          engine.scheduleInput(action.gateId, action.value, action.timePs);
        else {
          const result = engine.settleTimed();
          const nodes = new Set(action.expect.map((item) => item.node));
          expect(
            result.transitions
              .filter((transition) => nodes.has(transition.node))
              .map((transition) => ({
                timePs: transition.timePs,
                node: transition.node,
                value: transition.value.bits.join(""),
              })),
            vector.id,
          ).toEqual(action.expect);
        }
      }
      engine.dispose();
    }
  });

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

  it("passes programmed ROM words through the packaged native JSON bridge", () => {
    const netlist: Netlist = {
      nodes: ["a1", "a0", "y"],
      gates: [
        { id: "a1", kind: "INPUT", inputs: [], output: "a1", drive: "0" },
        { id: "a0", kind: "INPUT", inputs: [], output: "a0", drive: "0" },
        { id: "rom", kind: "ROM4", inputs: ["a1", "a0"], output: "y", code: "0101" },
      ],
    };
    for (const timed of [false, true]) {
      const engine = createWasmEngine(netlist)!;
      const outputs: string[] = [];
      for (let address = 0; address < 4; address++) {
        engine.setInput("a1", address & 2 ? "1" : "0");
        engine.setInput("a0", address & 1 ? "1" : "0");
        outputs.push((timed ? engine.settleTimed() : engine.settle()).values.y!);
      }
      expect(outputs.join("")).toBe("0101");
      engine.dispose();
    }
  });

  it("initializes scalar RAM from saved words and keeps live writes independent of that seed", () => {
    const netlist: Netlist = {
      nodes: ["a2", "a1", "a0", "we", "d", "q"],
      gates: [
        ...["a2", "a1", "a0", "we", "d"].map((id) => ({ id, kind: "INPUT" as const, inputs: [], output: id, drive: "0" as const })),
        { id: "ram", kind: "RAM8", inputs: ["a2", "a1", "a0", "we", "d"], output: "q", code: "10000001" },
      ],
    };
    for (const timed of [false, true]) {
      const engine = createWasmEngine(netlist)!;
      const read = () => (timed ? engine.settleTimed() : engine.settle()).values.q;
      expect(read()).toBe("1");
      engine.setInput("a0", "1");
      expect(read()).toBe("0");
      engine.setInput("a2", "1"); engine.setInput("a1", "1");
      expect(read()).toBe("1");
      engine.setInput("a2", "0"); engine.setInput("a1", "0"); engine.setInput("a0", "0");
      engine.setInput("we", "1"); engine.setInput("d", "0");
      expect(read()).toBe("0");
      engine.setInput("we", "0");
      expect(read()).toBe("0");
      engine.dispose();
      const reload = createWasmEngine(netlist)!;
      expect((timed ? reload.settleTimed() : reload.settle()).values.q).toBe("1");
      reload.dispose();
    }
    expect(netlist.gates.at(-1)?.code).toBe("10000001");
  });

  it("keeps an aliased output probe from creating X on a timed rerun", () => {
    const netlist = {
      nodes: ["a", "y"],
      gates: [
        { id: "in", kind: "INPUT" as const, inputs: [], output: "a", drive: "0" as const },
        { id: "not", kind: "NOT" as const, inputs: ["a"], output: "y" },
        // The editor's C-OUTPUT uses the observed net as its own output node.
        { id: "out", kind: "OUTPUT" as const, inputs: ["y"], output: "y" },
      ],
    };
    const engine = createWasmEngine(netlist)!;
    const first = engine.settleTimed();
    expect(first.values.y).toBe("1");
    expect(first.transitions?.some((transition) => transition.value === "X")).toBe(false);
    engine.setInput("in", "1");
    const second = engine.settleTimed();
    expect(second.values.y).toBe("0");
    expect(second.transitions?.some((transition) => transition.value === "X")).toBe(false);
    engine.dispose();
  });

  it("executes the proven TFF scalar capability through the real WASM artifact", () => {
    const netlist = {
      nodes: ["t", "clk", "q"],
      gates: [
        { id: "t", kind: "INPUT" as const, inputs: [], output: "t", drive: "1" as const },
        { id: "clk", kind: "INPUT" as const, inputs: [], output: "clk", drive: "0" as const },
        { id: "tff", kind: "TFF" as const, inputs: ["t", "clk"], output: "q" },
      ],
    };
    expect(supportsWasmNetlist(netlist)).toBe(true);
    const engine = createWasmEngine(netlist)!;
    expect(engine.settle().values.q).toBe("0");
    engine.setInput("clk", "1");
    expect(engine.settle().values.q).toBe("1");
    engine.setInput("clk", "0");
    engine.settle();
    engine.setInput("clk", "1");
    expect(engine.settle().values.q).toBe("0");
    engine.dispose();
  });

  it("refuses gates outside the proven contract instead of falling back to BUF", () => {
    const netlist = {
      nodes: ["a", "y"],
      gates: [
        { id: "a", kind: "INPUT" as const, inputs: [], output: "a", drive: "0" as const },
        { id: "unknown", kind: "NOT_A_REAL_GATE" as never, inputs: ["a"], output: "y" },
      ],
    };
    expect(supportsWasmNetlist(netlist)).toBe(false);
    expect(createWasmEngine(netlist)).toBeNull();
  });

  it("executes the widened NAND/NOR/MUX2 scalar subset through the real WASM artifact", () => {
    const netlist = {
      nodes: ["a", "b", "s", "nand_y", "nor_y", "mux_y"],
      gates: [
        {
          id: "a_in",
          kind: "INPUT" as const,
          inputs: [] as string[],
          output: "a",
          drive: "1" as const,
        },
        {
          id: "b_in",
          kind: "INPUT" as const,
          inputs: [] as string[],
          output: "b",
          drive: "0" as const,
        },
        {
          id: "s_in",
          kind: "INPUT" as const,
          inputs: [] as string[],
          output: "s",
          drive: "0" as const,
        },
        { id: "nand", kind: "NAND" as const, inputs: ["a", "b"], output: "nand_y" },
        { id: "nor", kind: "NOR" as const, inputs: ["a", "b"], output: "nor_y" },
        { id: "mux", kind: "MUX2" as const, inputs: ["a", "b", "s"], output: "mux_y" },
      ],
    };
    expect(supportsWasmNetlist(netlist)).toBe(true);
    const engine = createWasmEngine(netlist)!;
    expect(engine.settle().values).toMatchObject({ nand_y: "1", nor_y: "0", mux_y: "1" });
    engine.setInput("s_in", "1");
    expect(engine.settle().values.mux_y).toBe("0");
    engine.dispose();
  });

  it("replays every flat V1 trace supported by the public WASM action surface", () => {
    const document = JSON.parse(
      readFileSync(
        new URL("../../../test-vectors/simulation-contract-v1.json", import.meta.url),
        "utf8",
      ),
    ) as {
      vectors: {
        id: string;
        netlist?: Netlist;
        options?: { defaultDelayPs?: number };
        actions: (
          | { type: "setInput"; gateId: string; value: Logic }
          | {
              type: "settle" | "settleTimed";
              expect: { values?: Record<string, Logic>; timePs?: number };
            }
          | { type: string }
        )[];
      }[];
    };
    const supported = document.vectors.filter(
      (vector) =>
        vector.netlist &&
        vector.actions.every((action) =>
          ["setInput", "settle", "settleTimed"].includes(action.type),
        ) &&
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
