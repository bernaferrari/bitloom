import { describe, expect, it } from "vitest";
import {
  analyzeErc,
  buildErcNets,
  countUnwaivedErc,
  type ErcComponent,
  type ErcWire,
} from "./erc";

const pin = (id: string, direction: "in" | "out" | "inout" = "in", width = 1) => ({
  id,
  direction,
  width,
});

const endpoint = (componentId: string, pinId: string, role: "source" | "target" | "inout") => ({
  componentId,
  pinId,
  role,
});

describe("structural ERC", () => {
  const components = [
    { id: "in", pins: [pin("y", "out")] },
    { id: "out", pins: [pin("a")] },
  ];

  it("reports floating inputs and unconnected outputs", () => {
    expect(analyzeErc(components, [])).toEqual([
      { code: "floating-input", severity: "error", objectId: "out", pinId: "a" },
      { code: "unconnected-output", severity: "warning", objectId: "in", pinId: "y" },
    ]);
  });

  it("joins segments through a persisted junction without false dangling or floating diagnostics", () => {
    const wires: ErcWire[] = [
      { id: "left", start: endpoint("in", "y", "source"), junctionIds: ["join"] },
      { id: "right", end: endpoint("out", "a", "target"), junctionIds: ["join"] },
    ];
    const issues = analyzeErc(components, wires);
    expect(buildErcNets(wires)).toMatchObject([
      { wireIds: ["left", "right"], junctionIds: ["join"] },
    ]);
    expect(issues).toEqual([]);
  });

  it("does not electrically join a geometric crossing without a persisted junction", () => {
    const crossingComponents = [
      { id: "a", pins: [pin("y", "out")] },
      { id: "b", pins: [pin("a")] },
      { id: "c", pins: [pin("y", "out")] },
      { id: "d", pins: [pin("a")] },
    ];
    const wires: ErcWire[] = [
      { id: "horizontal", start: endpoint("a", "y", "source"), end: endpoint("b", "a", "target") },
      { id: "vertical", start: endpoint("c", "y", "source"), end: endpoint("d", "a", "target") },
    ];
    expect(buildErcNets(wires)).toHaveLength(2);
    expect(analyzeErc(crossingComponents, wires)).toEqual([]);
  });

  it("reports contention once per canonical net with multiple unique sources", () => {
    const joinedComponents = [
      { id: "a", pins: [pin("y", "out")] },
      { id: "b", pins: [pin("y", "out")] },
      { id: "out", pins: [pin("a", "in", 8)] },
    ];
    const issues = analyzeErc(
      joinedComponents,
      [
        { id: "w1", bitWidth: 1, start: endpoint("a", "y", "source"), junctionIds: ["join"] },
        { id: "w2", start: endpoint("b", "y", "source"), junctionIds: ["join"] },
        { id: "w3", bitWidth: 1, end: endpoint("out", "a", "target"), junctionIds: ["join"] },
        { id: "legacy" },
      ],
      ["legacy"],
    );
    expect(issues.map((issue) => issue.code)).toEqual([
      "ambiguous-legacy-wire",
      "multiple-drivers",
      "unresolved-contention",
      "width-mismatch",
    ]);
    expect(issues.find((issue) => issue.code === "multiple-drivers")?.params).toEqual({
      drivers: 2,
      sinks: 1,
    });
  });

  it("accepts fanout as one source driving multiple sinks", () => {
    const fanoutComponents = [
      { id: "source", pins: [pin("y", "out")] },
      { id: "left", pins: [pin("a")] },
      { id: "right", pins: [pin("a")] },
    ];
    const wires: ErcWire[] = [
      { id: "source-wire", start: endpoint("source", "y", "source"), junctionIds: ["fanout"] },
      { id: "left-wire", end: endpoint("left", "a", "target"), junctionIds: ["fanout"] },
      { id: "right-wire", end: endpoint("right", "a", "target"), junctionIds: ["fanout"] },
    ];
    expect(analyzeErc(fanoutComponents, wires)).toEqual([]);
  });

  it("keeps a sink floating when its persisted net has no driver", () => {
    const issues = analyzeErc(
      [{ id: "sink", pins: [pin("a")] }],
      [{ id: "stub", end: endpoint("sink", "a", "target") }],
    );
    expect(issues.map((issue) => issue.code)).toEqual(["dangling-wire", "floating-input"]);
  });

  it("cuts register feedback at the state boundary", () => {
    const feedback: ErcComponent[] = [
      { id: "not", kind: "C-NOT", pins: [pin("a"), pin("y", "out")] },
      { id: "reg", kind: "C-REGISTER", pins: [pin("d"), pin("q", "out")] },
    ];
    const wires: ErcWire[] = [
      { id: "to-reg", start: endpoint("not", "y", "source"), end: endpoint("reg", "d", "target") },
      { id: "from-reg", start: endpoint("reg", "q", "source"), end: endpoint("not", "a", "target") },
    ];
    expect(analyzeErc(feedback, wires).some((issue) => issue.code === "combinational-loop")).toBe(false);
  });

  it("reports every component in a pure combinational loop and no upstream component", () => {
    const gates: ErcComponent[] = [
      { id: "upstream", kind: "C-INPUT", pins: [pin("y", "out")] },
      { id: "a", kind: "C-NOT", pins: [pin("a"), pin("y", "out")] },
      { id: "b", kind: "C-NOT", pins: [pin("a"), pin("y", "out")] },
    ];
    const wires: ErcWire[] = [
      { id: "up", start: endpoint("upstream", "y", "source"), end: endpoint("a", "a", "target") },
      { id: "ab", start: endpoint("a", "y", "source"), end: endpoint("b", "a", "target") },
      { id: "ba", start: endpoint("b", "y", "source"), end: endpoint("a", "a", "target") },
    ];
    expect(analyzeErc(gates, wires)
      .filter((issue) => issue.code === "combinational-loop")
      .map((issue) => issue.objectId)).toEqual(["a", "b"]);
  });

  it("reports clock/reset, hierarchy, capability, memory, and bus diagnostics", () => {
    const issues = analyzeErc(
      [{
        id: "reg",
        kind: "C-REGISTER",
        requiresClock: true,
        requiresReset: true,
        hierarchyPort: true,
        reachable: false,
        simulationSupport: "mixed",
        hdlSupport: "unsupported",
        memory: { addressWidth: 0, dataWidth: 8, depth: 1 },
        pins: [
          { ...pin("clk"), name: "CLK" },
          { ...pin("reset"), name: "RESET" },
          { ...pin("q", "out", 8), name: "Q" },
        ],
      }],
      [{ id: "tap", busTap: { sourceWidth: 8, offset: 7, width: 4 } }],
    );
    expect(issues.map((issue) => issue.code)).toEqual(expect.arrayContaining([
      "invalid-bus-tap",
      "invalid-memory-parameter",
      "missing-clock",
      "missing-reset",
      "unreachable-hierarchy-port",
      "unsupported-hdl",
      "unsupported-simulation",
    ]));
  });

  it("accepts an explicit canonical net model", () => {
    const nets = [{
      id: "engine/net-7",
      endpoints: [endpoint("in", "y", "source"), endpoint("out", "a", "target")],
      wireIds: ["w"],
      junctionIds: [],
    }];
    expect(analyzeErc(components, [{ id: "w" }], [], { nets })).toEqual([]);
  });

  it("keeps waived errors visible and counts only unwaived errors", () => {
    const issues = analyzeErc(
      [{ id: "out", pins: [pin("a")] }],
      [],
      [],
      { waivers: { "floating-input:out:a": { author: "alice", reason: "intentional test fixture" } } },
    );
    expect(issues[0]?.waiver).toEqual({ author: "alice", reason: "intentional test fixture" });
    expect(issues[0]?.code).toBe("floating-input");
    expect(countUnwaivedErc(issues)).toBe(0);
  });

  it("handles a 10k-node acyclic graph without recursive stack overflow", () => {
    const count = 10_000;
    const largeComponents = Array.from({ length: count }, (_, index) => ({
      id: `c-${index}`,
      kind: "BUF",
      pins: [pin("a"), pin("y", "out")],
    }));
    const wires = Array.from({ length: count - 1 }, (_, index) => ({
      id: `w-${index}`,
      start: endpoint(`c-${index}`, "y", "source"),
      end: endpoint(`c-${index + 1}`, "a", "target"),
    }));
    const issues = analyzeErc(largeComponents, wires);
    expect(issues.some((issue) => issue.code === "combinational-loop")).toBe(false);
  });
});
