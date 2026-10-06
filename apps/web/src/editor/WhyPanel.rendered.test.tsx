import { JsEngine, type NodeExplanation } from "@signal-foundry/simulator-js";
import { createSignal } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { WhyPanel } from "./WhyPanel";
import { WhyPanelExplanation } from "./WhyPanelExplanation";
import { applyStudioInspectNode } from "./studioInspectExplain";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("WhyPanel", () => {
  it("inspects a probe when its visible value is clicked", () => {
    const onInspectNode = vi.fn();
    rendered = renderSolid(() => (
      <WhyPanel
        locale="en"
        hasSelection={false}
        stats={null}
        probes={[{ node: "bus", name: "Result bus", val: "10XZ0011" }]}
        explanation={null}
        signalNames={{}}
        onRunExplain={vi.fn()}
        onOpenSupport={vi.fn()}
        onInspectValue={vi.fn()}
        onInspectNode={onInspectNode}
        onSelectDriver={vi.fn()}
      />
    ));
    const value = rendered.container.querySelector('[data-v="10XZ0011"]') as HTMLElement;
    value.click();
    expect(onInspectNode).toHaveBeenCalledWith("bus");
    const probe = rendered.container.querySelector('[data-why-probe="Result bus"]');
    expect(probe?.textContent).toContain("Result bus");
    expect(probe?.textContent).toContain("10XZ0011");
  });

  it("routes simulation explanation and causal walk interactions", () => {
    const explanation: NodeExplanation = {
      summary: "AND output is unknown",
      value: "X",
      node: "Y",
      drivers: [
        { gateId: "gate-1", kind: "AND", contribution: "X", inputs: [{ node: "A", value: "1" }] },
      ],
    };
    const onRunExplain = vi.fn();
    const onOpenSupport = vi.fn();
    const onInspectValue = vi.fn();
    const onInspectNode = vi.fn();
    const onSelectDriver = vi.fn();
    rendered = renderSolid(() => (
      <WhyPanel
        locale="en"
        hasSelection
        stats={{ nodeCount: 3, high: 1, low: 0, unknown: 1, floating: 1, deltas: 2 }}
        probes={[{ node: "Y", name: "Output Y", val: "X" }]}
        explanation={explanation}
        signalNames={{ A: "Input A" }}
        onRunExplain={onRunExplain}
        onOpenSupport={onOpenSupport}
        onInspectValue={onInspectValue}
        onInspectNode={onInspectNode}
        onSelectDriver={onSelectDriver}
      />
    ));

    (rendered.container.querySelector("[data-why-run-ask]") as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-sim-stat-x]") as HTMLButtonElement).click();
    (rendered.container.querySelector('[data-why-probe="Output Y"]') as HTMLButtonElement).click();
    (
      rendered.container.querySelector('[data-why-driver-select="gate-1"]') as HTMLButtonElement
    ).click();
    (rendered.container.querySelector('[data-why-driver-input="A"]') as HTMLButtonElement).click();
    (rendered.container.querySelector("[data-why-support-faq]") as HTMLButtonElement).click();

    expect(onRunExplain).toHaveBeenCalledOnce();
    expect(onInspectValue).toHaveBeenCalledWith("X");
    expect(onInspectNode).toHaveBeenCalledWith("Y");
    expect(onInspectNode).toHaveBeenCalledWith("A");
    expect(onSelectDriver).toHaveBeenCalledWith(explanation.drivers[0]);
    expect(onOpenSupport).toHaveBeenCalledOnce();
  });

  it("walks from a real XOR explanation to its measured input without losing its drivers", () => {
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
    const onSelectDriver = vi.fn();
    const inspected: string[] = [];
    const observed: NodeExplanation[] = [];
    const names = { sum: "SUM", a: "Input A", b: "Input B" };
    rendered = renderSolid(() => {
      const [explanation, setExplanation] = createSignal<NodeExplanation | null>(null);
      const inspect = (node: string) => {
        inspected.push(node);
        applyStudioInspectNode({
          node,
          hasEngine: true,
          runSim: () => {},
          enableExplanation: () => true,
          applyDiagnostic: () => {},
          explanation: engine.explain(node),
          pretty: names[node as keyof typeof names] ?? node,
          probeRows: [],
          humanizeSummary: (summary) => summary.replace(/\bsum\b/g, "SUM"),
          assignTemplate: "{pretty}={value}",
          noProbe: "none {pretty}",
          fallback: "sum {pretty}={val}",
          explainEq: "eq {pretty}={val}",
          noExplanation: "none",
          setExplanation: (next) => {
            observed.push(next);
            setExplanation(next);
          },
          setStatus: () => {},
          openDebug: () => {},
          track: () => {},
        });
      };
      inspect("sum");
      return (
        <WhyPanelExplanation
          locale="en"
          explanation={explanation()}
          signalNames={names}
          onInspectNode={inspect}
          onSelectDriver={onSelectDriver}
        />
      );
    });

    const driver = rendered.container.querySelector<HTMLButtonElement>(
      '[data-why-driver-select="xor"]',
    );
    const input = rendered.container.querySelector<HTMLButtonElement>(
      '[data-why-driver-input="a"]',
    );
    expect(driver?.textContent).toContain("XOR");
    expect(input?.textContent).toContain("Input A=1");
    expect(rendered.container.querySelector('[data-why-driver-input="b"]')?.textContent).toContain(
      "Input B=0",
    );
    expect(observed[0]?.fanoutGateIds).toEqual(["output"]);
    driver!.click();
    expect(onSelectDriver).toHaveBeenCalledWith(measured.drivers[0]);
    input!.click();
    expect(inspected).toEqual(["sum", "a"]);
    expect(observed[1]).toEqual(engine.explain("a"));
    expect(rendered.container.querySelector('[data-why-driver-select="input-a"]')).not.toBeNull();
    expect(rendered.container.querySelector('[data-why-driver-select="xor"]')).toBeNull();
  });
});
