import { describe, expect, it } from "vitest";
import type { YComponent, YWire } from "@signal-foundry/collab";
import { PackedEngineV2 } from "@signal-foundry/simulator-js";
import { buildPackedStudioNetlist } from "./packedStudioNetlist";

const component = (id: string, typeId: string, x: number, y: number): YComponent => ({
  id: id as YComponent["id"],
  typeId,
  x,
  y,
  rotation: 0,
  label: "",
});
const wire = (id: string, points: number[], bitWidth: number): YWire => ({
  id: id as YWire["id"],
  points,
  bitWidth,
});

describe("packed Studio netlist", () => {
  it("compiles a wired 8-bit inverter and preserves component provenance", () => {
    const result = buildPackedStudioNetlist(
      [
        component("input", "C-BUS8-INPUT", 0, 0),
        component("not", "C-BUS8-NOT", 100, 0),
        component("output", "C-BUS8-OUTPUT", 220, 0),
      ],
      [wire("left", [72, 16, 100, 16], 8), wire("right", [172, 16, 220, 16], 8)],
    );
    expect(result?.ok).toBe(true);
    if (!result?.ok) return;
    const engine = new PackedEngineV2(result.build.flat);
    engine.setInput(result.build.inputGateByComponent.input!, {
      width: 8,
      bits: [..."10100101"] as never,
    });
    const step = engine.settle();
    expect(step.values[result.build.nodeByComponentPin["output.a"]!]?.bits.join("")).toBe(
      "01011010",
    );
    expect(result.build.componentByGate["main/g_1"]).toBe("not");
    expect(result.build.flat.sourceMap.gates["main/g_1"]).toMatchObject({ localId: "g_1" });
    expect(result.build.ports).toEqual([
      {
        id: "input",
        node: result.build.nodeByComponentPin["input.y"],
        direction: "input",
        width: 8,
      },
      {
        id: "output",
        node: result.build.nodeByComponentPin["output.a"],
        direction: "output",
        width: 8,
      },
    ]);
  });

  it("requires explicit adapters and exact wire widths", () => {
    const mismatch = buildPackedStudioNetlist(
      [component("source", "C-BUS8-INPUT", 0, 0), component("sink", "C-BUS4-OUTPUT", 100, 0)],
      [wire("bad", [72, 16, 100, 16], 8)],
    );
    expect(mismatch).toMatchObject({ ok: false, code: "net-width-mismatch" });

    const mixed = buildPackedStudioNetlist(
      [component("source", "C-BUS8-INPUT", 0, 0), component("scalar", "C-NOT", 100, 0)],
      [],
    );
    expect(mixed).toMatchObject({ ok: false, code: "mixed-simulation-models", detail: "C-NOT" });
  });

  it("joins only wire nets named by an explicit junction", () => {
    const result = buildPackedStudioNetlist(
      [component("left", "C-BUS8-INPUT", 0, 0), component("right", "C-BUS8-INPUT", 0, 100)],
      [wire("a", [72, 16, 140, 16], 8), wire("b", [72, 116, 140, 116], 8)],
      {},
      [{ wireIds: ["a" as YWire["id"], "b" as YWire["id"]] }],
    );
    expect(result?.ok).toBe(true);
    if (!result?.ok) return;
    expect(result.build.wireNodeById.a).toBe(result.build.wireNodeById.b);
  });

  it("connects partially referenced bus branches through their persisted junction", () => {
    const components = [
      component("source", "C-BUS8-INPUT", 0, 0),
      component("sink", "C-BUS8-OUTPUT", 100, 0),
      component("branch", "C-BUS8-OUTPUT", 100, 100),
    ];
    const result = buildPackedStudioNetlist(
      components,
      [
        {
          ...wire("source-wire", [72, 16, 80, 16], 8),
          start: { componentId: components[0]!.id, pinId: "y", role: "source" },
        },
        {
          ...wire("sink-wire", [80, 16, 100, 16], 8),
          end: { componentId: components[1]!.id, pinId: "a", role: "target" },
        },
        {
          ...wire("branch-wire", [80, 16, 100, 116], 8),
          end: { componentId: components[2]!.id, pinId: "a", role: "target" },
        },
      ],
      {},
      [{ wireIds: ["source-wire", "sink-wire", "branch-wire"] as YWire["id"][] }],
    );
    if (!result?.ok) throw new Error("packed branch failed");
    const engine = new PackedEngineV2(result.build.flat);
    engine.setInput(result.build.inputGateByComponent.source!, {
      width: 8,
      bits: ["1", "0", "1", "0", "1", "0", "1", "0"],
    });
    const values = engine.settle().values;
    expect(values[result.build.nodeByComponentPin["sink.a"]!]?.bits.join("")).toBe("10101010");
    expect(values[result.build.nodeByComponentPin["branch.a"]!]?.bits.join("")).toBe("10101010");
  });

  it("validates referenced pins and exact widths before executing a packed import", () => {
    const components = [
      component("source", "C-BUS8-INPUT", 0, 0),
      component("sink", "C-BUS4-OUTPUT", 100, 0),
    ];
    const metadata = {
      start: { componentId: components[0]!.id, pinId: "y", role: "source" as const },
      end: { componentId: components[1]!.id, pinId: "a", role: "target" as const },
    };
    expect(
      buildPackedStudioNetlist(components, [
        { ...wire("wrong-width", [500, 500, 600, 600], 8), ...metadata },
      ]),
    ).toMatchObject({ ok: false, code: "net-width-mismatch" });
    expect(
      buildPackedStudioNetlist(components, [
        {
          ...wire("wrong-pin", [500, 500, 600, 600], 8),
          ...metadata,
          end: { ...metadata.end, pinId: "missing" },
        },
      ]),
    ).toMatchObject({ ok: false, code: "invalid-wire-endpoint" });
  });

  it("round-trips 8-bit values through explicit 4-bit split and concat", () => {
    const components = [
      component("input", "C-BUS8-INPUT", 0, 6),
      component("split", "C-BUS8-SPLIT4", 100, 0),
      component("concat", "C-BUS8-CONCAT4", 220, 0),
      component("output", "C-BUS8-OUTPUT", 340, 6),
    ];
    const wires = [
      wire("in", [72, 22, 100, 22], 8),
      wire("hi", [180, 12, 220, 12], 4),
      wire("lo", [180, 32, 220, 32], 4),
      wire("out", [300, 22, 340, 22], 8),
    ];
    const result = buildPackedStudioNetlist(components, wires);
    expect(result?.ok).toBe(true);
    if (!result?.ok) return;
    const engine = new PackedEngineV2(result.build.flat);
    engine.setInput(result.build.inputGateByComponent.input!, {
      width: 8,
      bits: [..."11001010"] as never,
    });
    expect(
      engine.settle().values[result.build.nodeByComponentPin["output.a"]!]?.bits.join(""),
    ).toBe("11001010");
  });

  it("samples an 8-bit register on a packed control edge", () => {
    const result = buildPackedStudioNetlist(
      [
        component("data", "C-BUS8-INPUT", 0, 0),
        component("clock", "C-BUS1-INPUT", 0, 60),
        component("reset", "C-BUS1-INPUT", 0, 120),
        component("register", "C-BUS8-REGISTER", 150, 4),
        component("output", "C-BUS8-OUTPUT", 300, 14),
      ],
      [
        wire("data-wire", [72, 16, 150, 16], 8),
        wire("clock-wire", [72, 76, 110, 76, 110, 34, 150, 34], 1),
        wire("reset-wire", [72, 136, 120, 136, 120, 52, 150, 52], 1),
        wire("output-wire", [238, 34, 270, 34, 270, 30, 300, 30], 8),
      ],
    );
    expect(result?.ok).toBe(true);
    if (!result?.ok) return;
    const engine = new PackedEngineV2(result.build.flat);
    const data = result.build.inputGateByComponent.data!;
    const clock = result.build.inputGateByComponent.clock!;
    const reset = result.build.inputGateByComponent.reset!;
    engine.setInput(data, { width: 8, bits: [..."10100101"] as never });
    engine.setInput(clock, { width: 1, bits: ["0"] });
    engine.setInput(reset, { width: 1, bits: ["0"] });
    expect(
      engine.settle().values[result.build.nodeByComponentPin["output.a"]!]?.bits.join(""),
    ).toBe("00000000");
    engine.setInput(clock, { width: 1, bits: ["1"] });
    expect(
      engine.settle().values[result.build.nodeByComponentPin["output.a"]!]?.bits.join(""),
    ).toBe("10100101");
  });

  it("emits every advanced Studio part as a strict V2 gate", () => {
    const result = buildPackedStudioNetlist(
      [
        component("mux", "C-BUS8-MUX", 0, 0),
        component("add", "C-BUS8-ADD", 200, 0),
        component("sub", "C-BUS8-SUB", 400, 0),
        component("equal", "C-BUS8-EQ", 600, 0),
        component("less", "C-BUS8-LT", 800, 0),
        component("register", "C-BUS8-REGISTER", 1_000, 0),
        component("counter", "C-BUS8-COUNTER", 1_200, 0),
        component("ram", "C-BUS8-RAM16", 1_400, 0),
      ],
      [],
    );
    expect(result?.ok).toBe(true);
    if (!result?.ok) return;
    expect(
      result.build.flat.gates.map((gate) =>
        gate.kind === "binary" ? `${gate.kind}:${gate.op}` : gate.kind,
      ),
    ).toEqual([
      "mux",
      "binary:add",
      "binary:sub",
      "binary:equal",
      "binary:unsigned-less-than",
      "register",
      "counter",
      "ram",
    ]);
  });
});
