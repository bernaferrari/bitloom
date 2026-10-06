import { describe, expect, it, vi } from "vitest";
import {
  createPointerDownController,
  type PointerDownControllerPorts,
} from "./pointerDownController";

function makeController(overrides: Partial<PointerDownControllerPorts> = {}) {
  const setDrag = vi.fn();
  const ports = {
    grid: 10,
    magnet: 20,
    renderer: () => ({
      clientToScreen: (x: number, y: number) => ({ x, y }),
      getCamera: () => ({ x: 0, y: 0, zoom: 1 }),
    }),
    canvas: () => undefined,
    binding: () => ({}) as never,
    locale: () => "en",
    tool: () => "select",
    spaceDown: () => false,
    commentMode: () => false,
    blueprintStamp: () => null,
    placeType: () => "C-AND",
    components: () => [],
    wires: () => [],
    junctions: () => [],
    groups: () => [],
    activeLayerId: () => "L0",
    armedModule: () => null,
    otherCircuit: () => null,
    activeMission: () => null,
    selectedComponentIds: () => [],
    selectedWireIds: () => [],
    wireOrigin: () => null,
    setWireOrigin: vi.fn(),
    setWireGestureTime: vi.fn(),
    setButtonHeldId: vi.fn(),
    placeGesture: { lastAt: 0, lockedUntilUp: false },
    meUser: () => null,
    commentDraft: () => "",
    awareness: () => null,
    dispatchPlace: vi.fn(),
    choosePlaceType: vi.fn(),
    setPlaceGestureReady: vi.fn(),
    setSelectedIds: vi.fn(),
    setSelectedWireIds: vi.fn(),
    setSelectedGroupId: vi.fn(),
    setTool: vi.fn(),
    setSeededEmpty: vi.fn(),
    setLastPlaceType: vi.fn(),
    setStatus: vi.fn(),
    setCursorWorld: vi.fn(),
    setLastPointerWorld: vi.fn(),
    setDrag,
    setMagnet: vi.fn(),
    setWireActive: vi.fn(),
    setWireDraft: vi.fn(),
    setWirePreview: vi.fn(),
    setDirectWireActive: vi.fn(),
    setActiveThreadId: vi.fn(),
    setCommentDraft: vi.fn(),
    setCommentMode: vi.fn(),
    track: vi.fn(),
    grantDebugKitAchievement: vi.fn(),
    refresh: vi.fn(),
    fitBlueprint: vi.fn(),
    finishWire: vi.fn(),
    onToggleInput: vi.fn(),
    onOpenCode: vi.fn(),
    onSimulationRequested: vi.fn(),
    simulationRunning: () => false,
    nearestPin: vi.fn(),
    nearestDirectPin: vi.fn(),
    hitTest: vi.fn(() => null),
    hitTestWire: vi.fn(() => null),
    hitTestJunction: vi.fn(() => null),
    beginGestureUndoCapture: vi.fn(),
    beginMoveGesture: vi.fn(),
    beginJunctionGesture: vi.fn(),
    beginWireSegmentGesture: vi.fn(),
    beginMarqueeGesture: vi.fn(),
    duplicateSelection: vi.fn(() => []),
    setInputDrive: vi.fn(),
    updatePointerMessage: vi.fn((key: string) => key),
    ...overrides,
  } as unknown as PointerDownControllerPorts;
  return { controller: createPointerDownController(ports), ports, setDrag };
}

function event(button: number, extra: Partial<PointerEvent> = {}) {
  return {
    button,
    clientX: 12,
    clientY: 18,
    detail: 1,
    shiftKey: false,
    altKey: false,
    preventDefault: vi.fn(),
    ...extra,
  } as unknown as PointerEvent;
}

describe("pointer-down controller", () => {
  it("short-circuits context clicks before selection effects", () => {
    const { controller, ports } = makeController();
    controller.handle(event(2));
    expect(ports.hitTest).not.toHaveBeenCalled();
    expect(ports.setCursorWorld).toHaveBeenCalledWith({ x: 12, y: 18 });
  });

  it("starts a pan gesture for a middle click or held-space select", () => {
    const first = makeController();
    first.controller.handle(event(1));
    expect(first.setDrag).toHaveBeenCalledWith(expect.objectContaining({ kind: "pan" }));

    const second = makeController({ spaceDown: () => true });
    second.controller.handle(event(0));
    expect(second.setDrag).toHaveBeenCalledWith(expect.objectContaining({ kind: "pan" }));
  });

  it("snaps world coordinates before invoking a blueprint stamp", () => {
    const fitBlueprint = vi.fn();
    const blueprint = { id: "bp", name: "Adder", components: [], wires: [] } as never;
    const { controller } = makeController({ blueprintStamp: () => blueprint, fitBlueprint });
    const click = event(0);
    controller.handle(click);
    expect(fitBlueprint).toHaveBeenCalledWith(blueprint, { x: 10, y: 20 });
    expect(click.preventDefault).toHaveBeenCalledOnce();
  });

  it("places an armed blueprint before any previously armed module", () => {
    const fitBlueprint = vi.fn();
    const dispatchPlace = vi.fn();
    const blueprint = { id: "bp", name: "Crossing", components: [], wires: [] } as never;
    const { controller } = makeController({
      blueprintStamp: () => blueprint,
      tool: () => "place",
      armedModule: () => ({ ref: "previous-chip", name: "Previous chip" }),
      fitBlueprint,
      dispatchPlace,
    });
    controller.handle(event(0));
    expect(fitBlueprint).toHaveBeenCalledExactlyOnceWith(blueprint, { x: 10, y: 20 });
    expect(dispatchPlace).not.toHaveBeenCalled();
  });

  it("reveals the properties path when a single component is selected", () => {
    const onSelectionProperties = vi.fn();
    const component = { id: "c1", typeId: "C-AND", x: 10, y: 20 } as never;
    const { controller, ports } = makeController({
      components: () => [component],
      hitTest: () => "c1",
      onSelectionProperties,
      beginMoveGesture: vi.fn(() => ({ kind: "move", ids: ["c1"] }) as never),
    });

    controller.handle(event(0));

    expect(ports.setSelectedIds).toHaveBeenCalledWith(["c1"]);
    expect(onSelectionProperties).toHaveBeenCalledOnce();
  });

  it("starts direct wiring from a nearby pin while select remains active", () => {
    const pin = { x: 12, y: 18, compId: "a", pinId: "y", dir: "out" as const, width: 1 };
    const setPointerCapture = vi.fn();
    const { controller, ports } = makeController({
      canvas: () => ({ focus: vi.fn(), setPointerCapture }) as unknown as HTMLCanvasElement,
      nearestDirectPin: vi.fn(() => pin),
    });
    const drag = event(0, { pointerType: "mouse", pointerId: 7 });

    controller.handle(drag);

    expect(ports.nearestDirectPin).toHaveBeenCalledWith({ x: 12, y: 18 }, 12);
    expect(ports.setWireOrigin).toHaveBeenCalledWith(pin);
    expect(ports.setDirectWireActive).toHaveBeenCalledWith(true);
    expect(ports.setTool).not.toHaveBeenCalled();
    expect(setPointerCapture).not.toHaveBeenCalled();
    expect(drag.preventDefault).toHaveBeenCalledOnce();
  });

  it("uses the 44px touch target without stealing empty-canvas selection", () => {
    const nearestDirectPin = vi.fn(() => null);
    const { controller, ports } = makeController({ nearestDirectPin });
    controller.handle(event(0, { pointerType: "touch", pointerId: 3 }));
    expect(nearestDirectPin).toHaveBeenCalledWith({ x: 12, y: 18 }, 22);
    expect(ports.setDirectWireActive).not.toHaveBeenCalled();
    expect(ports.beginMarqueeGesture).toHaveBeenCalled();
  });

  it("prefers an output when completing a wire started at an input", () => {
    const origin = { x: 0, y: 0, compId: "target", pinId: "a", dir: "in" as const, width: 1 };
    const source = { x: 12, y: 18, compId: "source", pinId: "y", dir: "out" as const, width: 1 };
    const { controller, ports } = makeController({
      tool: () => "wire",
      wireOrigin: () => origin,
      nearestPin: vi.fn(() => source),
    });
    controller.handle(event(0));
    expect(ports.nearestPin).toHaveBeenCalledWith({ x: 12, y: 18 }, 20, "out");
    expect(ports.finishWire).toHaveBeenCalledWith(source);
  });

  it.each(["mouse", "touch"])(
    "keeps modified %s clicks on small input bodies in selection instead of automatic wiring",
    (pointerType) => {
      const pin = { x: 28, y: 14, compId: "input", pinId: "y", dir: "out" as const, width: 1 };
      for (const modifier of ["shiftKey", "altKey"] as const) {
        const nearestDirectPin = vi.fn(() => pin);
        const { controller, ports } = makeController({
          nearestDirectPin,
          components: () =>
            [{ id: "input", typeId: "C-INPUT", variant: "switch", x: 0, y: 0 }] as never,
          hitTest: () => "input",
          beginMoveGesture: vi.fn(() => ({ kind: "move", ids: ["input"] }) as never),
        });
        controller.handle(event(0, { pointerType, [modifier]: true }));
        expect(nearestDirectPin).not.toHaveBeenCalled();
        expect(ports.setWireOrigin).not.toHaveBeenCalled();
        expect(ports.setDirectWireActive).not.toHaveBeenCalled();
        expect(ports.setSelectedIds).toHaveBeenCalledWith(["input"]);
        expect(ports.onToggleInput).not.toHaveBeenCalled();
        if (modifier === "altKey")
          expect(ports.duplicateSelection).toHaveBeenCalledWith(true, true);
      }
    },
  );

  it("preserves explicit Wire-tool pin starts while Shift is held", () => {
    const pin = { x: 12, y: 18, compId: "a", pinId: "y", dir: "out" as const, width: 1 };
    const { controller, ports } = makeController({
      tool: () => "wire",
      nearestPin: vi.fn(() => pin),
    });
    controller.handle(event(0, { shiftKey: true, pointerType: "touch" }));
    expect(ports.setWireOrigin).toHaveBeenCalledWith(pin);
    expect(ports.setDirectWireActive).not.toHaveBeenCalled();
    expect(ports.beginMarqueeGesture).not.toHaveBeenCalled();
  });
});
