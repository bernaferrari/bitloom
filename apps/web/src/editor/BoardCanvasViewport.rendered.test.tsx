import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { BoardCanvasViewport, type BoardWireHandleView } from "./BoardCanvasViewport";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

const handle: BoardWireHandleView = {
  x: 16,
  y: 24,
  segmentIndex: 0,
  wireId: "wire-1",
  points: [
    { x: 0, y: 0 },
    { x: 32, y: 0 },
  ],
  screen: { x: 16, y: 24 },
};

describe("BoardCanvasViewport", () => {
  it("renders an accessible canvas and forwards reroute handle input", () => {
    const onCanvasRef = vi.fn();
    const onHandlePointerDown = vi.fn();
    const onHandleKeyDown = vi.fn();
    rendered = renderSolid(() => (
      <BoardCanvasViewport
        locale="en"
        circuitName="Demo"
        cursor="select"
        ariaDescription="2 parts · 1 wire"
        handles={[handle]}
        onCanvasRef={onCanvasRef}
        onPointerDown={vi.fn()}
        onPointerUp={vi.fn()}
        onPointerLeave={vi.fn()}
        onWheel={vi.fn()}
        onContextMenu={vi.fn()}
        onDoubleClick={vi.fn()}
        onHandlePointerDown={onHandlePointerDown}
        onHandlePointerMove={vi.fn()}
        onHandlePointerUp={vi.fn()}
        onHandleClick={vi.fn()}
        onHandleKeyDown={onHandleKeyDown}
      />
    ));
    const canvas = rendered.container.querySelector<HTMLCanvasElement>("canvas");
    expect(canvas?.getAttribute("aria-label")).toContain("Demo");
    const reroute = rendered.container.querySelector<HTMLButtonElement>(
      "[data-wire-reroute-handle]",
    );
    expect(reroute).not.toBeNull();
    reroute?.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    reroute?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
    expect(onHandlePointerDown).toHaveBeenCalledOnce();
    expect(onHandleKeyDown).toHaveBeenCalledOnce();
  });
});
