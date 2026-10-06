import { describe, expect, it } from "vitest";
import { JsEngine, type NodeExplanation } from "@signal-foundry/simulator-js";
import {
  applyFailVectorDrives,
  componentIdByLabel,
  ercLocateSelection,
  failingOutputsForWhy,
  failingWhyStatus,
  firstResolvedFailOutput,
  inspectAssignStatus,
  inspectFallbackLogic,
  inspectFallbackStatus,
  inspectFallbackSummary,
  inspectFallbackView,
  applyStudioInspectNode,
  locateErcTarget,
  resolveLabeledEmitterNode,
  resolveWhyNode,
  selectFailOutputIds,
  WHY_INPUT_TYPES,
  WHY_OUTPUT_TYPES,
} from "./studioInspectExplain";

describe("studio inspect / why / erc locate", () => {
  it("resolves the first labeled fail output and fallback logic", () => {
    expect(failingOutputsForWhy("Y", ["A"], ["B"])).toEqual(["Y"]);
    expect(failingOutputsForWhy(undefined, ["A"], ["B"])).toEqual(["A"]);
    expect(
      firstResolvedFailOutput(["miss", "hit"], (label) => (label === "hit" ? "n1" : null)),
    ).toEqual({
      label: "hit",
      node: "n1",
    });
    expect(inspectFallbackLogic("1")).toBe("1");
    expect(inspectFallbackLogic("?")).toBe("X");
  });

  it("locates ERC targets on components then wires", () => {
    expect(locateErcTarget("c1", [{ id: "c1" }], [])).toEqual({ kind: "component", id: "c1" });
    expect(locateErcTarget("w1", [], [{ id: "w1" }])).toEqual({ kind: "wire", id: "w1" });
    expect(locateErcTarget("missing", [], [])).toBeNull();
    expect(ercLocateSelection({ kind: "component", id: "c1" })).toEqual({
      selectedIds: ["c1"],
      selectedWireIds: [],
    });
    expect(ercLocateSelection({ kind: "wire", id: "w1" })).toEqual({
      selectedIds: [],
      selectedWireIds: ["w1"],
    });
    expect(inspectAssignStatus("Y", "1", "{pretty}={value}")).toBe("Y=1");
  });

  it("uses the stranger-safe fallback when explain is missing", () => {
    const events: string[] = [];
    const explanations: NodeExplanation[] = [];
    applyStudioInspectNode({
      node: "n1",
      hasEngine: true,
      runSim: () => events.push("sim"),
      enableExplanation: () => false,
      applyDiagnostic: () => events.push("diag"),
      explanation: null,
      pretty: "Y",
      probeRows: [{ node: "n1", name: "Y", val: "1" }],
      humanizeSummary: (summary) => summary,
      assignTemplate: "{pretty}={value}",
      noProbe: "none {pretty}",
      fallback: "sum {pretty}={val}",
      explainEq: "eq {pretty}={val}",
      noExplanation: "none",
      setExplanation: (explanation) => {
        explanations.push(explanation);
        events.push(explanation.summary);
      },
      setStatus: (status) => events.push(status),
      openDebug: () => events.push("debug"),
      track: (node) => events.push(node),
    });
    expect(events).toEqual(["sum Y=1", "eq Y=1", "debug", "n1"]);
    expect(explanations).toEqual([{ summary: "sum Y=1", value: "1", node: "n1", drivers: [] }]);
  });

  it("preserves measured driver inputs and fanout while humanizing an actual explanation", () => {
    const engine = new JsEngine({
      nodes: ["a", "b", "sum", "lamp"],
      gates: [
        { id: "input-a", kind: "INPUT", inputs: [], output: "a", drive: "1" },
        { id: "input-b", kind: "INPUT", inputs: [], output: "b", drive: "0" },
        { id: "xor", kind: "XOR", inputs: ["a", "b"], output: "sum" },
        { id: "output", kind: "OUTPUT", inputs: ["sum"], output: "lamp" },
      ],
    });
    engine.settle();
    const measured = engine.explain("sum");
    const explanations: NodeExplanation[] = [];
    applyStudioInspectNode({
      node: "sum",
      hasEngine: true,
      runSim: () => {},
      enableExplanation: () => true,
      applyDiagnostic: () => {},
      explanation: measured,
      pretty: "SUM",
      // A stale probe must never replace the simulator's measured value.
      probeRows: [{ node: "sum", name: "SUM", val: "0" }],
      humanizeSummary: (summary) => `Readable: ${summary}`,
      assignTemplate: "{pretty}={value}",
      noProbe: "none {pretty}",
      fallback: "sum {pretty}={val}",
      explainEq: "eq {pretty}={val}",
      noExplanation: "none",
      setExplanation: (explanation) => explanations.push(explanation),
      setStatus: () => {},
      openDebug: () => {},
      track: () => {},
    });
    expect(explanations).toEqual([{ ...measured, summary: `Readable: ${measured.summary}` }]);
    expect(explanations[0]?.value).toBe("1");
    expect(explanations[0]?.drivers).toEqual([
      expect.objectContaining({
        gateId: "xor",
        contribution: "1",
        inputs: [
          { node: "a", value: "1" },
          { node: "b", value: "0" },
        ],
      }),
    ]);
    expect(explanations[0]?.fanoutGateIds).toEqual(["output"]);
  });

  it("formats why/inspect fallback copy", () => {
    expect(
      failingWhyStatus({ row: 2, hitLabel: "Y", failingVectorRow: "row {n}", whyCausal: "why" }),
    ).toBe("row 3 · Y");
    expect(
      failingWhyStatus({
        row: undefined,
        hitLabel: null,
        failingVectorRow: "row {n}",
        whyCausal: "why",
      }),
    ).toBe("why");
    expect(
      inspectFallbackSummary({
        val: "?",
        pretty: "n1",
        noProbe: "none {pretty}",
        fallback: "sum {pretty}={val}",
      }),
    ).toBe("none n1");
    expect(
      inspectFallbackSummary({
        val: "1",
        pretty: "n1",
        noProbe: "none {pretty}",
        fallback: "sum {pretty}={val}",
      }),
    ).toBe("sum n1=1");
    expect(inspectFallbackStatus(true, "n1", "1", "eq {pretty}={val}", "none")).toBe("eq n1=1");
    expect(inspectFallbackStatus(false, "n1", "?", "eq {pretty}={val}", "none")).toBe("none");
    expect(
      inspectFallbackView({
        val: "1",
        pretty: "n1",
        noProbe: "none {pretty}",
        fallback: "sum {pretty}={val}",
        explainEq: "eq {pretty}={val}",
        noExplanation: "none",
        hasProbe: true,
      }),
    ).toEqual({ summary: "sum n1=1", value: "1", status: "eq n1=1" });
    expect(WHY_OUTPUT_TYPES.has("C-OUTPUT")).toBe(true);
  });

  it("maps mission labels to parts and resolves why/fail nets", () => {
    const parts = [
      { id: "in1", typeId: "C-INPUT", label: "A" },
      { id: "out1", typeId: "C-LED", label: "Y" },
      { id: "and1", typeId: "C-AND" },
    ];
    expect(componentIdByLabel(parts, "a", WHY_INPUT_TYPES)).toBe("in1");
    expect(componentIdByLabel(parts, "Y", WHY_OUTPUT_TYPES)).toBe("out1");
    expect(componentIdByLabel(parts, "missing", WHY_OUTPUT_TYPES)).toBeNull();
    expect(resolveWhyNode("and1", { "and1.y": "nY", "and1.a": "nA" }, [])).toBe("nY");
    expect(resolveWhyNode(null, {}, [{ node: "n0" }])).toBe("n0");
    expect(resolveLabeledEmitterNode("Y", { "out1.a": "nY" }, "out1", [])).toBe("nY");
    expect(resolveLabeledEmitterNode("SUM", {}, null, [{ name: "sum", node: "nS" }])).toBe("nS");
    expect(applyFailVectorDrives({ A: "1", Y: "0", Z: "x" }, parts, {}, WHY_INPUT_TYPES)).toEqual({
      applied: true,
      next: { in1: "1" },
    });
    expect(selectFailOutputIds(["Y", "miss"], parts, WHY_OUTPUT_TYPES)).toEqual(["out1"]);
  });
});
