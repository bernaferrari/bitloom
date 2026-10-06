import { createSignal } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import {
  BoardInteractionOverlays,
  type BoardInteractionOverlaysProps,
} from "./BoardInteractionOverlays";
import {
  createStudioProjectionController,
  StudioProjectionWorkspace,
} from "./StudioProjectionWorkspace";

// Camera rendering is covered separately; this test exercises the real shared
// projection boundary, portal, and interactive debugger through mode changes.
vi.mock("./SpatialWorkspace", () => ({ default: () => <div data-spatial-view /> }));

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

function overlays(debug: BoardInteractionOverlaysProps["debug"]): BoardInteractionOverlaysProps {
  return {
    debug,
    collaboration: { peers: [], threads: [], onOpenThread: vi.fn() },
    selectionToolbar: {
      visible: false,
      locale: "en",
      position: null,
      selectedCount: 0,
      inputSelected: false,
      onDuplicate: vi.fn(),
      onFlipInput: vi.fn(),
      onDelete: vi.fn(),
      onRotate: vi.fn(),
      onGroup: vi.fn(),
      onAlignLeft: vi.fn(),
      onBringFront: vi.fn(),
    },
    selectionMenu: {
      open: false,
      locale: "en",
      position: null,
      selectedCount: 0,
      selectedWireCount: 0,
      isMac: false,
      canEnterModule: false,
      onClose: vi.fn(),
      onCopy: vi.fn(),
      onCut: vi.fn(),
      onDuplicate: vi.fn(),
      onDelete: vi.fn(),
      onFrame: vi.fn(),
      onEnterModule: vi.fn(),
      onAlign: vi.fn(),
      onDistribute: vi.fn(),
      onAddJunction: vi.fn(),
    },
    wireHint: { visible: false, valid: true, left: 0, top: 0, label: "" },
    mission: {
      locale: "en",
      mission: null,
      completed: false,
      predictionLocked: false,
      checkPassed: false,
      testStructureAvailable: false,
      primaryInstructionVisible: false,
      vizLens: "logic_propagation",
      activeLayerId: "L0",
      layers: [],
      onOpenMission: vi.fn(),
      onNextMission: vi.fn(),
      onTestStructure: vi.fn(),
      onVizLensChange: vi.fn(),
      onAskWhy: vi.fn(),
    },
    metrics: {
      locale: "en",
      cpi: null,
      liveCpi: false,
      budget: { parts: 0, gates: 0, wires: 0, area: 0, delay: 0 },
      limits: null,
      check: null,
      empty: true,
      timedSimulation: false,
      simulationTimePs: 0,
    },
    throughput: { locale: "en", visible: false, throughput: null },
    toolHints: {
      placementVisible: false,
      wireVisible: false,
      wireActive: false,
      placementLabel: "",
      wireActiveLabel: "",
      wireIdleLabel: "",
    },
  };
}

describe("shared projection debugger", () => {
  it("keeps one interactive waveform and probe debugger outside hidden views across 2D/2.5D/3D", async () => {
    const [open, setOpen] = createSignal(true);
    const [watches, setWatches] = createSignal<string[]>([]);
    const [probes, setProbes] = createSignal([{ node: "result", name: "Y", val: "1" }]);
    const inspect = vi.fn();
    const clearWave = vi.fn();
    const exportVcd = vi.fn();
    const close = vi.fn(() => setOpen(false));
    let projection: ReturnType<typeof createStudioProjectionController>;
    rendered = renderSolid(() => {
      projection = createStudioProjectionController(
        {
          documentRevision: () => 0,
          simValues: () => ({}),
          packedSimValues: () => ({}),
          selectedIds: () => [],
          selectedWireIds: () => [],
          circuitLayers: () => [],
          localeId: () => "en",
          renderer: () => ({ start: vi.fn(), stop: vi.fn() }),
          clearPlacePreview: vi.fn(),
          setTool: vi.fn(),
          setSelectionMenu: vi.fn(),
          setDockMoreOpen: vi.fn(),
          focusCanvas: vi.fn(),
        } as never,
        {} as never,
      );
      const props = overlays({
        get open() {
          return open();
        },
        get probes() {
          return probes();
        },
        get watches() {
          return watches();
        },
        stats: null,
        explanation: null,
        wave: [
          { t: 0, values: { result: "1" } },
          { t: 1, values: { result: "0" } },
        ],
        onToggleWatch: (node) => setWatches((current) => (current.includes(node) ? [] : [node])),
        onToggleBreakpoint: vi.fn(),
        onInspect: inspect,
        onClearWave: clearWave,
        onExportVcd: exportVcd,
        onClose: close,
      });
      return (
        <StudioProjectionWorkspace controller={projection}>
          <BoardInteractionOverlays {...props} debugMount={projection.debugMount()} />
        </StudioProjectionWorkspace>
      );
    });
    const panel = rendered.container.querySelector<HTMLElement>(
      '[aria-labelledby="debug-panel-title"]',
    )!;
    const watch = panel.querySelector<HTMLButtonElement>('[data-debug-watch="result"]')!;
    watch.click();
    expect(watches()).toEqual(["result"]);
    for (const mode of ["2.5d", "3d", "2d"] as const) {
      projection!.change(mode);
      await Promise.resolve();
      const mount = rendered.container.querySelector("[data-projection-debug-overlay]")!;
      expect(mount.contains(panel)).toBe(true);
      expect(rendered.container.querySelector('[aria-labelledby="debug-panel-title"]')).toBe(panel);
      expect(rendered.container.querySelectorAll("#debug-panel-title")).toHaveLength(1);
      expect(panel.closest('[inert], [aria-hidden="true"]')).toBeNull();
      expect(rendered.container.querySelector(".cs-board-2d")!.contains(panel)).toBe(false);
      expect(watch.getAttribute("aria-pressed")).toBe("true");
      expect(panel.querySelector("table")?.textContent).toContain("Y");
    }
    projection!.change("3d");
    setProbes([{ node: "result", name: "Y", val: "X" }]);
    const inspectButton = panel.querySelector<HTMLButtonElement>(
      '[title="Explain this value · Y = X"]',
    )!;
    inspectButton.click();
    expect(inspect).toHaveBeenCalledWith("result");
    expect(inspectButton.textContent).toContain("X");
    const waveButtons = [
      ...panel.querySelectorAll<HTMLButtonElement>("[data-waveform-panel] button"),
    ];
    waveButtons.find((button) => button.textContent === "Export VCD")!.click();
    waveButtons.find((button) => button.textContent === "Clear")!.click();
    expect(exportVcd).toHaveBeenCalledOnce();
    expect(clearWave).toHaveBeenCalledOnce();
    panel.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(close).toHaveBeenCalledOnce();
    expect(rendered.container.querySelector('[aria-labelledby="debug-panel-title"]')).toBeNull();
  });
});
