import { describe, expect, it } from "vitest";
import {
  ERC_CODES,
  ErcCanonicalNetsRequiredError,
  analyzeErc,
  buildErcNets,
  countUnwaivedErc,
  type ErcComponent,
  type ErcIssue,
  type ErcNet,
  type ErcOptions,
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

const facts = {
  simulationSupport: "supported",
  hdlSupport: "supported",
} as const;

const withFacts = (component: ErcComponent): ErcComponent => ({ ...facts, ...component });

const erc = (
  components: readonly ErcComponent[],
  wires: readonly ErcWire[],
  legacyAmbiguousWireIds: readonly string[] = [],
  options: Omit<ErcOptions, "nets"> & { readonly nets?: readonly ErcNet[] } = {},
): ErcIssue[] =>
  analyzeErc(components, wires, legacyAmbiguousWireIds, {
    ...options,
    nets: options.nets ?? buildErcNets(wires, options.junctions ?? []),
  });

describe("structural ERC", () => {
  const components = [
    { id: "in", pins: [pin("y", "out")] },
    { id: "out", pins: [pin("a")] },
  ];

  it("reports floating inputs and unconnected outputs", () => {
    expect(erc(components, [])).toEqual([
      { code: "floating-input", severity: "error", objectId: "out", pinId: "a" },
      { code: "unconnected-output", severity: "warning", objectId: "in", pinId: "y" },
    ]);
  });

  it("joins segments through a persisted junction without false dangling or floating diagnostics", () => {
    const wires: ErcWire[] = [
      { id: "left", start: endpoint("in", "y", "source"), junctionIds: ["join"] },
      { id: "right", end: endpoint("out", "a", "target"), junctionIds: ["join"] },
    ];
    const issues = erc(components, wires);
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
    expect(erc(crossingComponents, wires)).toEqual([]);
  });

  it("reports contention once per canonical net with multiple unique sources", () => {
    const joinedComponents = [
      { id: "a", pins: [pin("y", "out")] },
      { id: "b", pins: [pin("y", "out")] },
      { id: "out", pins: [pin("a", "in", 8)] },
    ];
    const issues = erc(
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
    expect(erc(fanoutComponents, wires)).toEqual([]);
  });

  it("keeps a sink floating when its persisted net has no driver", () => {
    const issues = erc(
      [{ id: "sink", pins: [pin("a")] }],
      [{ id: "stub", end: endpoint("sink", "a", "target") }],
    );
    expect(issues.map((issue) => issue.code)).toEqual(["dangling-wire", "floating-input"]);
  });

  it("cuts register feedback at the state boundary", () => {
    const feedback: ErcComponent[] = [
      withFacts({ id: "not", kind: "C-NOT", pins: [pin("a"), pin("y", "out")] }),
      withFacts({ id: "reg", kind: "C-REGISTER", pins: [pin("d"), pin("q", "out")] }),
    ];
    const wires: ErcWire[] = [
      { id: "to-reg", start: endpoint("not", "y", "source"), end: endpoint("reg", "d", "target") },
      {
        id: "from-reg",
        start: endpoint("reg", "q", "source"),
        end: endpoint("not", "a", "target"),
      },
    ];
    expect(erc(feedback, wires).some((issue) => issue.code === "combinational-loop")).toBe(false);
  });

  it("reports every component in a pure combinational loop and no upstream component", () => {
    const gates: ErcComponent[] = [
      withFacts({ id: "upstream", kind: "C-INPUT", pins: [pin("y", "out")] }),
      withFacts({ id: "a", kind: "C-NOT", pins: [pin("a"), pin("y", "out")] }),
      withFacts({ id: "b", kind: "C-NOT", pins: [pin("a"), pin("y", "out")] }),
    ];
    const wires: ErcWire[] = [
      { id: "up", start: endpoint("upstream", "y", "source"), end: endpoint("a", "a", "target") },
      { id: "ab", start: endpoint("a", "y", "source"), end: endpoint("b", "a", "target") },
      { id: "ba", start: endpoint("b", "y", "source"), end: endpoint("a", "a", "target") },
    ];
    expect(
      erc(gates, wires)
        .filter((issue) => issue.code === "combinational-loop")
        .map((issue) => issue.objectId),
    ).toEqual(["a", "b"]);
  });

  it("reports clock/reset, hierarchy, capability, memory, and bus diagnostics", () => {
    const issues = erc(
      [
        {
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
        },
      ],
      [{ id: "tap", busTap: { sourceWidth: 8, offset: 7, width: 4 } }],
    );
    expect(issues.map((issue) => issue.code)).toEqual(
      expect.arrayContaining([
        "invalid-bus-tap",
        "invalid-memory-parameter",
        "missing-clock",
        "missing-reset",
        "unreachable-hierarchy-port",
        "unsupported-hdl",
        "unsupported-simulation",
      ]),
    );
  });

  it("accepts an explicit canonical net model", () => {
    const nets = [
      {
        id: "engine/net-7",
        endpoints: [endpoint("in", "y", "source"), endpoint("out", "a", "target")],
        wireIds: ["w"],
        junctionIds: [],
      },
    ];
    expect(erc(components, [{ id: "w" }], [], { nets })).toEqual([]);
  });

  it("keeps waived errors visible and counts only unwaived errors", () => {
    const issues = erc([{ id: "out", pins: [pin("a")] }], [], [], {
      waivers: { "floating-input:out:a": { author: "alice", reason: "intentional test fixture" } },
    });
    expect(issues[0]?.waiver).toEqual({ author: "alice", reason: "intentional test fixture" });
    expect(issues[0]?.code).toBe("floating-input");
    expect(countUnwaivedErc(issues)).toBe(0);
  });

  it("handles a 10k-node acyclic graph without recursive stack overflow", () => {
    const count = 10_000;
    const largeComponents = Array.from({ length: count }, (_, index) => ({
      id: `c-${index}`,
      kind: "BUF",
      ...facts,
      pins: [pin("a"), pin("y", "out")],
    }));
    const wires = Array.from({ length: count - 1 }, (_, index) => ({
      id: `w-${index}`,
      start: endpoint(`c-${index}`, "y", "source"),
      end: endpoint(`c-${index + 1}`, "a", "target"),
    }));
    const issues = erc(largeComponents, wires);
    expect(issues.some((issue) => issue.code === "combinational-loop")).toBe(false);
  });

  it("refuses driver and loop analysis when canonical persisted nets are omitted", () => {
    expect(() => analyzeErc(components, [])).toThrow(ErcCanonicalNetsRequiredError);
  });

  it("counts drivers from canonical persisted nets even when wires imply extra sources", () => {
    const contended: ErcComponent[] = [
      withFacts({ id: "a", kind: "C-INPUT", pins: [pin("y", "out")] }),
      withFacts({ id: "b", kind: "C-INPUT", pins: [pin("y", "out")] }),
      withFacts({ id: "out", kind: "C-OUTPUT", pins: [pin("a")] }),
    ];
    const wires: ErcWire[] = [
      { id: "w1", start: endpoint("a", "y", "source"), end: endpoint("out", "a", "target") },
      { id: "w2", start: endpoint("b", "y", "source"), end: endpoint("out", "a", "target") },
    ];
    const nets: ErcNet[] = [
      {
        id: "persisted",
        endpoints: [endpoint("a", "y", "source"), endpoint("out", "a", "target")],
        wireIds: ["w1"],
        junctionIds: [],
      },
    ];
    const issues = erc(contended, wires, [], { nets });
    expect(issues.some((issue) => issue.code === "multiple-drivers")).toBe(false);
    expect(issues.some((issue) => issue.code === "unresolved-contention")).toBe(false);
  });

  it("detects combinational loops from canonical nets, not from extra wire endpoints", () => {
    const gates: ErcComponent[] = [
      withFacts({ id: "a", kind: "C-NOT", pins: [pin("a"), pin("y", "out")] }),
      withFacts({ id: "b", kind: "C-NOT", pins: [pin("a"), pin("y", "out")] }),
    ];
    const wires: ErcWire[] = [
      { id: "ab", start: endpoint("a", "y", "source"), end: endpoint("b", "a", "target") },
    ];
    const loopingNets: ErcNet[] = [
      {
        id: "ab",
        endpoints: [endpoint("a", "y", "source"), endpoint("b", "a", "target")],
        wireIds: ["ab"],
        junctionIds: [],
      },
      {
        id: "ba",
        endpoints: [endpoint("b", "y", "source"), endpoint("a", "a", "target")],
        wireIds: [],
        junctionIds: [],
      },
    ];
    expect(erc(gates, wires).some((issue) => issue.code === "combinational-loop")).toBe(false);
    expect(
      erc(gates, wires, [], { nets: loopingNets })
        .filter((issue) => issue.code === "combinational-loop")
        .map((issue) => issue.objectId),
    ).toEqual(["a", "b"]);
  });

  it("fails closed when advertised capability or hierarchy facts are omitted", () => {
    const issues = erc(
      [{ id: "child", kind: "C-SUBCIRCUIT", hierarchyPort: true, pins: [pin("y", "out")] }],
      [],
    );
    const missing = issues.find((issue) => issue.code === "missing-component-facts");
    expect(missing).toMatchObject({
      code: "missing-component-facts",
      severity: "error",
      objectId: "child",
    });
    expect(String(missing?.params?.["missing"])).toContain("simulationSupport");
    expect(String(missing?.params?.["missing"])).toContain("hdlSupport");
    expect(String(missing?.params?.["missing"])).toContain("reachable");
  });

  it("emits every advertised diagnostic code from the fixture corpus", () => {
    const corpus: ErcIssue[] = [
      ...erc(
        [
          { id: "out", pins: [pin("a")] },
          { id: "in", pins: [pin("y", "out")] },
        ],
        [],
      ),
      ...erc(
        [
          withFacts({ id: "a", kind: "C-INPUT", pins: [pin("y", "out")] }),
          withFacts({ id: "b", kind: "C-INPUT", pins: [pin("y", "out")] }),
          withFacts({ id: "sink", kind: "C-OUTPUT", pins: [pin("a", "in", 8)] }),
        ],
        [
          { id: "w1", bitWidth: 1, start: endpoint("a", "y", "source"), junctionIds: ["join"] },
          { id: "w2", start: endpoint("b", "y", "source"), junctionIds: ["join"] },
          { id: "w3", bitWidth: 1, end: endpoint("sink", "a", "target"), junctionIds: ["join"] },
          { id: "legacy" },
          { id: "tap", busTap: { sourceWidth: 8, offset: 7, width: 4 } },
        ],
        ["legacy"],
      ),
      ...erc(
        [{ id: "sink", pins: [pin("a")] }],
        [{ id: "stub", end: endpoint("sink", "a", "target") }],
      ),
      ...erc(
        [
          withFacts({ id: "a", kind: "C-NOT", pins: [pin("a"), pin("y", "out")] }),
          withFacts({ id: "b", kind: "C-NOT", pins: [pin("a"), pin("y", "out")] }),
        ],
        [
          { id: "ab", start: endpoint("a", "y", "source"), end: endpoint("b", "a", "target") },
          { id: "ba", start: endpoint("b", "y", "source"), end: endpoint("a", "a", "target") },
        ],
      ),
      ...erc(
        [
          {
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
          },
        ],
        [],
      ),
      ...erc(
        [{ id: "child", kind: "C-SUBCIRCUIT", hierarchyPort: true, pins: [pin("y", "out")] }],
        [],
      ),
    ];
    const seen = new Set(corpus.map((issue) => issue.code));
    expect([...ERC_CODES].filter((code) => !seen.has(code))).toEqual([]);
  });
});
