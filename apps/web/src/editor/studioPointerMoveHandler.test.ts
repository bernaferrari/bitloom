import { describe, expect, it, vi } from "vitest";
import { applyStudioPointerMove, type StudioPointerMovePorts } from "./studioPointerMoveHandler";
import { beginMoveGesture, type PointerGesture } from "./gestures/state";
import {
  addWire,
  createCircuitDoc,
  createUndoStack,
  listComponents,
  listLayers,
  listWires,
  placeComponent,
  snapshotCircuit,
} from "@signal-foundry/collab";
import { createCollabCommandPorts } from "./document/collabCommandPorts";
import { dispatchEditorCommand } from "./document/commands";
import { componentWorldPins } from "./document/componentGeometry";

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
  it.each([0.25, 1, 4])(
    "treats a four-pixel move as selection at zoom %s without snapping off-grid parts",
    (zoom) => {
      let drag = beginMoveGesture(["part"], { x: 100, y: 100 }, { part: { x: 3, y: 7 } });
      const dispatchMove = vi.fn(),
        align = vi.fn(() => ({ dx: 0, dy: 0, guides: null }));
      const p = stubPorts({
        drag: () => drag,
        setDrag: (next) => {
          drag = next;
        },
        screenToWorld: (point) => ({ x: point.x / zoom, y: point.y / zoom }),
        components: () => [{ id: "part", x: 3, y: 7 }],
        dispatchMove,
        snapMoveToAlignment: align,
      });
      applyStudioPointerMove(p, { clientX: 100 * zoom + 4, clientY: 100 * zoom } as PointerEvent);
      expect(dispatchMove).not.toHaveBeenCalled();
      expect(align).not.toHaveBeenCalled();
    },
  );

  it("preserves real off-grid group offsets, attached terminals and click history, and can drag back to the original pose", () => {
    const binding = createCircuitDoc("precise-selection");
    const first = placeComponent(binding, "C-NOT", { x: 3, y: 7 });
    const second = placeComponent(binding, "C-NOT", { x: 107, y: 69 });
    listLayers(binding);
    const source = componentWorldPins(
      listComponents(binding).find((part) => part.id === first)!,
      {},
    ).find((pin) => pin.dir === "out")!;
    const target = componentWorldPins(
      listComponents(binding).find((part) => part.id === second)!,
      {},
    ).find((pin) => pin.dir === "in")!;
    const wireId = addWire(
      binding,
      [
        { x: source.x, y: source.y },
        { x: 80, y: source.y },
        { x: 80, y: target.y },
        { x: target.x, y: target.y },
      ],
      {
        start: { componentId: first, pinId: source.id, role: "source" },
        end: { componentId: second, pinId: target.id, role: "target" },
      },
    );
    const original = snapshotCircuit(binding),
      undo = createUndoStack(binding),
      commands = createCollabCommandPorts(binding);
    let drag: PointerGesture = beginMoveGesture(
      [first, second],
      { x: 30, y: 30 },
      { [first]: { x: 3, y: 7 }, [second]: { x: 107, y: 69 } },
    );
    const dispatchMove = vi.fn((moves: Parameters<StudioPointerMovePorts["dispatchMove"]>[0]) =>
      dispatchEditorCommand({ type: "batch", commands: moves as never }, commands),
    );
    const p = stubPorts({
      grid: 10,
      drag: () => drag,
      setDrag: (next) => {
        drag = next;
      },
      components: () => listComponents(binding),
      dispatchMove,
      snapMoveToAlignment: (_ids, _starts, origin, world) => ({
        dx: world.x - origin.x,
        dy: world.y - origin.y,
        guides: [],
      }),
    });
    const move = (x: number, y: number) =>
      applyStudioPointerMove(p, { clientX: x, clientY: y } as PointerEvent);
    move(30, 30);
    move(33, 31);
    expect(snapshotCircuit(binding)).toEqual(original);
    expect(undo.canUndo()).toBe(false);
    expect(dispatchMove).not.toHaveBeenCalled();
    move(49, 43);
    const moved = listComponents(binding);
    expect(moved.find((part) => part.id === first)).toMatchObject({ x: 23, y: 17 });
    expect(moved.find((part) => part.id === second)).toMatchObject({ x: 127, y: 79 });
    const route = listWires(binding).find((wire) => wire.id === wireId)!;
    expect(route.points.slice(0, 2)).toEqual([source.x + 20, source.y + 10]);
    expect(route.points.slice(-2)).toEqual([target.x + 20, target.y + 10]);
    const count = dispatchMove.mock.calls.length;
    move(49, 43);
    expect(dispatchMove).toHaveBeenCalledTimes(count);
    move(30, 30);
    expect(listComponents(binding).map((part) => [part.id, part.x, part.y])).toEqual(
      original.components.map((part) => [part.id, part.x, part.y]),
    );
    expect(listWires(binding)[0]!.points.slice(0, 2)).toEqual([source.x, source.y]);
    expect(undo.undoManager.undoStack).toHaveLength(1);
    undo.undo();
    expect(snapshotCircuit(binding)).toEqual(original);
    undo.destroy();
    binding.doc.destroy();
  });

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
    const nearestPin = vi.fn(() => ({
      x: 16,
      y: 0,
      compId: "source",
      pinId: "y",
      dir: "out" as const,
      width: 1,
    }));
    const magnet = vi.fn();
    applyStudioPointerMove(
      stubPorts({
        tool: () => "wire",
        magnetEnabled: () => true,
        wireOrigin: () => ({ x: 0, y: 0, compId: "target", pinId: "a", dir: "in", width: 1 }),
        nearestPin,
        setMagnet: magnet,
      }),
      { clientX: 16, clientY: 0 } as PointerEvent,
    );
    expect(nearestPin).toHaveBeenCalledWith({ x: 16, y: 0 }, "out");
    expect(magnet).toHaveBeenCalledWith({ x: 16, y: 0 });
  });
});
