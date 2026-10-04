import { beforeAll, describe, expect, it } from "vitest";
import {
  addWire,
  createCircuitDoc,
  listComponents,
  listWires,
  placeComponent,
  restoreSnapshot,
  setComponentFields,
  snapshotCircuit,
  type YComponent,
} from "@signal-foundry/collab";
import { createPackedLogicValue, type PackedLogicValue } from "@signal-foundry/core";
import { PackedEngineV2 } from "@signal-foundry/simulator-js";
import { createPackedWasmEngine, tryLoadWasm } from "@signal-foundry/simulator-wasm";
import { packedDesignToSystemVerilog, packedDesignToVhdl } from "@signal-foundry/hdl";
import { componentWorldPins } from "../document/componentGeometry";
import { parsePortableCircuitFile } from "../portableCircuitModules";
import { circuitFileDocument } from "../studioCircuitExport";
import { buildPackedStudioNetlist } from "./packedStudioNetlist";

const value = (bits: string) => createPackedLogicValue([...bits] as PackedLogicValue["bits"]);
const vectors = [
  ["MUL", "00010011", "00001101", "11110111"],
  ["DIV", "11111111", "00000111", "00100100"],
  ["NEG", "00000001", "00000000", "11111111"],
  ["SHL", "10000001", "00000001", "00000010"],
  ["SHR", "10000001", "00000001", "01000000"],
  ["SAR", "10000001", "00000001", "11000000"],
  ["POPCOUNT", "10110101", "00000000", "00000101"],
] as const;

function fixture(op: string, a: string, b: string) {
  const source = createCircuitDoc(`arithmetic-${op}`);
  const unary = op === "NEG" || op === "POPCOUNT";
  const ids = {
    a: placeComponent(source, "C-BUS8-INPUT", { x: 0, y: 0 }),
    operation: placeComponent(source, `C-BUS8-${op}`, { x: 160, y: 0 }),
    output: placeComponent(source, "C-BUS8-OUTPUT", { x: 320, y: 0 }),
    ...(unary ? {} : { b: placeComponent(source, "C-BUS8-INPUT", { x: 0, y: 80 }) }),
  };
  setComponentFields(source, ids.a, { label: "A", inputValue: a });
  if (ids.b) setComponentFields(source, ids.b, { label: "B", inputValue: b });
  setComponentFields(source, ids.output, { label: "Result" });
  const byId = (id: string) => listComponents(source).find((part) => part.id === id)!;
  const connect = (from: string, fromPin: string, to: string, toPin: string) => {
    const start = componentWorldPins(byId(from), {}).find((pin) => pin.id === fromPin)!;
    const end = componentWorldPins(byId(to), {}).find((pin) => pin.id === toPin)!;
    addWire(source, [start, { x: 120, y: start.y }, { x: 120, y: end.y }, end], {
      bitWidth: 8,
      start: { componentId: byId(from).id, pinId: fromPin, role: "source" },
      end: { componentId: byId(to).id, pinId: toPin, role: "target" },
    });
  };
  connect(ids.a, "y", ids.operation, "a");
  if (ids.b) connect(ids.b, "y", ids.operation, "b");
  // Keep output routing away from the input lanes.
  const outputStart = componentWorldPins(byId(ids.operation), {}).find((pin) => pin.id === "y")!;
  const outputEnd = componentWorldPins(byId(ids.output), {})[0]!;
  addWire(
    source,
    [outputStart, { x: 280, y: outputStart.y }, { x: 280, y: outputEnd.y }, outputEnd],
    {
      bitWidth: 8,
      start: { componentId: byId(ids.operation).id, pinId: "y", role: "source" },
      end: { componentId: byId(ids.output).id, pinId: "a", role: "target" },
    },
  );
  return { source, ids };
}

function run(
  components: readonly YComponent[],
  wires: ReturnType<typeof listWires>,
  output: string,
  updates: readonly Readonly<Record<string, string>>[] = [],
) {
  const result = buildPackedStudioNetlist(components, wires);
  if (!result?.ok) throw new Error(`arithmetic build failed: ${result?.detail}`);
  const javascript = new PackedEngineV2(result.build.flat);
  const wasm = createPackedWasmEngine(result.build.netlist);
  if (!wasm) throw new Error("production WASM unavailable");
  for (const component of components.filter((part) => part.typeId === "C-BUS8-INPUT")) {
    const gate = result.build.inputGateByComponent[component.id]!;
    const input = value(component.inputValue ?? "00000000");
    javascript.setInput(gate, input);
    wasm.setInput(gate, input);
  }
  const trace: string[] = [];
  try {
    for (const update of [{}, ...updates]) {
      for (const [componentId, bits] of Object.entries(update)) {
        const gate = result.build.inputGateByComponent[componentId]!;
        javascript.setInput(gate, value(bits));
        wasm.setInput(gate, value(bits));
      }
      const js = javascript.settle();
      const production = wasm.settle();
      expect(production.oscillation).toBe(false);
      expect(production.values).toEqual(js.values);
      trace.push(production.values[result.build.nodeByComponentPin[`${output}.a`]!]!.bits.join(""));
    }
  } finally {
    wasm.dispose();
  }
  const operation = components.find(
    (part) => part.typeId !== "C-BUS8-INPUT" && part.typeId !== "C-BUS8-OUTPUT",
  )!;
  expect(
    result.build.flat.gates.filter((gate) => result.build.componentByGate[gate.id] === operation.id)
      .length,
  ).toBeGreaterThan(0);
  expect(Object.keys(result.build.componentByGate)).toHaveLength(result.build.flat.gates.length);
  return {
    bits: trace.at(-1)!,
    trace,
    build: result.build,
  };
}

describe("placed arithmetic circuits", () => {
  beforeAll(async () => expect((await tryLoadWasm()).available).toBe(true));

  it("uses persisted bus endpoints when imported routes overlap", () => {
    const binding = createCircuitDoc("imported-multiply-route");
    const components = [
      { id: "a", typeId: "C-BUS8-INPUT", x: 200, y: 180, label: "A", inputValue: "00000110" },
      { id: "b", typeId: "C-BUS8-INPUT", x: 200, y: 280, label: "B", inputValue: "00000111" },
      { id: "mul", typeId: "C-BUS8-MUL", x: 380, y: 180, label: "Product" },
      { id: "y", typeId: "C-BUS8-OUTPUT", x: 600, y: 180, label: "Y" },
    ];
    const wires = [
      ["wa", "a", "mul", "a"],
      ["wb", "b", "mul", "b"],
      ["wy", "mul", "y", "a"],
    ].map(([id, source, target, pin]) => ({
      id,
      bitWidth: 8,
      points: [228, 194, 380, 192],
      start: { componentId: source, pinId: "y", role: "source" },
      end: { componentId: target, pinId: pin, role: "target" },
    }));
    const snapshot = parsePortableCircuitFile(JSON.stringify({ components, wires }));
    try {
      restoreSnapshot(binding, snapshot);
      expect(listComponents(binding).find((part) => part.id === "a")?.inputValue).toBe("00000110");
      expect(listComponents(binding).find((part) => part.id === "b")?.inputValue).toBe("00000111");
      expect(run(listComponents(binding), listWires(binding), "y").bits).toBe("00101010");
    } finally {
      binding.doc.destroy();
    }
  });

  it.each(vectors)(
    "places, saves, reloads and simulates %s in both production engines",
    (op, a, b, expected) => {
      const { source, ids } = fixture(op, a, b);
      const destination = createCircuitDoc(`reopened-${op}`);
      try {
        expect(run(listComponents(source), listWires(source), ids.output).bits).toBe(expected);
        const snapshot = snapshotCircuit(source);
        const raw = JSON.stringify(
          circuitFileDocument("Arithmetic", op, snapshot.components, snapshot.wires, snapshot),
        );
        restoreSnapshot(destination, parsePortableCircuitFile(raw));
        const reopened = run(listComponents(destination), listWires(destination), ids.output);
        expect(reopened.bits).toBe(expected);
        expect(listComponents(destination)).toEqual(listComponents(source));
        const design = {
          name: `arithmetic_${op}`,
          netlist: reopened.build.flat,
          ports: reopened.build.ports,
        };
        expect(packedDesignToSystemVerilog(design)).toContain("endmodule");
        expect(packedDesignToVhdl(design)).toContain("end architecture");
      } finally {
        source.doc.destroy();
        destination.doc.destroy();
      }
    },
  );

  it("keeps division by zero and four-state transitions identical in the production artifact", () => {
    const { source, ids } = fixture("DIV", "11111111", "00000000");
    try {
      expect(
        run(listComponents(source), listWires(source), ids.output, [
          { [ids.b!]: "0000000Z" },
          { [ids.b!]: "00000010" },
          { [ids.a]: "10000000", [ids.b!]: "00000001" },
          { [ids.b!]: "00000000" },
        ]).trace,
      ).toEqual(["XXXXXXXX", "XXXXXXXX", "01111111", "10000000", "XXXXXXXX"]);
    } finally {
      source.doc.destroy();
    }
  });

  it.each([
    ["MUL", "00000000", "XZXZXZXZ", "00000000"],
    ["NEG", "0000000Z", "00000000", "XXXXXXXX"],
    ["SHL", "11111111", "0000000Z", "XXXXXXXX"],
    ["SHR", "Z0000001", "00000001", "0X000000"],
    ["SAR", "Z0000001", "00000001", "XX000000"],
    ["POPCOUNT", "0000000X", "00000000", "0000000X"],
  ])(
    "keeps %s unknown and floating inputs consistent across production engines",
    (op, a, b, expected) => {
      const { source, ids } = fixture(op, a, b);
      try {
        expect(run(listComponents(source), listWires(source), ids.output).bits).toBe(expected);
      } finally {
        source.doc.destroy();
      }
    },
  );
});
