import { createSignal } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Scene } from "@signal-foundry/renderer";
import type { CircuitLayer } from "@signal-foundry/collab";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import {
  SpatialWorkspace,
  type SpatialPlacementResolver,
  type SpatialWorkspaceProps,
} from "./SpatialWorkspace";
import { createStudioSpatialActions, studioSpatialActionPorts } from "./studioSpatialActions";
import { componentWorldPins } from "./document/componentGeometry";
import type { YComponent } from "@signal-foundry/collab";

let rendered: RenderedSolid | undefined;
const frames = vi.fn(() => 1);
const cancelFrame = vi.fn();
const disconnect = vi.fn();
beforeEach(() => {
  vi.stubGlobal("requestAnimationFrame", frames);
  vi.stubGlobal("cancelAnimationFrame", cancelFrame);
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect = disconnect;
    },
  );
  // Exercise the real camera, scene, picking and inverse projection. Painting is
  // independently covered by the renderer; a DOM test has no graphics context.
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
  vi.clearAllMocks();
  Reflect.deleteProperty(document, "elementFromPoint");
});
const layers: CircuitLayer[] = [{ id: "L0", name: "Logic", z: 0, visible: true, locked: false }];
function circuit(): Scene {
  return {
    gridSize: 8,
    components: [
      {
        id: "input",
        typeId: "C-INPUT",
        x: 0,
        y: 0,
        width: 48,
        height: 40,
        label: "A",
        selected: true,
        pins: [{ id: "y", dir: "out", x: 48, y: 20, value: "1" }],
      },
      {
        id: "output",
        typeId: "C-OUTPUT",
        x: 180,
        y: 0,
        width: 48,
        height: 40,
        label: "Q",
        pins: [{ id: "a", dir: "in", x: 180, y: 20, value: "1" }],
      },
    ],
    wires: [],
  };
}
async function setup(
  overrides: Partial<SpatialWorkspaceProps> = {},
  ancestorKey?: (event: KeyboardEvent) => void,
) {
  const [state, setState] = createSignal({
    active: true,
    mode: "3d" as "3d" | "2.5d",
    canMutate: true,
    placing: false,
  });
  const callbacks = {
    onSelectPart: vi.fn(),
    onSelectWire: vi.fn(),
    onClearSelection: vi.fn(),
    onToggleInput: vi.fn(),
    onInspectPart: vi.fn(),
    onConnectPins: vi.fn(() => true),
    onPlacePart: vi.fn(() => true),
    onReturnTo2d: vi.fn(),
    onRunSimulation: vi.fn(),
    setStatus: vi.fn(),
  };
  const [scene, setScene] = createSignal(circuit());
  const [revision, setRevision] = createSignal(0);
  const props: SpatialWorkspaceProps = {
    active: true,
    mode: "3d",
    locale: "en",
    getScene: scene,
    wires: () => [],
    layers: () => layers,
    revisionKey: () => String(revision()),
    canMutate: true,
    activeLayerId: "L0",
    ...callbacks,
    ...overrides,
  };
  rendered = renderSolid(() => (
    <div onKeyDown={(event) => ancestorKey?.(event)}>
      <SpatialWorkspace
        {...props}
        active={state().active}
        mode={state().mode}
        canMutate={state().canMutate}
        placing={state().placing}
      />
    </div>
  ));
  await flush();
  const canvas = rendered.container.querySelector("canvas")!;
  return { ...callbacks, canvas, state, setState, setScene, setRevision };
}
async function flush() {
  await Promise.resolve();
  await Promise.resolve();
}
function pins(
  canvas: HTMLCanvasElement,
): { componentId: string; pinId: string; x: number; y: number }[] {
  return JSON.parse(canvas.dataset.spatialPinPositions!);
}
function camera(canvas: HTMLCanvasElement) {
  return JSON.parse(canvas.dataset.spatialCamera!);
}
function pointer(
  canvas: HTMLCanvasElement,
  type: string,
  point: { x: number; y: number },
  pointerId = 1,
  pointerType = "mouse",
) {
  canvas.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerId,
      pointerType,
      clientX: point.x + 20,
      clientY: point.y + 30,
      button: 0,
    }),
  );
}
function click(canvas: HTMLCanvasElement, point: { x: number; y: number }) {
  pointer(canvas, "pointerdown", point);
  pointer(canvas, "pointerup", point);
}
function key(canvas: HTMLCanvasElement, value: string) {
  canvas.dispatchEvent(
    new KeyboardEvent("keydown", { bubbles: true, cancelable: true, key: value }),
  );
}

describe("SpatialWorkspace real interaction lifecycle", () => {
  it("keeps a pin origin through the real selection bridge and finishes the reverse connection", async () => {
    const parts = [
      { id: "input", typeId: "C-INPUT", label: "A", x: 0, y: 0, rotation: 0 },
      { id: "output", typeId: "C-OUTPUT", label: "Y", x: 180, y: 0, rotation: 0 },
    ] as YComponent[];
    const setSelectedIds = vi.fn(),
      setSelectedWireIds = vi.fn(),
      setSelectedGroupId = vi.fn();
    const setWireOriginValue = vi.fn(),
      clearWireOriginAndGesture = vi.fn(),
      refresh = vi.fn();
    const finishWire = vi.fn(() => true);
    const actions = createStudioSpatialActions(
      studioSpatialActionPorts(
        {
          localeId: () => "en",
          getCollaborationController: () => ({ canMutate: () => true }),
          components: () => parts,
          pinWorld: (part: YComponent) => componentWorldPins(part, {}),
          activeLayerId: () => "L0",
          circuitLayers: () => layers,
          setSelectedIds,
          setSelectedWireIds,
          setSelectedGroupId,
          setWireOriginValue,
          clearWireOriginAndGesture,
          refresh,
          setWireActive: vi.fn(),
          setWireDraft: vi.fn(),
          setWirePreviewPts: vi.fn(),
          setMagnet: vi.fn(),
          setDrag: vi.fn(),
          endGestureUndoCapture: vi.fn(),
        },
        () => true,
        finishWire,
        10,
      ),
    );
    const connect = vi.fn(actions.connectPins);
    const app = await setup({ onSelectPart: actions.selectPart, onConnectPins: connect });
    const receiving = pins(app.canvas).find((pin) => pin.componentId === "output")!;
    const driving = pins(app.canvas).find((pin) => pin.componentId === "input")!;
    click(app.canvas, receiving);
    await flush();
    expect(app.canvas.dataset.spatialWireOrigin).toBe(
      JSON.stringify({ componentId: "output", pinId: "a" }),
    );
    expect(setSelectedIds).toHaveBeenLastCalledWith(["output"]);
    expect(setSelectedWireIds).toHaveBeenLastCalledWith([]);
    expect(setSelectedGroupId).toHaveBeenLastCalledWith(null);
    click(app.canvas, driving);
    await flush();
    expect(connect).toHaveBeenCalledWith(
      { componentId: "output", pinId: "a" },
      { componentId: "input", pinId: "y" },
    );
    expect(setWireOriginValue).toHaveBeenCalledWith(
      expect.objectContaining({ compId: "output", pinId: "a", dir: "in" }),
    );
    expect(finishWire).toHaveBeenCalledWith(
      expect.objectContaining({ compId: "input", pinId: "y", dir: "out" }),
    );
    expect(clearWireOriginAndGesture).toHaveBeenCalledOnce();
    expect(app.canvas.dataset.spatialWireOrigin).toBe("");
    expect(refresh).toHaveBeenCalledTimes(3);
  });

  it("connects receiving-to-driving pins in the imported orthographic circuit", async () => {
    vi.mocked(HTMLCanvasElement.prototype.getBoundingClientRect).mockReturnValue({
      x: 0,
      y: 52,
      left: 0,
      top: 52,
      right: 1136,
      bottom: 900,
      width: 1136,
      height: 848,
      toJSON() {},
    });
    const app = await setup();
    app.setScene({
      gridSize: 8,
      components: [
        {
          id: "source",
          typeId: "C-INPUT",
          x: 180,
          y: 200,
          width: 28,
          height: 28,
          label: "A",
          pins: [{ id: "y", dir: "out", x: 208, y: 214, value: "0" }],
        },
        {
          id: "sink",
          typeId: "C-OUTPUT",
          x: 480,
          y: 200,
          width: 28,
          height: 28,
          label: "Y",
          pins: [{ id: "a", dir: "in", x: 480, y: 214, value: "X" }],
        },
      ],
      wires: [],
    });
    app.setState({ ...app.state(), mode: "2.5d" });
    app.setRevision(1);
    await flush();
    const projected = pins(app.canvas);
    for (const id of ["sink", "source"]) {
      const pin = projected.find((pin) => pin.componentId === id)!;
      for (const type of ["pointerdown", "pointerup"])
        app.canvas.dispatchEvent(
          new PointerEvent(type, {
            bubbles: true,
            cancelable: true,
            pointerId: 1,
            pointerType: "mouse",
            button: 0,
            clientX: pin.x,
            clientY: pin.y + 52,
          }),
        );
      await flush();
    }
    expect(app.onConnectPins).toHaveBeenCalledWith(
      { componentId: "sink", pinId: "a" },
      { componentId: "source", pinId: "y" },
    );
    expect(app.onSelectPart.mock.calls).toEqual([["sink"], ["source"]]);
    expect(app.canvas.dataset.spatialLastHit).toBe(
      JSON.stringify({ kind: "pin", componentId: "source", pinId: "y" }),
    );
    expect(app.canvas.dataset.spatialWireOrigin).toBe("");
    expect(app.canvas.dataset.spatialCanMutate).toBe("true");
  });

  it("opens the parts library and switches placement floors without hiding the document", async () => {
    const onOpenParts = vi.fn(),
      onActiveLayerChange = vi.fn();
    await setup({
      onOpenParts,
      onActiveLayerChange,
      layers: () => [
        ...layers,
        { id: "L1", name: "Control", z: 1, visible: true, locked: false },
        { id: "L2", name: "Hidden", z: 2, visible: false, locked: false },
      ],
    });
    rendered!.container.querySelector<HTMLButtonElement>("[data-spatial-open-parts]")!.click();
    expect(onOpenParts).toHaveBeenCalledOnce();
    const select = rendered!.container.querySelector<HTMLSelectElement>(
      "[data-spatial-layer-select]",
    )!;
    expect(select.getAttribute("aria-label")).toBe("Placement layer");
    expect(select.value).toBe("L0");
    expect(select.options[2]!.disabled).toBe(true);
    select.value = "L1";
    select.dispatchEvent(new Event("change", { bubbles: true }));
    expect(onActiveLayerChange).toHaveBeenCalledWith("L1");
  });

  it("retains the selected native floor when document refresh clones the layer records", async () => {
    const [currentLayers, setLayers] = createSignal<CircuitLayer[]>([
      ...layers,
      { id: "L1", name: "Control", z: 100, visible: true, locked: false },
    ]);
    await setup({ layers: currentLayers, activeLayerId: "L1", onActiveLayerChange: vi.fn() });
    const select = rendered!.container.querySelector<HTMLSelectElement>(
      "[data-spatial-layer-select]",
    )!;
    expect(select.value).toBe("L1");
    setLayers(currentLayers().map((layer) => ({ ...layer })));
    await flush();
    expect(select.value).toBe("L1");
    setLayers([...currentLayers()].reverse());
    await flush();
    expect(select.value).toBe("L1");
  });

  it("lets an external palette drag reach window listeners while isolating its own camera gestures", async () => {
    const app = await setup();
    const moves = vi.fn(),
      releases = vi.fn(),
      cancels = vi.fn();
    window.addEventListener("pointermove", moves);
    window.addEventListener("pointerup", releases);
    window.addEventListener("pointercancel", cancels);
    try {
      const before = camera(app.canvas);
      pointer(app.canvas, "pointermove", { x: 440, y: 310 });
      pointer(app.canvas, "pointerup", { x: 440, y: 310 });
      pointer(app.canvas, "pointercancel", { x: 440, y: 310 });
      expect(moves).toHaveBeenCalledOnce();
      expect(releases).toHaveBeenCalledOnce();
      expect(cancels).toHaveBeenCalledOnce();
      expect(camera(app.canvas)).toEqual(before);
      expect(app.onSelectPart).not.toHaveBeenCalled();
      pointer(app.canvas, "pointerdown", { x: 440, y: 310 });
      pointer(app.canvas, "pointermove", { x: 490, y: 350 });
      pointer(app.canvas, "pointerup", { x: 490, y: 350 });
      expect(moves).toHaveBeenCalledOnce();
      expect(releases).toHaveBeenCalledOnce();
      expect(camera(app.canvas)).not.toEqual(before);
    } finally {
      window.removeEventListener("pointermove", moves);
      window.removeEventListener("pointerup", releases);
      window.removeEventListener("pointercancel", cancels);
    }
  });

  it("registers live placement projection and rejects chrome, out-of-bounds and inactive drops", async () => {
    const registered = vi.fn<(resolver: SpatialPlacementResolver | null) => void>();
    const app = await setup({
      onRegisterPlacement: registered,
      activeLayerId: "L1",
      layers: () => [
        ...layers,
        { id: "L1", name: "Control", z: 100, visible: true, locked: false },
      ],
    });
    const resolve = registered.mock.calls[0]![0]!;
    const point = { x: 420, y: 330 };
    const at = resolve(point)!;
    expect(Number.isFinite(at.x) && Number.isFinite(at.y)).toBe(true);
    // At the viewport center, the camera ray meets the elevated plane to the
    // side of the target rather than placing on the underlying Logic floor.
    expect(at.y).not.toBeCloseTo(camera(app.canvas).target.y);
    expect(resolve({ x: 0, y: 0 })).toBeNull();
    const element = vi.fn(() => app.canvas as Element);
    Object.defineProperty(document, "elementFromPoint", { configurable: true, value: element });
    expect(resolve(point)).toEqual(at);
    element.mockReturnValue(rendered!.container.querySelector("button")!);
    expect(resolve(point)).toBeNull();
    element.mockReturnValue(app.canvas);
    app.setState({ ...app.state(), canMutate: false });
    await flush();
    expect(resolve(point)).toBeNull();
    app.setState({ ...app.state(), canMutate: true, active: false });
    await flush();
    expect(resolve(point)).toBeNull();
    rendered!.dispose();
    rendered = undefined;
    expect(registered).toHaveBeenLastCalledWith(null);
    expect(resolve(point)).toBeNull();
  });

  it("picks actual projected pins, retains a refused origin and cancels before returning to2D", async () => {
    const app = await setup();
    const source = pins(app.canvas).find((pin) => pin.componentId === "input")!;
    const target = pins(app.canvas).find((pin) => pin.componentId === "output")!;
    expect(source.x).toBeGreaterThan(0);
    expect(app.canvas.getAttribute("aria-describedby")).toBeTruthy();
    expect(document.activeElement).toBe(app.canvas);
    app.onConnectPins.mockReturnValueOnce(false);
    click(app.canvas, source);
    await flush();
    click(app.canvas, target);
    await flush();
    expect(app.onConnectPins).toHaveBeenLastCalledWith(
      { componentId: "input", pinId: "y" },
      { componentId: "output", pinId: "a" },
    );
    expect(rendered!.container.textContent).toContain("Connection refused");
    click(app.canvas, target);
    await flush();
    expect(app.onConnectPins).toHaveBeenCalledTimes(2);
    expect(rendered!.container.textContent).not.toContain("Cancel wire");
    click(app.canvas, source);
    key(app.canvas, "Escape");
    expect(app.onReturnTo2d).not.toHaveBeenCalled();
    key(app.canvas, "Escape");
    expect(app.onReturnTo2d).toHaveBeenCalledOnce();
  });

  it("orbits and pans without selecting, retains each camera and pauses while inactive", async () => {
    const app = await setup();
    const start = camera(app.canvas);
    pointer(app.canvas, "pointerdown", { x: 400, y: 350 });
    pointer(app.canvas, "pointermove", { x: 460, y: 380 });
    pointer(app.canvas, "pointerup", { x: 460, y: 380 });
    key(app.canvas, "+");
    const perspective = camera(app.canvas);
    expect(perspective.yaw).not.toBe(start.yaw);
    expect(app.onSelectPart).not.toHaveBeenCalled();
    expect(app.onClearSelection).not.toHaveBeenCalled();
    app.setState({ ...app.state(), mode: "2.5d" });
    await flush();
    const ortho = camera(app.canvas);
    key(app.canvas, "ArrowRight");
    expect(camera(app.canvas).target).not.toEqual(ortho.target);
    const retainedOrtho = camera(app.canvas);
    app.setState({ ...app.state(), active: false });
    await flush();
    const requested = frames.mock.calls.length;
    key(app.canvas, "ArrowLeft");
    pointer(app.canvas, "pointerdown", { x: 20, y: 20 });
    await flush();
    expect(frames.mock.calls.length).toBe(requested);
    expect(app.canvas.tabIndex).toBe(-1);
    app.setState({ ...app.state(), active: true, mode: "3d" });
    await flush();
    expect(camera(app.canvas)).toEqual(perspective);
    app.setState({ ...app.state(), mode: "2.5d" });
    await flush();
    expect(camera(app.canvas)).toEqual(retainedOrtho);
  });

  it("places through the active plane, guards readonly mutations, and permits simulation and navigation", async () => {
    const app = await setup();
    app.setState({ ...app.state(), placing: true });
    await flush();
    click(app.canvas, { x: 400, y: 300 });
    expect(app.onPlacePart).toHaveBeenCalledWith({ x: expect.any(Number), y: expect.any(Number) });
    expect(Object.values(app.onPlacePart.mock.calls[0]![0]).every(Number.isFinite)).toBe(true);
    app.setState({ ...app.state(), canMutate: false });
    await flush();
    click(app.canvas, { x: 400, y: 300 });
    expect(app.onPlacePart).toHaveBeenCalledOnce();
    app.setState({ ...app.state(), placing: false });
    await flush();
    click(app.canvas, pins(app.canvas)[0]!);
    key(app.canvas, " ");
    expect(app.onSelectPart).toHaveBeenCalledWith("input");
    expect(app.onConnectPins).not.toHaveBeenCalled();
    expect(app.onToggleInput).not.toHaveBeenCalled();
    rendered!.container.querySelector<HTMLButtonElement>('[aria-label="Run simulation"]')!.click();
    expect(app.onRunSimulation).toHaveBeenCalledOnce();
    key(app.canvas, "Enter");
    expect(app.onInspectPart).toHaveBeenCalledWith("input");
  });

  it("refreshes changed scenes after the document turn and cleans resize/renderer resources", async () => {
    const app = await setup();
    const scene = circuit();
    scene.components.push({
      id: "not",
      typeId: "C-NOT",
      x: 300,
      y: 0,
      width: 48,
      height: 40,
      label: "Invert",
    });
    app.setScene(scene);
    app.setRevision(1);
    await flush();
    expect(app.canvas.dataset.spatialComponentCount).toBe("3");
    expect(app.canvas.dataset.spatialWireCount).toBe("0");
    expect(app.canvas.dataset.spatialPinsTruncated).toBe("false");
    rendered!.dispose();
    rendered = undefined;
    expect(disconnect).toHaveBeenCalledOnce();
    expect(cancelFrame).toHaveBeenCalled();
    const requested = frames.mock.calls.length;
    app.setRevision(2);
    await flush();
    expect(frames.mock.calls.length).toBe(requested);
  });

  it("keeps document shortcuts available while camera keys stay isolated from2D gestures", async () => {
    const documentKeys = vi.fn();
    const app = await setup({}, documentKeys);
    const before = camera(app.canvas);
    key(app.canvas, "ArrowLeft");
    expect(camera(app.canvas).yaw).not.toBe(before.yaw);
    expect(documentKeys).not.toHaveBeenCalled();
    const after = camera(app.canvas);
    app.canvas.dispatchEvent(
      new KeyboardEvent("keydown", { bubbles: true, cancelable: true, key: "z", ctrlKey: true }),
    );
    expect(documentKeys).toHaveBeenCalledOnce();
    expect(camera(app.canvas)).toEqual(after);
    rendered!.container
      .querySelector<HTMLButtonElement>('[aria-label="Fit circuit"]')!
      .dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key: "k", metaKey: true }));
    expect(documentKeys).toHaveBeenCalledTimes(2);
  });

  it.each([true, false])(
    "forwards standard deletion to document permission checks (editable=%s)",
    async (canMutate) => {
      const forwarded: string[] = [];
      const app = await setup({}, (event) => {
        expect(event.defaultPrevented).toBe(false);
        forwarded.push(event.key);
      });
      app.setState({ ...app.state(), canMutate });
      await flush();
      const before = camera(app.canvas);
      for (const value of ["Delete", "Backspace"]) key(app.canvas, value);
      const button = rendered!.container.querySelector<HTMLButtonElement>(
        '[aria-label="Fit circuit"]',
      )!;
      for (const value of ["Delete", "Backspace"])
        button.dispatchEvent(
          new KeyboardEvent("keydown", {
            bubbles: true,
            cancelable: true,
            key: value,
          }),
        );
      expect(forwarded).toEqual(["Delete", "Backspace", "Delete", "Backspace"]);
      expect(camera(app.canvas)).toEqual(before);
      expect(app.onSelectPart).not.toHaveBeenCalled();
      expect(app.onToggleInput).not.toHaveBeenCalled();
    },
  );
});
