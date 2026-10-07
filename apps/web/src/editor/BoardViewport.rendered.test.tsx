import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSignal } from "solid-js";
import { createBoardCrossingExample, type BoardDocument } from "@signal-foundry/project-model";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { BoardViewport } from "./BoardViewport";
import type { StudioViewMode } from "./StudioViewSwitcher";

let rendered: RenderedSolid | undefined;
let frames: Map<number, FrameRequestCallback>;
beforeEach(() => {
  frames = new Map();
  let id = 0;
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    frames.set(++id, callback);
    return id;
  });
  vi.stubGlobal("cancelAnimationFrame", (frame: number) => frames.delete(frame));
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
});
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
  vi.unstubAllGlobals();
});
const event = (element: Element, kind: string, patch: PointerEventInit = {}) =>
  element.dispatchEvent(
    new PointerEvent(kind, {
      bubbles: true,
      pointerId: 1,
      button: 0,
      clientX: 200,
      clientY: 200,
      ...patch,
    }),
  );
function fixture(mode: StudioViewMode = "2d", topOnly = false, customBoard?: BoardDocument) {
  const [routing, setRouting] = createSignal(false),
    [layer, setLayer] = createSignal("top");
  const [view, setView] = createSignal(mode);
  const [movingDevice, setMovingDevice] = createSignal(false),
    [selectedDevice, setSelectedDevice] = createSignal(""),
    [preview, setPreview] = createSignal<BoardDocument>();
  const board = customBoard ?? createBoardCrossingExample();
  if (topOnly)
    for (const footprint of board.footprints)
      for (const pad of footprint.pads) pad.copperLayerIds = ["top"];
  const onPoint = vi.fn(),
    onCursor = vi.fn(),
    onSelectNet = vi.fn(),
    onSelectDevice = vi.fn(),
    onDevicePosition = vi.fn();
  rendered = renderSolid(() => (
    <div tabIndex={0}>
      <BoardViewport
        board={board}
        mode={view()}
        activeLayerId={layer()}
        exploded={false}
        xray={true}
        selectedNet=""
        routing={routing()}
        preview={preview()}
        movingDevice={movingDevice()}
        selectedDeviceId={selectedDevice()}
        onSelectDevice={onSelectDevice}
        onDevicePosition={onDevicePosition}
        onPoint={onPoint}
        onCursor={onCursor}
        onSelectNet={onSelectNet}
        label="Board"
        fitRevision={0}
      />
    </div>
  ));
  const svg = rendered.container.querySelector<SVGSVGElement>("svg")!;
  const captured = new Set<number>();
  svg.setPointerCapture = (id) => {
    captured.add(id);
  };
  svg.hasPointerCapture = (id) => captured.has(id);
  svg.releasePointerCapture = (id) => {
    captured.delete(id);
  };
  return {
    svg,
    onPoint,
    onCursor,
    onSelectNet,
    onSelectDevice,
    onDevicePosition,
    setRouting,
    setLayer,
    setView,
    captured,
    setMovingDevice,
    setSelectedDevice,
    setPreview,
  };
}

describe("physical board viewport intent", () => {
  it.each(["2d", "2.5d", "3d"] as const)(
    "selects a body in %s without routing and preserves camera drag intent",
    (mode) => {
      const { svg, onPoint, onSelectDevice } = fixture(mode);
      const body = svg.querySelector<SVGElement>('g[data-device-id="west"] path')!;
      expect(body.parentElement?.classList.contains("pointer-events-none")).toBe(false);
      event(body, "pointerdown");
      event(svg, "pointerup");
      expect(onSelectDevice).toHaveBeenCalledWith("west");
      expect(onPoint).not.toHaveBeenCalled();
      onSelectDevice.mockClear();
      event(body, "pointerdown");
      event(svg, "pointermove", { clientX: 245 });
      event(svg, "pointerup", { clientX: 245 });
      expect(onSelectDevice).not.toHaveBeenCalled();
      expect(onPoint).not.toHaveBeenCalled();
    },
  );
  it("selects a single-pin device through its pad, while route mode reserves that pad for copper", () => {
    const { svg, onPoint, onSelectNet, onSelectDevice, setRouting } = fixture();
    const pad = svg.querySelector<SVGCircleElement>(
      '[data-pcb-pad-target][data-pad-id="west:pad-1"]',
    )!;
    const position = {
      clientX: Number(pad.getAttribute("cx")),
      clientY: Number(pad.getAttribute("cy")),
    };
    event(pad, "pointerdown", position);
    event(svg, "pointerup", position);
    expect(onSelectDevice).toHaveBeenCalledWith("west");
    expect(onSelectNet).toHaveBeenCalledWith("east-west");
    expect(onPoint).not.toHaveBeenCalled();
    onSelectDevice.mockClear();
    setRouting(true);
    event(pad, "pointerdown", position);
    event(svg, "pointerup", position);
    expect(onPoint).toHaveBeenCalledWith(expect.any(Object), "west:pad-1");
    expect(onSelectDevice).not.toHaveBeenCalled();
  });
  it("moves only the selected device with its grab offset while saved copper and camera stay fixed", () => {
    const { svg, onPoint, onDevicePosition, setMovingDevice, setSelectedDevice } = fixture();
    setSelectedDevice("west");
    setMovingDevice(true);
    const pad = svg.querySelector<SVGCircleElement>(
      '[data-pcb-pad-target][data-pad-id="west:pad-1"]',
    )!;
    const east = svg.querySelector<SVGCircleElement>(
      '[data-pcb-pad-target][data-pad-id="east:pad-1"]',
    )!;
    const before = svg.querySelector("[data-track-id] path")!.getAttribute("d");
    const x = Number(pad.getAttribute("cx")) + 3,
      y = Number(pad.getAttribute("cy"));
    const fourMm = (Number(east.getAttribute("cx")) - Number(pad.getAttribute("cx"))) / 8;
    event(pad, "pointerdown", { clientX: x, clientY: y });
    event(svg, "pointermove", { clientX: x + 2, clientY: y });
    expect(onDevicePosition).not.toHaveBeenCalled();
    event(svg, "pointermove", { clientX: x + fourMm, clientY: y });
    event(svg, "pointerup", { clientX: x + fourMm, clientY: y });
    const point = onDevicePosition.mock.calls.at(-1)?.[0];
    expect(point.x).toBeCloseTo(8);
    expect(point.y).toBeCloseTo(14);
    expect(svg.querySelector("[data-track-id] path")!.getAttribute("d")).toBe(before);
    expect(onPoint).not.toHaveBeenCalled();
  });
  it("keeps moved pad targets on the preview and suppresses device movement for camera gestures", () => {
    const { svg, onDevicePosition, setMovingDevice, setSelectedDevice, setPreview, setView } =
      fixture();
    setSelectedDevice("west");
    setMovingDevice(true);
    const pad = () =>
      svg.querySelector<SVGCircleElement>('[data-pcb-pad-target][data-pad-id="west:pad-1"]')!;
    const before = pad().getAttribute("cx");
    const candidate = createBoardCrossingExample();
    setPreview({
      ...candidate,
      devices: candidate.devices.map((device) =>
        device.id === "west" ? { ...device, positionMm: { x: 6, y: 14 } } : device,
      ),
    });
    expect(pad().getAttribute("cx")).not.toBe(before);
    const position = {
      clientX: Number(pad().getAttribute("cx")),
      clientY: Number(pad().getAttribute("cy")),
    };
    event(pad(), "pointerdown", { ...position, shiftKey: true });
    event(svg, "pointermove", { ...position, clientX: position.clientX + 30 });
    event(svg, "pointerup", { ...position, clientX: position.clientX + 30 });
    expect(onDevicePosition).not.toHaveBeenCalled();
    event(pad(), "pointerdown", position);
    event(svg, "pointerdown", { ...position, pointerId: 2, clientX: position.clientX + 50 });
    event(svg, "pointermove", { ...position, pointerId: 2, clientX: position.clientX + 80 });
    event(svg, "pointerup", { ...position, pointerId: 2, clientX: position.clientX + 80 });
    event(svg, "pointerup", position);
    expect(onDevicePosition).not.toHaveBeenCalled();
    event(pad(), "pointerdown", position);
    svg.dispatchEvent(new WheelEvent("wheel", { deltaY: 100, bubbles: true, cancelable: true }));
    event(svg, "pointermove", { ...position, clientX: position.clientX + 30 });
    event(svg, "pointerup", { ...position, clientX: position.clientX + 30 });
    expect(onDevicePosition).not.toHaveBeenCalled();
    event(pad(), "pointerdown", position);
    setView("3d");
    event(svg, "pointermove", { ...position, clientX: position.clientX + 30 });
    event(svg, "pointerup", position);
    expect(onDevicePosition).not.toHaveBeenCalled();
  });
  it("routes the nearest real SMD pad when expanded touch targets overlap in DOM paint order", () => {
    const template = createBoardCrossingExample();
    const board: BoardDocument = {
      ...template,
      tracks: [],
      vias: [],
      footprints: [
        {
          id: "smd-pair",
          name: "Two isolated SMD pads",
          pads: [
            {
              id: "near",
              packagePin: "1",
              positionMm: { x: -0.5, y: 0 },
              sizeMm: { x: 0.3, y: 0.6 },
              shape: "rect",
              copperLayerIds: ["top"],
            },
            {
              id: "far",
              packagePin: "2",
              positionMm: { x: 0.5, y: 0 },
              sizeMm: { x: 0.3, y: 0.6 },
              shape: "rect",
              copperLayerIds: ["top"],
            },
          ],
        },
      ],
      devices: [
        {
          id: "u",
          reference: "U1",
          footprintId: "smd-pair",
          positionMm: { x: 20, y: 14 },
          rotationDeg: 0,
          side: "top",
          pinBindings: [],
        },
      ],
      nets: [
        { id: "a", name: "A", pins: [{ deviceId: "u", packagePin: "1" }] },
        { id: "b", name: "B", pins: [{ deviceId: "u", packagePin: "2" }] },
      ],
    };
    const { svg, onPoint, setRouting } = fixture("2d", false, board);
    setRouting(true);
    const near = svg.querySelector<SVGCircleElement>(
      '[data-pcb-pad-target][data-pad-id="u:near"]',
    )!;
    const far = svg.querySelector<SVGCircleElement>('[data-pcb-pad-target][data-pad-id="u:far"]')!;
    const clientX = Number(near.getAttribute("cx")) + 1,
      clientY = Number(near.getAttribute("cy"));
    expect(
      Math.hypot(
        Number(far.getAttribute("cx")) - clientX,
        Number(far.getAttribute("cy")) - clientY,
      ),
    ).toBeLessThan(22);
    event(far, "pointerdown", { pointerType: "touch", clientX, clientY });
    event(svg, "pointerup", { pointerType: "touch", clientX, clientY });
    expect(onPoint).toHaveBeenCalledWith(expect.any(Object), "u:near");
    onPoint.mockClear();
    const midpoint = (Number(near.getAttribute("cx")) + Number(far.getAttribute("cx"))) / 2;
    event(near, "pointerdown", { pointerType: "touch", clientX: midpoint, clientY });
    event(svg, "pointerup", { pointerType: "touch", clientX: midpoint, clientY });
    expect(onPoint).toHaveBeenCalledWith(expect.any(Object), "u:far");
  });
  it("opens a new 3D board with real perspective while orthographic pads keep equal physical scale", () => {
    const widths = (mode: StudioViewMode) => {
      const { svg } = fixture(mode);
      const diameter = (id: string) => {
        const path = svg.querySelector(`g[data-pad-id="${id}"] path[fill-rule="evenodd"]`)!;
        const coordinates = [...path.getAttribute("d")!.matchAll(/[ML]([^, ]+),([^ ]+)/g)]
          .slice(0, 20)
          .map((match) => Number(match[1]));
        return Math.max(...coordinates) - Math.min(...coordinates);
      };
      const result = [diameter("west:pad-1"), diameter("east:pad-1")];
      rendered?.dispose();
      rendered = undefined;
      return result;
    };
    const orthographic = widths("2.5d"),
      perspective = widths("3d");
    expect(orthographic[0]).toBeCloseTo(orthographic[1]!, 5);
    expect(Math.abs(perspective[0]! - perspective[1]!)).toBeGreaterThan(
      Math.max(...perspective) * 0.05,
    );
  });
  it("selects the real saved track on a click and never selects or routes after camera drag", () => {
    const { svg, onPoint, onSelectNet } = fixture();
    const track = svg.querySelector<SVGElement>("[data-track-id] path")!;
    const net = track.parentElement!.dataset.netId;
    event(track, "pointerdown");
    event(svg, "pointerup");
    expect(onSelectNet).toHaveBeenCalledWith(net);
    expect(onPoint).toHaveBeenCalledTimes(1);
    onSelectNet.mockClear();
    onPoint.mockClear();
    event(track, "pointerdown");
    event(svg, "pointermove", { clientX: 240 });
    event(svg, "pointerup", { clientX: 240 });
    expect(onSelectNet).not.toHaveBeenCalled();
    expect(onPoint).not.toHaveBeenCalled();
  });
  it("keeps touch targets at least 44px and never routes on either pinch release", () => {
    const { svg, onPoint, onSelectNet } = fixture("3d");
    const pad = svg.querySelector<SVGElement>("[data-pcb-pad-target]")!;
    event(pad, "pointerdown", { pointerType: "touch" });
    expect(Number(svg.querySelector("[data-pcb-pad-target]")?.getAttribute("r"))).toBe(22);
    event(svg, "pointerdown", { pointerId: 2, pointerType: "touch", clientX: 300 });
    event(svg, "pointermove", { pointerId: 2, pointerType: "touch", clientX: 330 });
    event(svg, "pointerup", { pointerId: 2, pointerType: "touch", clientX: 330 });
    event(svg, "pointerup", { pointerType: "touch" });
    expect(onPoint).not.toHaveBeenCalled();
    expect(onSelectNet).not.toHaveBeenCalled();
  });
  it("clears queued routing previews when Escape cancels routing or the view changes", () => {
    const { svg, onCursor, setRouting, setView } = fixture();
    setRouting(true);
    event(svg, "pointermove");
    const stale = [...frames.values()];
    expect(stale).toHaveLength(1);
    svg.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    for (const callback of stale) callback(16);
    expect(onCursor).not.toHaveBeenCalled();
    expect(frames.size).toBe(0);
    setRouting(false);
    for (const callback of stale) callback(16);
    expect(onCursor).not.toHaveBeenCalled();
    expect(frames.size).toBe(0);
    setRouting(true);
    event(svg, "pointermove");
    setView("3d");
    expect(frames.size).toBe(0);
    expect(onCursor).not.toHaveBeenCalled();
  });
  it("drops placement intent after lost capture and projection changes", () => {
    const { svg, onPoint, setView } = fixture();
    event(svg, "pointerdown");
    event(svg, "lostpointercapture");
    event(svg, "pointerup");
    expect(onPoint).not.toHaveBeenCalled();
    event(svg, "pointerdown");
    setView("2.5d");
    event(svg, "pointerup");
    expect(onPoint).not.toHaveBeenCalled();
  });
  it("keeps a top-only pad target on its real plane when the active copper changes", () => {
    const { svg, setLayer } = fixture("2.5d", true);
    const target = () => svg.querySelector<SVGElement>("[data-pcb-pad-target]")!;
    const before = { x: target().getAttribute("cx"), y: target().getAttribute("cy") };
    setLayer("bottom");
    expect({ x: target().getAttribute("cx"), y: target().getAttribute("cy") }).toEqual(before);
  });
});
