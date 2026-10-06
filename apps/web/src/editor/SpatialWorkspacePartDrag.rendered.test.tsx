import { createSignal } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Scene } from "@signal-foundry/renderer";
import type { CircuitLayer, YWire } from "@signal-foundry/collab";
import {
  SpatialCanvasRenderer,
  createSpatialProjector,
  spatialScreenRay,
  spatialRayPlanePoint,
  buildSpatialGeometry,
  type SpatialCamera,
} from "@signal-foundry/renderer/spatial";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { SpatialWorkspace } from "./SpatialWorkspace";
import type { SpatialPartMove } from "./studioSpatialActions";

let rendered: RenderedSolid | undefined;
beforeEach(() => {
  vi.stubGlobal(
    "requestAnimationFrame",
    vi.fn(() => 1),
  );
  vi.stubGlobal("cancelAnimationFrame", vi.fn());
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  // Keep the real camera, picker and scene geometry; jsdom has no painter.
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    {} as CanvasRenderingContext2D,
  );
  vi.spyOn(HTMLCanvasElement.prototype, "getBoundingClientRect").mockReturnValue({
    x: 20,
    y: 30,
    left: 20,
    top: 30,
    right: 820,
    bottom: 630,
    width: 800,
    height: 600,
    toJSON() {},
  });
});
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
const viewport = { width: 800, height: 600 };
const layers: CircuitLayer[] = [
  { id: "L0", name: "Logic", z: 0, visible: true, locked: false },
  { id: "L1", name: "Control", z: 100, visible: true, locked: false },
];
function circuit(): Scene {
  return {
    gridSize: 8,
    components: [
      {
        id: "gate",
        typeId: "C-NOT",
        label: "Invert",
        x: 100,
        y: 100,
        width: 100,
        height: 80,
        layerId: "L1",
        selected: true,
        pins: [
          { id: "a", dir: "in", x: 100, y: 140 },
          { id: "y", dir: "out", x: 200, y: 140 },
        ],
      },
      {
        id: "out",
        typeId: "C-OUTPUT",
        label: "Y",
        x: 400,
        y: 100,
        width: 48,
        height: 40,
        layerId: "L0",
        pins: [{ id: "a", dir: "in", x: 400, y: 120 }],
      },
    ],
    wires: [
      {
        id: "wire",
        layerId: "L1",
        points: [
          { x: 200, y: 140 },
          { x: 280, y: 140 },
          { x: 280, y: 120 },
          { x: 400, y: 120 },
        ],
      },
    ],
  };
}
async function setup(options: { initial?: Scene; reject?: boolean; locale?: "en" | "pt-BR" } = {}) {
  const [state, setState] = createSignal({
    active: true,
    mode: "3d" as "3d" | "2.5d",
    canMutate: true,
    placing: false,
  });
  const original = options.initial ?? circuit();
  const [scene, setScene] = createSignal(original);
  const callbacks = {
    onSelectPart: vi.fn(),
    onToggleInput: vi.fn(),
    onInspectPart: vi.fn(),
    onConnectPins: vi.fn(() => true),
    onCanMovePart: vi.fn(() => true),
    onMoveParts: vi.fn((_moves: readonly SpatialPartMove[]) => !options.reject),
    onReturnTo2d: vi.fn(),
    onRunSimulation: vi.fn(),
    setStatus: vi.fn(),
  };
  const capture = vi.spyOn(SpatialCanvasRenderer.prototype, "setScene");
  rendered = renderSolid(() => (
    <SpatialWorkspace
      active={state().active}
      mode={state().mode}
      locale={options.locale ?? "en"}
      canMutate={state().canMutate}
      placing={state().placing}
      getScene={scene}
      revisionKey={() => JSON.stringify(scene())}
      layers={() => layers}
      activeLayerId="L0"
      wires={() =>
        [
          {
            id: "wire",
            layerId: "L1",
            points: [],
            start: { componentId: "gate", pinId: "y", role: "source" },
            end: { componentId: "out", pinId: "a", role: "target" },
          },
        ] as YWire[]
      }
      {...callbacks}
    />
  ));
  await flush();
  return {
    ...callbacks,
    canvas: rendered.container.querySelector("canvas")!,
    scene,
    setScene,
    state,
    setState,
    capture,
    original: JSON.stringify(original),
  };
}
async function flush() {
  await Promise.resolve();
  await Promise.resolve();
}
function camera(canvas: HTMLCanvasElement): SpatialCamera {
  return JSON.parse(canvas.dataset.spatialCamera!);
}
function pins(canvas: HTMLCanvasElement) {
  return JSON.parse(canvas.dataset.spatialPinPositions!);
}
function key(canvas: HTMLCanvasElement, value: string) {
  canvas.dispatchEvent(
    new KeyboardEvent("keydown", { key: value, bubbles: true, cancelable: true }),
  );
}
function pointer(
  canvas: HTMLCanvasElement,
  type: string,
  point: { x: number; y: number },
  options: Partial<PointerEventInit> = {},
) {
  canvas.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerId: 1,
      pointerType: "mouse",
      button: 0,
      clientX: point.x + 20,
      clientY: point.y + 30,
      ...options,
    }),
  );
}
function dragPoints(canvas: HTMLCanvasElement) {
  const project = createSpatialProjector(camera(canvas), viewport);
  const start = project({ x: 150, y: 140, z: 114 });
  // Drag on the picked part's Control floor, although Logic is active.
  const plane = spatialRayPlanePoint(spatialScreenRay(camera(canvas), viewport, start), 100)!;
  const end = project({ x: plane.x + 24, y: plane.y + 16, z: 100 });
  return { start, end };
}
async function startDrag(app: Awaited<ReturnType<typeof setup>>) {
  const points = dragPoints(app.canvas);
  pointer(app.canvas, "pointerdown", points.start);
  await flush();
  expect(app.canvas.dataset.spatialDragState).toBe("pending");
  pointer(app.canvas, "pointermove", points.end);
  await flush();
  expect(app.canvas.dataset.spatialDragState).toBe("moving");
  return points;
}

describe("SpatialWorkspace body drag", () => {
  it("previews real pins and attached copper on the part's own floor without moving the camera or writing the scene", async () => {
    const app = await setup();
    const beforePins = pins(app.canvas),
      beforeCamera = camera(app.canvas);
    const { end } = await startDrag(app);
    expect(JSON.parse(app.canvas.dataset.spatialDragDelta!)).toEqual({ x: 24, y: 16 });
    expect(pins(app.canvas)).not.toEqual(beforePins);
    expect(camera(app.canvas)).toEqual(beforeCamera);
    expect(JSON.stringify(app.scene())).toBe(app.original);
    expect(app.onMoveParts).not.toHaveBeenCalled();
    expect(app.onSelectPart).not.toHaveBeenCalled();
    const preview = app.capture.mock.calls.at(-1)![0];
    const route = buildSpatialGeometry(preview).routes[0]!;
    expect(route.points[0]).toEqual({ x: 224, y: 156, z: 114 });
    expect(route.points.at(-1)).toEqual({ x: 400, y: 120, z: 14 });
    expect(preview.components.find((part) => part.id === "gate")).toMatchObject({
      x: 124,
      y: 116,
      layerId: "L1",
    });
    pointer(app.canvas, "pointerup", end);
    await flush();
    expect(app.onMoveParts).toHaveBeenCalledOnce();
    expect(app.onMoveParts).toHaveBeenCalledWith([
      { componentId: "gate", from: { x: 100, y: 100, layerId: "L1" }, to: { x: 124, y: 116 } },
    ]);
    expect(app.canvas.dataset.spatialDragState).toBe("idle");
    expect(app.canvas.dataset.spatialDragDelta).toBe("");
    expect(app.onConnectPins).not.toHaveBeenCalled();
  });

  it.each(["Escape", "pointercancel", "inactive", "mode", "permission"] as const)(
    "discards a visible preview on %s",
    async (reason) => {
      const app = await setup(),
        beforePins = pins(app.canvas);
      const { end } = await startDrag(app);
      if (reason === "Escape") key(app.canvas, "Escape");
      if (reason === "pointercancel") pointer(app.canvas, "pointercancel", end);
      if (reason === "inactive") app.setState({ ...app.state(), active: false });
      if (reason === "mode") app.setState({ ...app.state(), mode: "2.5d" });
      if (reason === "permission") app.setState({ ...app.state(), canMutate: false });
      await flush();
      pointer(app.canvas, "pointerup", end);
      await flush();
      expect(app.onMoveParts).not.toHaveBeenCalled();
      expect(JSON.stringify(app.scene())).toBe(app.original);
      expect(app.onReturnTo2d).not.toHaveBeenCalled();
      if (reason !== "mode" && reason !== "inactive") expect(pins(app.canvas)).toEqual(beforePins);
      expect(app.canvas.dataset.spatialDragState).toBe("idle");
    },
  );

  it("discards touch part motion when a second finger begins camera navigation", async () => {
    const app = await setup(),
      points = dragPoints(app.canvas),
      originalPins = pins(app.canvas),
      originalCamera = camera(app.canvas);
    pointer(app.canvas, "pointerdown", points.start, { pointerType: "touch" });
    pointer(app.canvas, "pointermove", points.end, { pointerType: "touch" });
    await flush();
    expect(app.canvas.dataset.spatialDragState).toBe("moving");
    pointer(app.canvas, "pointerdown", { x: 600, y: 450 }, { pointerId: 2, pointerType: "touch" });
    await flush();
    expect(app.canvas.dataset.spatialDragState).toBe("idle");
    expect(pins(app.canvas)).toEqual(originalPins);
    pointer(app.canvas, "pointermove", { x: 640, y: 470 }, { pointerId: 2, pointerType: "touch" });
    expect(camera(app.canvas)).not.toEqual(originalCamera);
    pointer(app.canvas, "pointerup", points.end, { pointerType: "touch" });
    pointer(app.canvas, "pointerup", { x: 640, y: 470 }, { pointerId: 2, pointerType: "touch" });
    expect(app.onMoveParts).not.toHaveBeenCalled();
    expect(app.onConnectPins).not.toHaveBeenCalled();
  });

  it("allows read-only and Shift body drags to navigate without part commands", async () => {
    const app = await setup(),
      points = dragPoints(app.canvas),
      originalCamera = camera(app.canvas);
    app.setState({ ...app.state(), canMutate: false });
    await flush();
    pointer(app.canvas, "pointerdown", points.start);
    pointer(app.canvas, "pointermove", points.end);
    pointer(app.canvas, "pointerup", points.end);
    expect(app.onMoveParts).not.toHaveBeenCalled();
    expect(camera(app.canvas)).not.toEqual(originalCamera);
    app.setState({ ...app.state(), canMutate: true });
    await flush();
    const shifted = dragPoints(app.canvas),
      beforeShift = camera(app.canvas);
    pointer(app.canvas, "pointerdown", shifted.start, { shiftKey: true });
    pointer(app.canvas, "pointermove", shifted.end, { shiftKey: true });
    pointer(app.canvas, "pointerup", shifted.end, { shiftKey: true });
    expect(camera(app.canvas)).not.toEqual(beforeShift);
    expect(app.onMoveParts).not.toHaveBeenCalled();
  });

  it("discards a pending move before inspecting on double-click", async () => {
    const app = await setup(),
      { start, end } = await startDrag(app);
    app.canvas.dispatchEvent(
      new MouseEvent("dblclick", {
        bubbles: true,
        cancelable: true,
        clientX: start.x + 20,
        clientY: start.y + 30,
      }),
    );
    pointer(app.canvas, "pointerup", end);
    await flush();
    expect(app.canvas.dataset.spatialDragState).toBe("idle");
    expect(app.onMoveParts).not.toHaveBeenCalled();
    expect(app.onInspectPart).toHaveBeenCalledExactlyOnceWith("gate");
  });

  it.each(["mouse", "touch"])(
    "preserves precise body selection without activating a nearby %s pin on release",
    async (pointerType) => {
      const initial = circuit();
      initial.components[0] = {
        ...initial.components[0]!,
        typeId: "C-INPUT",
        label: "A",
        width: 28,
        height: 28,
        selected: false,
        pins: [{ id: "y", dir: "out", x: 128, y: 114 }],
      };
      initial.wires = [];
      const app = await setup({ initial });
      const radius = pointerType === "touch" ? 18 : 12,
        preciseRadius = pointerType === "touch" ? 9 : 6;
      let body = createSpatialProjector(camera(app.canvas), viewport)({ x: 114, y: 114, z: 114 });
      let pin = pins(app.canvas).find(
        (pin: { componentId: string }) => pin.componentId === "gate",
      )!;
      let distance = Math.hypot(body.x - pin.x, body.y - pin.y);
      for (
        let attempt = 0;
        attempt < 30 && (distance >= radius || distance <= preciseRadius);
        attempt++
      ) {
        key(app.canvas, distance >= radius ? "-" : "+");
        body = createSpatialProjector(camera(app.canvas), viewport)({ x: 114, y: 114, z: 114 });
        pin = pins(app.canvas).find((pin: { componentId: string }) => pin.componentId === "gate")!;
        distance = Math.hypot(body.x - pin.x, body.y - pin.y);
      }
      expect(distance).toBeGreaterThan(preciseRadius);
      expect(distance).toBeLessThan(radius);
      pointer(app.canvas, "pointerdown", body, { pointerType });
      await flush();
      expect(app.canvas.dataset.spatialDragState).toBe("pending");
      pointer(app.canvas, "pointerup", body, { pointerType });
      await flush();
      expect(app.onSelectPart).toHaveBeenCalledExactlyOnceWith("gate");
      expect(app.canvas.dataset.spatialWireOrigin).toBe("");
      expect(app.onMoveParts).not.toHaveBeenCalled();
      // An intentional click directly on that same pin still starts wiring.
      pointer(app.canvas, "pointerdown", pin, { pointerType });
      pointer(app.canvas, "pointerup", pin, { pointerType });
      await flush();
      expect(app.canvas.dataset.spatialWireOrigin).toBe(
        JSON.stringify({ componentId: "gate", pinId: "y" }),
      );
    },
  );

  it.each(["en", "pt-BR"] as const)(
    "communicates a rejected nonzero %s commit while clicks and cancellations remain quiet",
    async (locale) => {
      const app = await setup({ reject: true, locale });
      const { end } = await startDrag(app);
      pointer(app.canvas, "pointerup", end);
      await flush();
      expect(app.setStatus).toHaveBeenCalledExactlyOnceWith(
        locale === "en"
          ? "The part changed or is locked. Select it and try again."
          : "A peça mudou ou está bloqueada. Selecione-a e tente novamente.",
      );
      expect(rendered!.container.textContent).toContain(app.setStatus.mock.calls[0]![0]);
      app.setStatus.mockClear();
      const point = dragPoints(app.canvas).start;
      pointer(app.canvas, "pointerdown", point);
      pointer(app.canvas, "pointerup", point);
      const again = await startDrag(app);
      key(app.canvas, "Escape");
      pointer(app.canvas, "pointerup", again.end);
      expect(app.setStatus).not.toHaveBeenCalled();
    },
  );
});
