import { afterEach, describe, expect, it, vi } from "vitest";
import { createRoot } from "solid-js";
import {
  createStudioProbeRows,
  installStudioDebugHooksFromBag,
  studioObservedValues,
} from "./studioSimDiagnostics";

const windowRef = globalThis.window;

afterEach(() => {
  (globalThis as { window?: unknown }).window = windowRef;
});

describe("createStudioProbeRows", () => {
  it("names, filters, dedupes, ranks, and caps probe rows", () => {
    const rows = createRoot((dispose) => {
      const probeRows = createStudioProbeRows({
        packedSimValues: () => ({}),
        simValues: () => ({
          a: "1",
          b: "0",
          hidden_net: "1",
          n_wire: "0",
          dup: "1",
        }),
        signalNames: () => ({ a: "Lamp A", b: "Lamp B", dup: "Lamp A", hidden_net: "Net" }),
      });
      const out = probeRows();
      dispose();
      return out;
    });
    expect(rows).toEqual([
      { node: "a", name: "Lamp A", val: "1" },
      { node: "b", name: "Lamp B", val: "0" },
    ]);
  });

  it("prefers a defined value over a high-impedance duplicate label", () => {
    const rows = createRoot((dispose) => {
      const probeRows = createStudioProbeRows({
        packedSimValues: () => ({}),
        simValues: () => ({ hi: "Z", def: "0" }),
        signalNames: () => ({ hi: "Bus", def: "Bus" }),
      });
      const out = probeRows();
      dispose();
      return out;
    });
    expect(rows).toEqual([{ node: "def", name: "Bus", val: "0" }]);
  });

  it("prefers packed bus bits over scalar sim values", () => {
    const rows = createRoot((dispose) => {
      const probeRows = createStudioProbeRows({
        packedSimValues: () => ({ bus: { bits: ["1", "0"] } }),
        simValues: () => ({ bus: "X" }),
        signalNames: () => ({ bus: "Bus out" }),
      });
      const out = probeRows();
      dispose();
      return out;
    });
    expect(rows).toEqual([{ node: "bus", name: "Bus out", val: "10" }]);
  });
});

describe("studioObservedValues", () => {
  const geometryFor = () => ({ pins: [{ id: "y", direction: "out" }] });

  it("reads the output node value per component", () => {
    const values = studioObservedValues({
      components: () => [{ id: "g1", typeId: "C-AND", label: "U1" }] as never,
      nodeByCompPin: () => ({ "g1.y": "n1" }),
      simValues: () => ({ n1: "1" }),
      packedSimValues: () => ({}),
      inputDrives: () => ({}),
      geometryFor,
    });
    expect(values).toEqual([{ id: "g1", typeId: "C-AND", label: "U1", value: "1" }]);
  });

  it("falls back to the input drive for C-INPUT and X for unknown nodes", () => {
    const values = studioObservedValues({
      components: () =>
        [
          { id: "in1", typeId: "C-INPUT", label: "A" },
          { id: "g2", typeId: "C-NOT", label: "" },
        ] as never,
      nodeByCompPin: () => ({ "in1.y": "nA", "g2.y": "nB" }),
      simValues: () => ({ nB: "X" }),
      packedSimValues: () => ({}),
      inputDrives: () => ({ in1: "0" }),
      geometryFor,
    });
    expect(values).toEqual([
      { id: "in1", typeId: "C-INPUT", label: "A", value: "0" },
      { id: "g2", typeId: "C-NOT", label: "", value: "X" },
    ]);
  });

  it("formats packed bus inputs from the component inputValue", () => {
    const values = studioObservedValues({
      components: () =>
        [{ id: "b1", typeId: "C-BUS4-INPUT", label: "D", inputValue: "1010" }] as never,
      nodeByCompPin: () => ({}),
      simValues: () => ({}),
      packedSimValues: () => ({}),
      inputDrives: () => ({}),
      geometryFor: () => ({ pins: [{ id: "y", direction: "out" }] }),
    });
    expect(values[0]?.value).toBe("1010");
  });
});

describe("installStudioDebugHooksFromBag", () => {
  it("exposes __csFit and a no-binding debug snapshot", () => {
    const fakeWindow: Record<string, unknown> = {};
    (globalThis as { window?: unknown }).window = fakeWindow;
    const fitCircuitToView = vi.fn();
    installStudioDebugHooksFromBag(
      {
        getBinding: () => null,
        circuitLayers: () => [],
        activeLayerId: () => null,
        ghostOtherLayers: () => false,
        activeMission: () => null,
        getPredictionLocked: () => false,
        getRenderer: () => null,
        tool: () => "select",
      },
      fitCircuitToView,
    );
    (fakeWindow.__csFit as (pad?: number) => void)(90);
    expect(fitCircuitToView).toHaveBeenCalledWith(90);
    expect((fakeWindow.__csDebugBoard as () => unknown)()).toEqual({ err: "no binding" });
  });
});
