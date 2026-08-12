import { describe, expect, it } from "vitest";
import { createComponentCodePanelProps, createWhyPanelProps } from "./studioPanelModels";

describe("studio panel model factories", () => {
  it("chooses a useful signal after an explain run", async () => {
    const inspected: string[] = [];
    let opened = 0;
    const probes = [{ node: "out", name: "Y", val: "1" }] as const;
    const props = createWhyPanelProps({
      locale: "en",
      state: { hasSelection: false, stats: null, probes, explanation: null, signalNames: {} },
      hasMissionFailure: false,
      hasLastFailure: false,
      getProbes: () => probes,
      runSimulation: () => undefined,
      askWhyOnFail: () => undefined,
      askWhy: () => undefined,
      openDebug: () => {
        opened += 1;
      },
      inspectNode: (node) => inspected.push(node),
      openSupport: () => undefined,
      onInspectValue: () => undefined,
      onSelectDriver: () => undefined,
    });

    props.onRunExplain();
    await Promise.resolve();

    expect(inspected).toEqual(["out"]);
    expect(opened).toBe(1);
  });

  it("preserves typed code-panel callbacks", () => {
    const onCopy = () => undefined;
    const props = createComponentCodePanelProps({
      locale: "en",
      representationMode: "structured_native",
      selected: null,
      components: [],
      language: "verilog",
      code: "module top; endmodule",
      onRepresentationModeChange: () => undefined,
      onOpenSupport: () => undefined,
      onSelectComponent: () => undefined,
      onOpenShare: () => undefined,
      onCopy,
      onLanguageChange: () => undefined,
      onExport: () => undefined,
      onRunStarlarkExample: () => undefined,
    });

    expect(props.onCopy).toBe(onCopy);
    expect(props.language).toBe("verilog");
  });
});
