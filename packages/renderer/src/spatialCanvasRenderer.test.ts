import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SpatialCanvasRenderer } from "./spatialCanvasRenderer";
import { createSpatialCamera, createSpatialProjector, orbitSpatialCamera } from "./spatialCamera";
import { canvasThemeColors } from "./canvasTheme";
import type { SpatialScene } from "./spatialTypes";

type DrawCall = { op: string; args: unknown[]; color: string; alpha: number };
function surface() {
  const calls: DrawCall[] = [];
  const size = { width: 800, height: 600 };
  const pixels = { width: 0, height: 0 };
  const bufferWrites: string[] = [];
  const ctx = {
    strokeStyle: "",
    fillStyle: "",
    globalAlpha: 1,
    measureText: (text: string) => ({ width: text.length * 7 }),
  } as unknown as CanvasRenderingContext2D;
  for (const method of [
    "setTransform",
    "clearRect",
    "fillRect",
    "beginPath",
    "closePath",
    "moveTo",
    "lineTo",
    "fill",
    "stroke",
    "save",
    "restore",
    "setLineDash",
    "fillText",
    "arc",
    "translate",
    "scale",
    "bezierCurveTo",
    "quadraticCurveTo",
  ] as const)
    (ctx[method] as unknown) = (...args: unknown[]) =>
      calls.push({
        op: method,
        args,
        color: String(method === "stroke" ? ctx.strokeStyle : ctx.fillStyle),
        alpha: ctx.globalAlpha,
      });
  const canvas = {
    get width() {
      return pixels.width;
    },
    set width(value: number) {
      pixels.width = value;
      bufferWrites.push("width");
    },
    get height() {
      return pixels.height;
    },
    set height(value: number) {
      pixels.height = value;
      bufferWrites.push("height");
    },
    getContext: () => ctx,
    getBoundingClientRect: () => ({ left: 50, top: 20, ...size }),
  } as unknown as HTMLCanvasElement;
  return { canvas, calls, size, bufferWrites };
}
const scene: SpatialScene = {
  layers: [
    { id: "L0", name: "Logic", z: 0 },
    { id: "L1", name: "Control", z: 100 },
  ],
  activeLayerId: "L0",
  components: [
    {
      id: "in",
      typeId: "C-INPUT",
      label: "A",
      x: 0,
      y: 0,
      width: 28,
      height: 28,
      value: "1",
      pins: [{ id: "y", x: 28, y: 14, value: "1" }],
    },
    {
      id: "not",
      typeId: "C-NOT",
      label: "NOT",
      x: 160,
      y: 0,
      width: 40,
      height: 28,
      value: "0",
      pins: [
        { id: "a", x: 160, y: 14, value: "1" },
        { id: "y", x: 200, y: 14, value: "0" },
      ],
    },
  ],
  wires: [
    {
      id: "wire",
      value: "1",
      points: [
        { x: 28, y: 14 },
        { x: 160, y: 14 },
      ],
      start: { componentId: "in", pinId: "y" },
      end: { componentId: "not", pinId: "a" },
    },
  ],
};

describe("demand-rendered spatial canvas", () => {
  let callbacks: Map<number, FrameRequestCallback>;
  beforeEach(() => {
    callbacks = new Map();
    let id = 0;
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
      callbacks.set(++id, callback);
      return id;
    });
    vi.stubGlobal("cancelAnimationFrame", (frame: number) => callbacks.delete(frame));
    vi.stubGlobal("devicePixelRatio", 2);
  });
  afterEach(() => vi.unstubAllGlobals());
  const flush = () => {
    // Frames requested while painting wait for the next flush.
    const scheduled = new Map(callbacks);
    for (const [id, callback] of scheduled) {
      callbacks.delete(id);
      callback(16);
    }
  };

  it("coalesces updates, paints live signals and sleeps completely when idle or inactive", () => {
    const { canvas, calls } = surface();
    const renderer = new SpatialCanvasRenderer(canvas, createSpatialCamera(), scene);
    renderer.focus();
    renderer.setScene(scene);
    renderer.setTheme("dark");
    expect(callbacks.size).toBe(1);
    expect(canvas.width).toBe(1600);
    expect(canvas.height).toBe(1200);
    flush();
    expect(callbacks.size).toBe(0);
    expect(
      calls.some((call) => call.op === "stroke" && call.color === canvasThemeColors("dark").wire1),
    ).toBe(true);
    expect(calls.some((call) => call.op === "fillText" && call.args[0] === "NOT")).toBe(true);
    calls.length = 0;
    renderer.setActive(false);
    renderer.setScene({ ...scene, wires: scene.wires.map((wire) => ({ ...wire, value: "0" })) });
    expect(callbacks.size).toBe(0);
    renderer.render();
    expect(calls).toEqual([]);
    renderer.setActive(true);
    flush();
    expect(
      calls.some((call) => call.op === "stroke" && call.color === canvasThemeColors("dark").wire0),
    ).toBe(true);
    expect(callbacks.size).toBe(0);
    renderer.destroy();
    renderer.setCamera(createSpatialCamera());
    renderer.setActive(true);
    expect(callbacks.size).toBe(0);
  });

  it("retains independent orbit cameras through mode switches", () => {
    const { canvas } = surface();
    const renderer = new SpatialCanvasRenderer(canvas, createSpatialCamera(), scene);
    renderer.focus();
    const orthographic = orbitSpatialCamera(renderer.getCamera(), 36, 20);
    renderer.setCamera(orthographic);
    renderer.setMode("3d");
    expect(renderer.getCamera().projection).toBe("perspective");
    const perspective = orbitSpatialCamera(renderer.getCamera(), -72, -10);
    renderer.setCamera(perspective);
    renderer.setMode("2.5d");
    expect(renderer.getCamera()).toEqual(orthographic);
    renderer.setMode("3d");
    expect(renderer.getCamera()).toEqual(perspective);
    renderer.destroy();
  });

  it("picks live pins and maps placement onto the requested floor without editing the scene", () => {
    const { canvas } = surface();
    const renderer = new SpatialCanvasRenderer(canvas, createSpatialCamera("perspective"), scene);
    renderer.focus();
    const camera = renderer.getCamera();
    const project = createSpatialProjector(camera, { width: 800, height: 600 });
    const pin = project({ x: 28, y: 14, z: 14 });
    expect(renderer.pick(pin, 3)).toEqual({ kind: "pin", componentId: "in", pinId: "y" });
    const at = project({ x: 65, y: 35, z: 100 });
    const point = renderer.screenToPlane(at, "L1")!;
    expect(point.x).toBeCloseTo(65);
    expect(point.y).toBeCloseTo(35);
    expect(renderer.getScene()).toBe(scene);
    expect(renderer.clientToScreen(pin.x + 50, pin.y + 20)).toEqual({ x: pin.x, y: pin.y });
    renderer.destroy();
    expect(renderer.pick(pin)).toBeNull();
    expect(renderer.screenToPlane(at)).toBeNull();
  });

  it("never frames the campaign's invisible contract as a solid giant part", () => {
    const { canvas, calls } = surface();
    const renderer = new SpatialCanvasRenderer(canvas, createSpatialCamera(), {
      ...scene,
      components: [
        ...scene.components,
        {
          id: "contract",
          typeId: "C-CONTRACT",
          label: "Campaign",
          x: -1000,
          y: -1000,
          width: 2000,
          height: 2000,
        },
      ],
    });
    renderer.focus();
    flush();
    expect(renderer.getCamera().zoom).toBeGreaterThan(1);
    expect(calls.some((call) => call.op === "fillText" && call.args[0] === "Campaign")).toBe(false);
    renderer.destroy();
  });

  it("reports bounded real projected pins immediately after camera changes", () => {
    const { canvas } = surface();
    const renderer = new SpatialCanvasRenderer(canvas, createSpatialCamera(), scene);
    renderer.focus();
    const before = renderer.getProjectedPins();
    expect(before.truncated).toBe(false);
    expect(before.pins).toHaveLength(3);
    const bounded = renderer.getProjectedPins(1);
    expect(bounded.pins).toHaveLength(1);
    expect(bounded.truncated).toBe(true);
    const camera = orbitSpatialCamera(renderer.getCamera(), 30, 20);
    renderer.setCamera(camera);
    const expected = createSpatialProjector(camera, { width: 800, height: 600 })({
      x: 28,
      y: 14,
      z: 14,
    });
    const after = renderer.getProjectedPins().pins.find((pin) => pin.componentId === "in")!;
    expect(after.x).toBeCloseTo(expected.x);
    expect(after.y).toBeCloseTo(expected.y);
    expect(after.x).not.toBeCloseTo(before.pins[0]!.x);
    renderer.destroy();
    expect(renderer.getProjectedPins()).toEqual({ pins: [], truncated: false });
  });

  it("keeps the backing store when live scene updates resynchronize an unchanged viewport", () => {
    const { canvas, size, bufferWrites } = surface();
    const renderer = new SpatialCanvasRenderer(canvas, createSpatialCamera(), scene);
    flush();
    expect(bufferWrites).toEqual(["width", "height"]);
    renderer.resize();
    renderer.resize();
    expect(bufferWrites).toEqual(["width", "height"]);
    expect(callbacks.size).toBe(0);
    size.width = 900;
    renderer.resize();
    expect(bufferWrites).toEqual(["width", "height", "width"]);
    expect(canvas.width).toBe(1800);
    expect(callbacks.size).toBe(1);
    renderer.destroy();
  });

  it("picks both pin directions at the exact live orthographic diagnostic positions", () => {
    const { canvas, size } = surface();
    size.width = 1136;
    size.height = 848;
    const renderer = new SpatialCanvasRenderer(canvas, createSpatialCamera(), {
      layers: [{ id: "L0", name: "Logic", z: 0 }],
      components: [
        {
          id: "source",
          typeId: "C-INPUT",
          x: 180,
          y: 200,
          width: 28,
          height: 28,
          pins: [{ id: "y", dir: "out", x: 208, y: 214, value: "0" }],
        },
        {
          id: "sink",
          typeId: "C-OUTPUT",
          x: 480,
          y: 200,
          width: 28,
          height: 28,
          pins: [{ id: "a", dir: "in", x: 480, y: 214, value: "X" }],
        },
      ],
      wires: [],
    });
    renderer.focus();
    for (const pin of renderer.getProjectedPins().pins) {
      expect(renderer.pick(pin)).toEqual({
        kind: "pin",
        componentId: pin.componentId,
        pinId: pin.pinId,
      });
    }
    renderer.destroy();
  });

  it("keeps workplanes behind readable IO states even when optional values are hidden", () => {
    const { canvas, calls } = surface();
    const renderer = new SpatialCanvasRenderer(canvas, createSpatialCamera(), {
      ...scene,
      showValues: false,
      showEmptyLayers: true,
      components: scene.components.map((part) =>
        part.id === "in" ? { ...part, value: undefined } : part,
      ),
    });
    renderer.focus();
    flush();
    const textIndex = (label: string) =>
      calls.findIndex((call) => call.op === "fillText" && call.args[0] === label);
    expect(textIndex("A")).toBeGreaterThan(textIndex("Logic"));
    expect(textIndex("A")).toBeGreaterThan(textIndex("Control"));
    expect(
      calls.some(
        (call) => call.op === "fill" && call.color === canvasThemeColors("dark").ioActiveFill,
      ),
    ).toBe(true);
    expect(textIndex("1")).toBeGreaterThan(textIndex("A"));
    expect(textIndex("0")).toBe(-1);
    calls.length = 0;
    renderer.setScene({
      ...scene,
      showValues: false,
      components: scene.components.map((part) =>
        part.id === "in" ? { ...part, value: "0" } : part,
      ),
    });
    flush();
    expect(textIndex("0")).toBeGreaterThan(textIndex("A"));
    expect(
      calls.some(
        (call) => call.op === "fill" && call.color === canvasThemeColors("dark").ioActiveFill,
      ),
    ).toBe(false);
    renderer.destroy();
  });

  it.each(["dark", "light"] as const)(
    "keeps inactive-floor parts and readings legible in %s",
    (theme) => {
      const { canvas, calls } = surface();
      const camera = { ...createSpatialCamera(), target: { x: 14, y: 14, z: 14 }, zoom: 0.9 };
      const renderer = new SpatialCanvasRenderer(canvas, camera, {
        layers: scene.layers,
        activeLayerId: "L1",
        showValues: false,
        wires: [],
        components: [
          {
            id: "carry",
            typeId: "C-OUTPUT",
            label: "CARRY",
            x: 0,
            y: 0,
            width: 28,
            height: 28,
            layerId: "L0",
            layerDim: true,
            value: "0",
            pins: [{ id: "a", x: 0, y: 14, value: "0" }],
          },
          {
            id: "gate",
            typeId: "C-NOT",
            label: "INVERTER",
            x: 100,
            y: 0,
            width: 40,
            height: 28,
            layerDim: true,
          },
        ],
      });
      renderer.setTheme(theme);
      flush();
      const colors = canvasThemeColors(theme);
      const caption = calls.find((call) => call.op === "fillText" && call.args[0] === "CARRY")!;
      expect(caption).toBeDefined();
      expect(caption.alpha).toBe(1);
      const top = [
        [0, 0],
        [28, 0],
        [28, 28],
        [0, 28],
      ].map(([x, y]) =>
        createSpatialProjector(camera, { width: 800, height: 600 })({ x: x!, y: y!, z: 14 }),
      );
      expect(caption.args[2]).toBeLessThan(Math.min(...top.map((point) => point.y)));
      expect(calls.find((call) => call.op === "fillText" && call.args[0] === "0")?.alpha).toBe(1);
      expect(
        calls.some((call) => call.op === "fill" && call.color === colors.pin0 && call.alpha === 1),
      ).toBe(true);
      expect(
        calls.some(
          (call) => call.op === "stroke" && call.color === colors.textMuted && call.alpha === 1,
        ),
      ).toBe(true);
      expect(
        calls.some(
          (call) => call.op === "fill" && call.color === colors.ioFill && call.alpha === 1,
        ),
      ).toBe(true);
      const grids = calls.filter((call) => call.op === "stroke" && call.color === colors.gridMajor);
      expect(grids.length).toBeGreaterThan(0);
      expect(grids.every((call) => call.alpha <= 0.45)).toBe(true);
      renderer.destroy();
    },
  );

  it("identifies a 19px input in fit view while hiding captions below the small-circuit cutoff", () => {
    const { canvas, calls } = surface();
    const base = { ...createSpatialCamera(), target: { x: 14, y: 14, z: 14 } };
    const project = createSpatialProjector(base, { width: 800, height: 600 });
    const a = project({ x: 0, y: 0, z: 14 }),
      b = project({ x: 28, y: 0, z: 14 });
    const camera = { ...base, zoom: 19 / Math.hypot(b.x - a.x, b.y - a.y) };
    const renderer = new SpatialCanvasRenderer(canvas, camera, {
      layers: scene.layers,
      showValues: false,
      wires: [],
      components: [
        {
          id: "input",
          typeId: "C-INPUT",
          label: "A",
          x: 0,
          y: 0,
          width: 28,
          height: 28,
          value: "0",
          layerDim: true,
          pins: [{ id: "y", x: 28, y: 14, value: "0" }],
        },
      ],
    });
    flush();
    const text = () => calls.filter((call) => call.op === "fillText").map((call) => call.args[0]);
    expect(text()).toContain("A");
    expect(text()).toContain("0");
    calls.length = 0;
    renderer.setCamera({ ...camera, zoom: (camera.zoom * 15) / 19 });
    flush();
    expect(text()).not.toContain("A");
    expect(text()).not.toContain("0");
    renderer.destroy();
  });

  it.each(["dark", "light"] as const)(
    "keeps selected wire signals and X/Z states distinct in %s",
    (theme) => {
      const { canvas, calls } = surface();
      const renderer = new SpatialCanvasRenderer(canvas, createSpatialCamera(), {
        ...scene,
        components: [],
        wires: ["1", "X", "Z"].map((value, index) => ({
          id: value,
          value,
          selected: value === "1",
          layerDim: true,
          points: [
            { x: 0, y: index * 30 },
            { x: 180, y: index * 30 },
          ],
        })),
      });
      renderer.setTheme(theme);
      renderer.focus();
      flush();
      const colors = canvasThemeColors(theme);
      for (const color of [colors.wire1, colors.wireX, colors.wireZ])
        expect(
          calls.some((call) => call.op === "stroke" && call.color === color && call.alpha === 1),
        ).toBe(true);
      expect(calls.some((call) => call.op === "stroke" && call.color === colors.wireSel)).toBe(
        true,
      );
      const patterns = calls
        .filter((call) => call.op === "setLineDash")
        .map((call) => call.args[0]);
      expect(patterns).toHaveLength(2);
      expect(patterns[0]).not.toEqual(patterns[1]);
      renderer.destroy();
    },
  );

  it.each(["dark", "light"] as const)(
    "distinguishes floating terminals from unknown values and hover targets in %s",
    (theme) => {
      const { canvas, calls } = surface();
      const renderer = new SpatialCanvasRenderer(canvas, createSpatialCamera(), {
        ...scene,
        components: [
          {
            ...scene.components[0]!,
            value: "Z",
            hovered: true,
            pins: [
              { id: "floating", x: 28, y: 14, value: "Z", magnet: true },
              { id: "unknown", x: 0, y: 14, value: "X" },
            ],
          },
        ],
        wires: [],
      });
      renderer.setTheme(theme);
      renderer.focus();
      flush();
      const colors = canvasThemeColors(theme);
      expect(calls.some((call) => call.op === "stroke" && call.color === colors.wireZ)).toBe(true);
      expect(calls.some((call) => call.op === "fill" && call.color === colors.pinX)).toBe(true);
      expect(calls.some((call) => call.op === "stroke" && call.color === colors.text)).toBe(true);
      const body = calls.slice(
        calls.findIndex((call) => call.op === "fillText" && call.args[0] === "Logic") + 1,
      );
      expect(body.some((call) => call.op === "stroke" && call.color === colors.componentSel)).toBe(
        false,
      );
      renderer.destroy();
    },
  );

  it("keeps only the active floor grid and adapts its density when zoomed out", () => {
    const { canvas, calls } = surface();
    const camera = createSpatialCamera();
    const emptyFloor: SpatialScene = { ...scene, components: [], wires: [], showEmptyLayers: true };
    const renderer = new SpatialCanvasRenderer(canvas, camera, emptyFloor);
    flush();
    const gridCount = () =>
      calls.filter(
        (call) => call.op === "stroke" && call.color === canvasThemeColors("dark").gridMajor,
      ).length;
    const activeGridCount = gridCount();
    expect(activeGridCount).toBeGreaterThan(0);
    calls.length = 0;
    renderer.setScene({ ...emptyFloor, layers: [emptyFloor.layers[0]!] });
    flush();
    expect(gridCount()).toBe(activeGridCount);
    calls.length = 0;
    renderer.setCamera({ ...camera, zoom: 0.1 });
    flush();
    expect(gridCount()).toBeLessThan(activeGridCount);
    renderer.destroy();
  });

  it("identifies a selected small part without crowding every distant caption", () => {
    const { canvas, calls } = surface();
    const renderer = new SpatialCanvasRenderer(
      canvas,
      { ...createSpatialCamera(), zoom: 0.25 },
      {
        ...scene,
        components: scene.components.map((part) => ({ ...part, selected: part.id === "not" })),
        wires: [],
      },
    );
    flush();
    const text = calls.filter((call) => call.op === "fillText").map((call) => call.args[0]);
    expect(text).toContain("NOT");
    expect(text).toContain("0");
    expect(text).not.toContain("A");
    renderer.destroy();
  });

  it("names the hovered terminal at Fit without crowding all nearby pin labels", () => {
    const { canvas, calls } = surface();
    const renderer = new SpatialCanvasRenderer(
      canvas,
      { ...createSpatialCamera(), zoom: 0.5 },
      {
        ...scene,
        showPinNames: true,
        components: [
          {
            id: "memory",
            typeId: "C-DFF",
            label: "Memory",
            x: 0,
            y: 0,
            width: 56,
            height: 40,
            hovered: true,
            pins: [
              { id: "d", name: "D", x: 0, y: 12, value: "1" },
              { id: "clk", name: "CLK", x: 0, y: 28, value: "0", magnet: true },
            ],
          },
        ],
        wires: [],
      },
    );
    flush();
    const text = calls.filter((call) => call.op === "fillText").map((call) => call.args[0]);
    expect(text).toContain("CLK");
    expect(text).not.toContain("D");
    renderer.destroy();
  });
});

describe("persisted spatial junction drawing", () => {
  beforeEach(() => {
    vi.stubGlobal("requestAnimationFrame", () => 1);
    vi.stubGlobal("cancelAnimationFrame", () => {});
  });
  afterEach(() => vi.unstubAllGlobals());
  it("draws the saved electrical dot at the declared elevation in both camera projections", () => {
    const { canvas, calls } = surface();
    const junction = { id: "j", x: 50, y: 50, layerId: "L1", wireIds: ["a", "b"], value: "1" };
    const scene: SpatialScene = {
      layers: [
        { id: "L0", name: "Logic", z: 0 },
        { id: "L1", name: "Outputs", z: 100 },
      ],
      components: [],
      junctions: [junction],
      wires: [
        {
          id: "a",
          layerId: "L1",
          points: [
            { x: 0, y: 50 },
            { x: 100, y: 50 },
          ],
        },
        {
          id: "b",
          layerId: "L1",
          points: [
            { x: 50, y: 0 },
            { x: 50, y: 100 },
          ],
        },
      ],
    };
    for (const projection of ["orthographic", "perspective"] as const) {
      const camera = { ...createSpatialCamera(projection), target: { x: 50, y: 50, z: 100 } };
      const renderer = new SpatialCanvasRenderer(canvas, camera, scene);
      calls.length = 0;
      renderer.render();
      const expected = createSpatialProjector(camera, { width: 800, height: 600 })({
        x: 50,
        y: 50,
        z: 114,
      });
      const dots = calls.filter((call) => call.op === "arc" && call.args[2] === 3.1);
      expect(dots).toHaveLength(1);
      expect(dots[0]!.args[0]).toBeCloseTo(expected.x);
      expect(dots[0]!.args[1]).toBeCloseTo(expected.y);
      expect(dots[0]!.color).toBe(canvasThemeColors("dark").wire1);
      calls.length = 0;
      renderer.setScene({ ...scene, junctions: [] });
      renderer.render();
      expect(calls.some((call) => call.op === "arc" && call.args[2] === 3.1)).toBe(false);
      renderer.destroy();
    }
  });
});
