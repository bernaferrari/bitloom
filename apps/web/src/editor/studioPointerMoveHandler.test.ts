import { describe, expect, it, vi } from "vitest";
import { applyStudioPointerMove, type StudioPointerMovePorts } from "./studioPointerMoveHandler";

function stubPorts(overrides: Partial<StudioPointerMovePorts> = {}): StudioPointerMovePorts {
  return {
    ready: true,
    clientToScreen: (x, y) => ({ x, y }),
    screenToWorld: (screen) => screen,
    setCursorWorld: () => undefined,
    setLastPointerWorld: () => undefined,
    setWireHintPosition: () => undefined,
    setAwarenessCursor: () => undefined,
    snapToGrid: (world) => world,
    drag: () => null,
    setCamera: () => undefined,
    bumpCamera: () => undefined,
    setDrag: () => undefined,
    components: () => [],
    snapMoveToAlignment: () => ({ dx: 0, dy: 0, guides: null }),
    setGuides: () => undefined,
    grid: 8,
    dispatchMove: () => undefined,
    dispatchWireUpdate: () => undefined,
    dispatchJunctionMove: () => undefined,
    rerouteSegment: (points) => points,
    tool: () => "select",
    directWireActive: () => false,
    magnetEnabled: () => false,
    nearestPin: () => null,
    nearestDirectPin: () => null,
    wireOrigin: () => null,
    pinLabel: (compId, pinId) => `${compId}.${pinId}`,
    validateConnection: () => ({ valid: true }),
    setMagnet: () => undefined,
    setWireConnectionPreview: () => undefined,
    setWirePreviewPts: () => undefined,
    setStatus: () => undefined,
    snapPinStatus: (label) => label,
    verdictCopy: () => "no",
    orthogonalize: (_from, to) => [to],
    setHoverId: () => undefined,
    hitTest: () => null,
    scheduleRefresh: () => undefined,
    refresh: () => undefined,
    ...overrides,
  };
}

describe("studio pointer-move leftover", () => {
  it("does nothing when the board is not ready", () => {
    const events: string[] = [];
    applyStudioPointerMove(
      stubPorts({
        ready: false,
        setCursorWorld: () => events.push("cursor"),
      }),
      { clientX: 1, clientY: 2 } as PointerEvent,
    );
    expect(events).toEqual([]);
  });

  it("updates a marquee gesture and refreshes", () => {
    const events: string[] = [];
    applyStudioPointerMove(
      stubPorts({
        drag: () => ({
          kind: "marquee",
          start: { x: 0, y: 0 },
          current: { x: 0, y: 0 },
          additive: false,
        }),
        setDrag: (drag) => events.push(drag.kind),
        refresh: () => events.push("refresh"),
      }),
      { clientX: 8, clientY: 8 } as PointerEvent,
    );
    expect(events).toEqual(["marquee", "refresh"]);
  });

  it("paints idle hover onto a snap pin", () => {
    const events: string[] = [];
    applyStudioPointerMove(
      stubPorts({
        tool: () => "wire",
        magnetEnabled: () => true,
        wireOrigin: () => ({ x: 0, y: 0, compId: "a", pinId: "y", dir: "out", width: 1 }),
        nearestPin: () => ({ x: 16, y: 0, compId: "b", pinId: "a", dir: "in", width: 1 }),
        pinLabel: () => "AND.B",
        setMagnet: (point) => events.push(`magnet:${point?.x}`),
        setStatus: (status) => events.push(status),
        setHoverId: () => events.push("hover"),
        scheduleRefresh: () => events.push("raf"),
      }),
      { clientX: 16, clientY: 0 } as PointerEvent,
    );
    expect(events[0]).toBe("magnet:16");
    expect(events).toContain("AND.B");
    expect(events).toContain("raf");
  });

  it("previews the driving output when a wire starts at an input", () => {
    const nearestPin = vi.fn(() => ({ x: 16, y: 0, compId: "source", pinId: "y", dir: "out" as const, width: 1 }));
    const magnet = vi.fn();
    applyStudioPointerMove(stubPorts({
      tool: () => "wire",
      magnetEnabled: () => true,
      wireOrigin: () => ({ x: 0, y: 0, compId: "target", pinId: "a", dir: "in", width: 1 }),
      nearestPin,
      setMagnet: magnet,
    }), { clientX: 16, clientY: 0 } as PointerEvent);
    expect(nearestPin).toHaveBeenCalledWith({ x: 16, y: 0 }, "out");
    expect(magnet).toHaveBeenCalledWith({ x: 16, y: 0 });
  });
});
