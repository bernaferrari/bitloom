import { describe, expect, it, vi } from "vitest";
import { render } from "solid-js/web";
import { CanvasWorkspaceSurface } from "./CanvasWorkspaceSurface";

describe("CanvasWorkspaceSurface", () => {
  it("renders the accessible canvas and tool dock as one workspace surface", () => {
    const host = document.createElement("div");
    render(
      () => (
        <CanvasWorkspaceSurface
          viewport={{
            locale: "en",
            circuitName: "Main",
            cursor: "select",
            ariaDescription: "One component",
            structure: {
              nodes: [{ id: "input", label: "A", typeId: "C-INPUT", pinCount: 1, selected: true }],
              wireCount: 1,
            },
            handles: [],
            onCanvasRef: vi.fn(),
            onPointerMove: vi.fn(),
            onPointerDown: vi.fn(),
            onPointerUp: vi.fn(),
            onPointerLeave: vi.fn(),
            onWheel: vi.fn(),
            onContextMenu: vi.fn(),
            onDoubleClick: vi.fn(),
            onHandlePointerDown: vi.fn(),
            onHandlePointerMove: vi.fn(),
            onHandlePointerUp: vi.fn(),
            onHandleClick: vi.fn(),
            onHandleKeyDown: vi.fn(),
          }}
          dock={{
            locale: "en",
            tool: "select",
            commentMode: false,
            timedSimulation: false,
            showValues: false,
            debugOpen: false,
            partsOpen: false,
            moreOpen: false,
            zoomLabel: "100%",
            onToolChange: vi.fn(),
            onCommentModeChange: vi.fn(),
            onRun: vi.fn(),
            onTimedSimulationChange: vi.fn(),
            onShowValuesChange: vi.fn(),
            onOpenDebugger: vi.fn(),
            onMoreOpenChange: vi.fn(),
            onPartsOpenChange: vi.fn(),
            onOpenInspector: vi.fn(),
            onToggleIconParts: vi.fn(),
            onToggleGrid: vi.fn(),
            onFrameSelection: vi.fn(),
            onZoom: vi.fn(),
            onResetZoom: vi.fn(),
          }}
        />
      ),
      host,
    );
    expect(host.querySelector("canvas.circuit-canvas")).toBeTruthy();
    expect(host.querySelector("[data-canvas-tool-dock] [data-dock-tool=select]")).toBeTruthy();
    expect(
      host
        .querySelector("[data-canvas-structure] [data-canvas-node=input]")
        ?.getAttribute("aria-selected"),
    ).toBe("true");
    expect(host.querySelector("[data-canvas-wire-summary")?.textContent).toContain("1 wires");
  });
});
