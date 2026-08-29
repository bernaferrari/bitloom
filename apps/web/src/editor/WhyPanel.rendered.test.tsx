import type { NodeExplanation } from "@signal-foundry/simulator-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { WhyPanel } from "./WhyPanel";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("WhyPanel", () => {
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
});
