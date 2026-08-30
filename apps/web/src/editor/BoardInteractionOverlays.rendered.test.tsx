import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { BoardInteractionOverlays } from "./BoardInteractionOverlays";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("BoardInteractionOverlays", () => {
  it("renders the wire verdict and active tool hints through one boundary", () => {
    rendered = renderSolid(() => (
      <BoardInteractionOverlays
        debug={{
          open: false,
          stats: null,
          probes: [],
          watches: [],
          explanation: null,
          wave: [],
          onToggleWatch: vi.fn(),
          onToggleBreakpoint: vi.fn(),
          onInspect: vi.fn(),
          onClearWave: vi.fn(),
          onExportVcd: vi.fn(),
          onClose: vi.fn(),
        }}
        collaboration={{ peers: [], threads: [], onOpenThread: vi.fn() }}
        selectionToolbar={{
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
        }}
        selectionMenu={{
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
        }}
        wireHint={{ visible: true, valid: true, left: 10, top: 20, label: "Valid endpoint" }}
        mission={{
          locale: "en",
          mission: null,
          completed: false,
          predictionLocked: false,
          checkPassed: false,
          testStructureAvailable: false,
          primaryInstructionVisible: false,
          vizLens: "logic_propagation",
          activeLayerId: "logic",
          layers: [],
          onOpenMission: vi.fn(),
          onNextMission: vi.fn(),
          onTestStructure: vi.fn(),
          onVizLensChange: vi.fn(),
          onAskWhy: vi.fn(),
        }}
        metrics={{
          locale: "en",
          cpi: null,
          liveCpi: false,
          budget: { parts: 0, gates: 0, wires: 0, area: 0, delay: 0 },
          limits: null,
          check: null,
          empty: true,
          timedSimulation: false,
          simulationTimePs: 0,
        }}
        throughput={{ locale: "en", visible: false, throughput: null }}
        stampBanner="Stamp ALU"
        toolHints={{
          placementVisible: true,
          wireVisible: true,
          wireActive: true,
          placementLabel: "Place a part",
          wireActiveLabel: "Select end pin",
          wireIdleLabel: "Wire: pin to pin",
        }}
      />
    ));

    expect(rendered.container.querySelector("[data-wire-connection-hint]")?.textContent).toContain(
      "Valid endpoint",
    );
    expect(rendered.container.textContent).toContain("Place a part");
    expect(rendered.container.textContent).toContain("Select end pin");
    expect(
      rendered.container.querySelectorAll('[data-board-overlay-region="metrics"]'),
    ).toHaveLength(1);
    expect(rendered.container.querySelector(".cs-board-metrics-disclosure")).toBeNull();
    expect(
      rendered.container.querySelectorAll('[data-board-overlay-region="tool-status"]'),
    ).toHaveLength(1);
    expect(rendered.container.querySelector("[data-blueprint-stamp-banner]")?.textContent).toBe(
      "Stamp ALU",
    );
  });
});
