import { describe, expect, it } from "vitest";
import { analyzeErc, countUnwaivedErc } from "./erc";

describe("structural ERC", () => {
  const components = [
    { id: "in", pins: [{ id: "y", direction: "out" as const, width: 1 }] },
    { id: "out", pins: [{ id: "a", direction: "in" as const, width: 1 }] },
  ];

  it("reports floating inputs and unconnected outputs", () => {
    expect(analyzeErc(components, [])).toEqual([
      { code: "floating-input", severity: "error", objectId: "out", pinId: "a" },
      { code: "unconnected-output", severity: "warning", objectId: "in", pinId: "y" },
    ]);
  });

  it("reports width mismatches, multiple drivers, and ambiguous legacy wires", () => {
    const issues = analyzeErc(
      [
        { id: "a", pins: [{ id: "y", direction: "out" as const, width: 1 }] },
        { id: "b", pins: [{ id: "y", direction: "out" as const, width: 1 }] },
        { id: "out", pins: [{ id: "a", direction: "in" as const, width: 8 }] },
      ],
      [
        { id: "w1", bitWidth: 1, start: { componentId: "a", pinId: "y", role: "source" }, end: { componentId: "out", pinId: "a", role: "target" } },
        { id: "w2", start: { componentId: "b", pinId: "y", role: "source" }, end: { componentId: "out", pinId: "a", role: "target" } },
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
  });

  it("reports clock/reset, loop, hierarchy, capability, memory, and bus diagnostics", () => {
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
          { id: "clk", name: "CLK", direction: "in" as const, width: 1 },
          { id: "reset", name: "RESET", direction: "in" as const, width: 1 },
          { id: "q", name: "Q", direction: "out" as const, width: 8 },
        ],
      }, {
        id: "loop",
        pins: [{ id: "a", name: "A", direction: "inout" as const, width: 1 }],
      }],
      [
        { id: "cycle-a", start: { componentId: "reg", pinId: "q", role: "source" }, end: { componentId: "loop", pinId: "a", role: "target" } },
        { id: "cycle-b", start: { componentId: "loop", pinId: "a", role: "source" }, end: { componentId: "reg", pinId: "q", role: "target" } },
        { id: "tap", busTap: { sourceWidth: 8, offset: 7, width: 4 } },
      ],
    );
    expect(issues.map((issue) => issue.code)).toEqual(expect.arrayContaining([
      "combinational-loop",
      "invalid-bus-tap",
      "invalid-memory-parameter",
      "missing-clock",
      "missing-reset",
      "unreachable-hierarchy-port",
      "unsupported-hdl",
      "unsupported-simulation",
    ]));
  });

  it("keeps waived errors visible and counts only unwaived errors", () => {
    const issues = analyzeErc(
      [{ id: "out", pins: [{ id: "a", direction: "in" as const, width: 1 }] }],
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
    const components = Array.from({ length: count }, (_, index) => ({
      id: `c-${index}`,
      kind: "BUF",
      pins: [
        { id: "a", direction: "in" as const, width: 1 },
        { id: "y", direction: "out" as const, width: 1 },
      ],
    }));
    const wires = Array.from({ length: count - 1 }, (_, index) => ({
      id: `w-${index}`,
      start: { componentId: `c-${index}`, pinId: "y", role: "source" as const },
      end: { componentId: `c-${index + 1}`, pinId: "a", role: "target" as const },
    }));
    expect(() => analyzeErc(components, wires)).not.toThrow();
    expect(analyzeErc(components, wires).some((issue) => issue.code === "combinational-loop")).toBe(false);
  });
});
