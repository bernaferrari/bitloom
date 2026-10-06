import { createSignal } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CircuitLayer, YWire } from "@signal-foundry/collab";
import type { Scene } from "@signal-foundry/renderer";
import {
  SpatialCanvasRenderer,
  createSpatialProjector,
  type SpatialCamera,
} from "@signal-foundry/renderer/spatial";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { SpatialWorkspace } from "./SpatialWorkspace";
import type { SpatialPartMove } from "./studioSpatialActions";

let rendered: RenderedSolid | undefined;
let frameId = 0;
const frames = new Map<number, FrameRequestCallback>();
const requestFrame = vi.fn((callback: FrameRequestCallback) => {
  const id = ++frameId;
  frames.set(id, callback);
  return id;
});
const cancelFrame = vi.fn((id: number) => {
  frames.delete(id);
});
beforeEach(() => {
  frames.clear();
  frameId = 0;
  vi.stubGlobal("requestAnimationFrame", requestFrame);
  vi.stubGlobal("cancelAnimationFrame", cancelFrame);
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  // Picking, camera, projection and scene updates are real. Painting is
  // separately tested by the renderer and jsdom supplies no graphics context.
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    {} as CanvasRenderingContext2D,
  );
  vi.spyOn(SpatialCanvasRenderer.prototype, "render").mockImplementation(() => {});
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
  vi.spyOn(HTMLCanvasElement.prototype, "clientWidth", "get").mockReturnValue(800);
  vi.spyOn(HTMLCanvasElement.prototype, "clientHeight", "get").mockReturnValue(600);
});
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  frames.clear();
});
function circuit(): Scene {
  return {
    gridSize: 8,
    components: [
      {
        id: "input",
        typeId: "C-INPUT",
        label: "A",
        x: 0,
        y: 0,
        width: 60,
        height: 50,
        layerId: "L0",
        value: "1",
        pins: [{ id: "y", name: "Y", dir: "out", x: 60, y: 25, value: "1", bitWidth: 1 }],
      },
      {
        id: "output",
        typeId: "C-OUTPUT",
        label: "Q",
        x: 180,
        y: 0,
        width: 60,
        height: 50,
        layerId: "L0",
        pins: [{ id: "a", name: "A", dir: "in", x: 180, y: 25, value: "X", bitWidth: 8 }],
      },
    ],
    wires: [
      {
        id: "wire",
        label: "DATA",
        layerId: "L0",
        bitWidth: 8,
        value: "Z",
        points: [
          { x: 60, y: 25 },
          { x: 180, y: 25 },
        ],
      },
    ],
  };
}
async function setup(locale: "en" | "pt-BR" = "en", readonly = false) {
  const [state, setState] = createSignal({
    active: true,
    mode: "3d" as "3d" | "2.5d",
    placing: false,
    canMutate: !readonly,
  });
  const [scene, setScene] = createSignal(circuit());
  const [layers, setLayers] = createSignal<CircuitLayer[]>([
    { id: "L0", name: "Logic", z: 0, visible: true, locked: false },
  ]);
  const callbacks = {
    onSelectPart: vi.fn(),
    onSelectWire: vi.fn(),
    onClearSelection: vi.fn(),
    onToggleInput: vi.fn(),
    onInspectPart: vi.fn(),
    onConnectPins: vi.fn(() => true),
    onMoveParts: vi.fn((_moves: readonly SpatialPartMove[]) => true),
    onCanMovePart: vi.fn(() => true),
    onPlacePart: vi.fn(() => true),
    onReturnTo2d: vi.fn(),
    onRunSimulation: vi.fn(),
    setStatus: vi.fn(),
  };
  const pick = vi.spyOn(SpatialCanvasRenderer.prototype, "pick");
  const setRendererScene = vi.spyOn(SpatialCanvasRenderer.prototype, "setScene");
  const bubbled = vi.fn();
  rendered = renderSolid(() => (
    <div onPointerMove={bubbled}>
      <SpatialWorkspace
        active={state().active}
        mode={state().mode}
        placing={state().placing}
        canMutate={state().canMutate}
        locale={locale}
        getScene={scene}
        layers={layers}
        activeLayerId="L0"
        revisionKey={() => JSON.stringify(scene())}
        wires={() =>
          [
            {
              id: "wire",
              points: [],
              start: { componentId: "input", pinId: "y", role: "source" },
              end: { componentId: "output", pinId: "a", role: "target" },
            },
          ] as YWire[]
        }
        {...callbacks}
      />
    </div>
  ));
  await flush();
  await flushFrames();
  const container = rendered.container,
    canvas = container.querySelector("canvas")!;
  return {
    ...callbacks,
    canvas,
    container,
    state,
    setState,
    scene,
    setScene,
    layers,
    setLayers,
    pick,
    setRendererScene,
    bubbled,
    dispose: () => {
      rendered?.dispose();
      rendered = undefined;
    },
  };
}
async function flush() {
  await Promise.resolve();
  await Promise.resolve();
}
async function flushFrames() {
  const queued = [...frames.entries()];
  for (const [id, callback] of queued) {
    if (!frames.has(id)) continue;
    frames.delete(id);
    callback(0);
  }
  await flush();
}
function pins(
  canvas: HTMLCanvasElement,
): { componentId: string; pinId: string; x: number; y: number }[] {
  return JSON.parse(canvas.dataset.spatialPinPositions!);
}
function camera(canvas: HTMLCanvasElement): SpatialCamera {
  return JSON.parse(canvas.dataset.spatialCamera!);
}
function pointer(
  canvas: HTMLCanvasElement,
  type: string,
  point: { x: number; y: number },
  options: Partial<PointerEventInit> = {},
) {
  const event = new PointerEvent(type, {
    bubbles: true,
    cancelable: true,
    pointerId: 1,
    pointerType: "mouse",
    button: 0,
    clientX: point.x + 20,
    clientY: point.y + 30,
    ...options,
  });
  canvas.dispatchEvent(event);
  return event;
}
function key(canvas: HTMLCanvasElement, value: string) {
  canvas.dispatchEvent(
    new KeyboardEvent("keydown", { key: value, bubbles: true, cancelable: true }),
  );
}
function tooltip(app: Awaited<ReturnType<typeof setup>>) {
  return app.container.querySelector<HTMLElement>('[role="tooltip"]');
}
async function hoverPin(app: Awaited<ReturnType<typeof setup>>, id = "input") {
  const pin = pins(app.canvas).find((pin) => pin.componentId === id)!;
  pointer(app.canvas, "pointermove", pin);
  await flushFrames();
  return pin;
}
function expectPassive(app: Awaited<ReturnType<typeof setup>>) {
  expect(app.onSelectPart).not.toHaveBeenCalled();
  expect(app.onSelectWire).not.toHaveBeenCalled();
  expect(app.onConnectPins).not.toHaveBeenCalled();
  expect(app.onMoveParts).not.toHaveBeenCalled();
  expect(app.onToggleInput).not.toHaveBeenCalled();
  expect(app.onPlacePart).not.toHaveBeenCalled();
  expect(app.setStatus).not.toHaveBeenCalled();
}

describe("SpatialWorkspace projected hover", () => {
  it.each(["en", "pt-BR"] as const)(
    "reads the actual projected pin and localized signal in %s without changing selection or the circuit",
    async (locale) => {
      const app = await setup(locale),
        original = JSON.stringify(app.scene()),
        initialCamera = camera(app.canvas);
      const pin = await hoverPin(app);
      expect(app.pick).toHaveBeenLastCalledWith({ x: pin.x, y: pin.y }, 6);
      expect(tooltip(app)?.textContent).toContain("A · Y");
      expect(tooltip(app)?.textContent).toContain(
        locale === "en" ? "Output · 1-bit · High (1)" : "Saída · 1-bit · Alto (1)",
      );
      expect(app.canvas.style.getPropertyValue("--cs-spatial-cursor")).toBe("crosshair");
      expect(app.canvas.getAttribute("aria-describedby")?.split(" ")).toContain(tooltip(app)!.id);
      const graphics = app.setRendererScene.mock.calls
        .at(-1)![0]
        .components.find((part) => part.id === "input")!;
      expect(graphics.hovered).toBe(true);
      expect(graphics.pins?.[0]?.magnet).toBe(true);
      expect(JSON.stringify(app.scene())).toBe(original);
      expect(camera(app.canvas)).toEqual(initialCamera);
      expectPassive(app);
    },
  );

  it("coalesces mouse movement to one real pick and uses the latest projected target", async () => {
    const app = await setup(),
      first = pins(app.canvas).find((pin) => pin.componentId === "input")!,
      last = pins(app.canvas).find((pin) => pin.componentId === "output")!;
    const requested = requestFrame.mock.calls.length;
    pointer(app.canvas, "pointermove", first);
    pointer(app.canvas, "pointermove", { x: 20, y: 540 });
    const event = pointer(app.canvas, "pointermove", last);
    expect(requestFrame).toHaveBeenCalledTimes(requested + 1);
    expect(app.pick).not.toHaveBeenCalled();
    expect(tooltip(app)).toBeNull();
    expect(event.defaultPrevented).toBe(false);
    expect(app.bubbled).toHaveBeenCalledTimes(3);
    await flushFrames();
    expect(app.pick).toHaveBeenCalledExactlyOnceWith({ x: last.x, y: last.y }, 6);
    expect(tooltip(app)?.textContent).toContain("Q · A");
    expect(tooltip(app)?.textContent).toContain("Input · 8-bit · Unknown (X)");
    expectPassive(app);
  });

  it("reads a projected wire's actual bus width and high impedance value", async () => {
    const app = await setup("pt-BR");
    const point = createSpatialProjector(camera(app.canvas), { width: 800, height: 600 })({
      x: 120,
      y: 25,
      z: 14,
    });
    pointer(app.canvas, "pointermove", point);
    await flushFrames();
    expect(tooltip(app)?.textContent).toContain("DATA");
    expect(tooltip(app)?.textContent).toContain("8-bit · Alta impedância (Z)");
    expect(app.canvas.style.getPropertyValue("--cs-spatial-cursor")).toBe("pointer");
    expectPassive(app);
  });

  it("clears visible and queued hover on pointer leave without a delayed tooltip returning", async () => {
    const app = await setup(),
      pin = await hoverPin(app);
    expect(tooltip(app)).not.toBeNull();
    pointer(app.canvas, "pointermove", pin);
    const queuedHover = frameId;
    pointer(app.canvas, "pointerleave", pin);
    expect(cancelFrame).toHaveBeenCalledWith(queuedHover);
    await flushFrames();
    await flushFrames();
    expect(tooltip(app)).toBeNull();
    expect(app.canvas.dataset.spatialHover).toBe("");
    expectPassive(app);
  });

  it("lets the pointer enter a signal tooltip and dismisses it before leaving the view", async () => {
    const app = await setup();
    const pin = await hoverPin(app);
    const bubble = tooltip(app)!;
    pointer(app.canvas, "pointermove", { x: pin.x + 14, y: pin.y + 18 });
    await flushFrames();
    expect(tooltip(app)).toBe(bubble);
    pointer(app.canvas, "pointerleave", pin, { relatedTarget: bubble });
    bubble.dispatchEvent(new PointerEvent("pointerenter", { pointerType: "mouse" }));
    expect(tooltip(app)).toBe(bubble);
    key(app.canvas, "Escape");
    await flush();
    expect(tooltip(app)).toBeNull();
    expect(app.onReturnTo2d).not.toHaveBeenCalled();
    key(app.canvas, "Escape");
    expect(app.onReturnTo2d).toHaveBeenCalledOnce();
    expectPassive(app);
  });

  it("clears placement-entry hover and does not restore it after returning to selection", async () => {
    const app = await setup(),
      pin = await hoverPin(app);
    app.setState({ ...app.state(), placing: true });
    await flush();
    expect(tooltip(app)).toBeNull();
    expect(app.canvas.dataset.spatialHover).toBe("");
    pointer(app.canvas, "pointermove", pin);
    await flushFrames();
    app.setState({ ...app.state(), placing: false });
    await flush();
    await flushFrames();
    expect(tooltip(app)).toBeNull();
    expect(app.canvas.dataset.spatialHover).toBe("");
    await hoverPin(app);
    expect(tooltip(app)?.textContent).toContain("A · Y");
    expectPassive(app);
  });

  it("clears keyboard zoom hover and any queued pointer frame", async () => {
    const app = await setup(),
      pin = await hoverPin(app),
      originalCamera = camera(app.canvas);
    pointer(app.canvas, "pointermove", pin);
    const queuedHover = frameId;
    key(app.canvas, "+");
    await flush();
    await flushFrames();
    expect(cancelFrame).toHaveBeenCalledWith(queuedHover);
    expect(camera(app.canvas)).not.toEqual(originalCamera);
    expect(tooltip(app)).toBeNull();
    expect(app.canvas.dataset.spatialHover).toBe("");
    expectPassive(app);
  });

  it("updates a stationary hover as simulation values change, then clears it when geometry moves", async () => {
    const app = await setup(),
      pin = await hoverPin(app),
      hit = app.canvas.dataset.spatialHover,
      initialCamera = camera(app.canvas);
    app.setScene({
      ...app.scene(),
      components: app
        .scene()
        .components.map((part) =>
          part.id === "input"
            ? { ...part, value: "0", pins: part.pins?.map((pin) => ({ ...pin, value: "0" })) }
            : part,
        ),
    });
    await flush();
    expect(tooltip(app)?.textContent).toContain("Low (0)");
    expect(tooltip(app)?.textContent).not.toContain("High (1)");
    expect(app.canvas.dataset.spatialHover).toBe(hit);
    expect(camera(app.canvas)).toEqual(initialCamera);
    app.setScene({
      ...app.scene(),
      components: app
        .scene()
        .components.map((part) =>
          part.id === "input"
            ? { ...part, x: 40, pins: part.pins?.map((pin) => ({ ...pin, x: pin.x + 40 })) }
            : part,
        ),
    });
    await flush();
    await flushFrames();
    expect(tooltip(app)).toBeNull();
    expect(app.canvas.dataset.spatialHover).toBe("");
    expect(pins(app.canvas).find((entry) => entry.componentId === "input")).not.toEqual(pin);
    expectPassive(app);
  });

  it("clears a hit when its floor becomes hidden and keeps it cleared when the floor returns", async () => {
    const app = await setup();
    await hoverPin(app);
    app.setLayers(app.layers().map((layer) => ({ ...layer, visible: false })));
    await flush();
    await flushFrames();
    expect(tooltip(app)).toBeNull();
    expect(app.canvas.dataset.spatialHover).toBe("");
    expect(pins(app.canvas)).toEqual([]);
    app.setLayers(app.layers().map((layer) => ({ ...layer, visible: true })));
    await flush();
    await flushFrames();
    expect(tooltip(app)).toBeNull();
    expect(pins(app.canvas)).toHaveLength(2);
    expectPassive(app);
  });

  it("does not schedule hover for touch or let a queued mouse hover appear during a gesture", async () => {
    const app = await setup(),
      pin = pins(app.canvas)[0]!;
    pointer(app.canvas, "pointermove", pin, { pointerType: "touch" });
    expect(frames.size).toBe(0);
    expect(app.pick).not.toHaveBeenCalled();
    pointer(app.canvas, "pointermove", pin);
    const queuedHover = frameId;
    pointer(app.canvas, "pointerdown", pin);
    await flushFrames();
    expect(cancelFrame).toHaveBeenCalledWith(queuedHover);
    expect(tooltip(app)).toBeNull();
    pointer(app.canvas, "pointercancel", pin);
    await flush();
    expect(app.onConnectPins).not.toHaveBeenCalled();
    expect(app.onMoveParts).not.toHaveBeenCalled();
  });

  it("offers readonly input inspection and never toggles or connects from a double-click", async () => {
    const app = await setup("en", true);
    const body = createSpatialProjector(camera(app.canvas), { width: 800, height: 600 })({
      x: 30,
      y: 25,
      z: 14,
    });
    pointer(app.canvas, "pointermove", body);
    await flushFrames();
    expect(tooltip(app)?.textContent).toContain("double-click to inspect");
    expect(tooltip(app)?.textContent).not.toContain("Drag to move");
    expect(app.canvas.style.getPropertyValue("--cs-spatial-cursor")).toBe("pointer");
    app.canvas.dispatchEvent(
      new MouseEvent("dblclick", {
        bubbles: true,
        cancelable: true,
        clientX: body.x + 20,
        clientY: body.y + 30,
      }),
    );
    expect(app.onInspectPart).toHaveBeenCalledExactlyOnceWith("input");
    expect(app.onSelectPart).toHaveBeenCalledExactlyOnceWith("input");
    expect(app.onToggleInput).not.toHaveBeenCalled();
    expect(app.onConnectPins).not.toHaveBeenCalled();
    expect(app.onMoveParts).not.toHaveBeenCalled();
  });

  it("cancels pending hover work when the workspace is disposed", async () => {
    const app = await setup(),
      pin = pins(app.canvas)[0]!;
    pointer(app.canvas, "pointermove", pin);
    const queuedHover = frameId;
    app.dispose();
    await flushFrames();
    expect(cancelFrame).toHaveBeenCalledWith(queuedHover);
    expect(frames.size).toBe(0);
    expect(app.pick).not.toHaveBeenCalled();
    expectPassive(app);
  });
});
