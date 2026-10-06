import { describe, expect, it } from "vitest";
import { CanvasRenderer } from "./canvasRenderer";
import type { Camera, Point, RenderComponent, Scene } from "./types";

// Node test env: the renderer constructor reads window.devicePixelRatio.
const globalScope = globalThis as Record<string, unknown>;
globalScope.window = { devicePixelRatio: 1 };

type Call = { op: string; args: unknown[]; world?: { x: number; y: number } };

type Transform = [number, number, number, number, number, number];

/** Records every 2D-context op so tests can assert on drawn geometry. */
function recorderCtx() {
  const calls: Call[] = [];
  let transform: Transform = [1, 0, 0, 1, 0, 0];
  const transforms: Transform[] = [];
  const multiply = ([a, b, c, d, e, f]: Transform) => {
    const [g, h, i, j, k, l] = transform;
    transform = [
      g * a + i * b,
      h * a + j * b,
      g * c + i * d,
      h * c + j * d,
      g * e + i * f + k,
      h * e + j * f + l,
    ];
  };
  const rec =
    (op: string) =>
    (...args: unknown[]) => {
      if (op === "save") transforms.push([...transform]);
      else if (op === "restore") transform = transforms.pop() ?? transform;
      else if (op === "setTransform") transform = args.map(Number) as Transform;
      else if (op === "translate") multiply([1, 0, 0, 1, Number(args[0]), Number(args[1])]);
      else if (op === "scale") multiply([Number(args[0]), 0, 0, Number(args[1]), 0, 0]);
      else if (op === "rotate") {
        const angle = Number(args[0]);
        multiply([Math.cos(angle), Math.sin(angle), -Math.sin(angle), Math.cos(angle), 0, 0]);
      }
      const call: Call = { op, args };
      if (op === "fillText" || op === "arc") {
        const x = Number(args[op === "fillText" ? 1 : 0]);
        const y = Number(args[op === "fillText" ? 2 : 1]);
        const [a, b, c, d, e, f] = transform;
        call.world = { x: a * x + c * y + e, y: b * x + d * y + f };
      }
      calls.push(call);
    };
  const ctx = {
    save: rec("save"),
    restore: rec("restore"),
    translate: rec("translate"),
    rotate: rec("rotate"),
    scale: rec("scale"),
    setTransform: rec("setTransform"),
    clearRect: rec("clearRect"),
    fillRect: rec("fillRect"),
    beginPath: rec("beginPath"),
    closePath: rec("closePath"),
    moveTo: rec("moveTo"),
    lineTo: rec("lineTo"),
    bezierCurveTo: rec("bezierCurveTo"),
    quadraticCurveTo: rec("quadraticCurveTo"),
    arc: rec("arc"),
    arcTo: rec("arcTo"),
    fill: rec("fill"),
    stroke: rec("stroke"),
    setLineDash: rec("setLineDash"),
    fillText: rec("fillText"),
    measureText: (text: string) => ({ width: Array.from(text).length * 5 }),
    createLinearGradient: () => ({ addColorStop() {} }),
    createRadialGradient: () => ({ addColorStop() {} }),
  };
  // Structurally-complete 2D context stub; DOM lib type is unavailable in node env.
  const ctxAsDom = ctx as unknown as CanvasRenderingContext2D;
  return { ctxAsDom, calls };
}

function makeCanvas(ctx: CanvasRenderingContext2D): HTMLCanvasElement {
  // Minimal canvas double: renderer only needs a context and a bounding rect.
  const canvas = {
    getContext: () => ctx,
    getBoundingClientRect: () => ({ width: 800, height: 600 }),
    width: 0,
    height: 0,
    dataset: {},
  };
  return canvas as unknown as HTMLCanvasElement;
}

/** Draws one component through the real drawComponent path and returns the ops. */
function renderOne(
  typeId: string,
  size = { w: 48, h: 40 },
  patch: Partial<RenderComponent> = {},
  scenePatch: Partial<Scene> = {},
  zoom = 1,
): Call[] {
  const { ctxAsDom, calls } = recorderCtx();
  const comp: RenderComponent = {
    id: "c1",
    typeId,
    x: 100,
    y: 80,
    width: size.w,
    height: size.h,
    label: "",
    pins: [
      { id: "a", x: 100, y: 92, dir: "in", name: "A" },
      { id: "b", x: 100, y: 108, dir: "in", name: "B" },
      { id: "y", x: 100 + size.w, y: 100, dir: "out", name: "Y" },
    ],
    ...patch,
  };
  // drawComponent only reads scene paint flags; empty scene disables them all.
  const scene = { components: [comp], wires: [], ...scenePatch } as unknown as Scene;
  const camera: Camera = { x: 0, y: 0, zoom };
  const renderer = new CanvasRenderer(makeCanvas(ctxAsDom), camera, scene);
  // Test seam over the private per-component draw path.
  const seam = renderer as unknown as {
    drawComponent: (c: RenderComponent, s: Scene, d: string) => void;
  };
  seam.drawComponent(comp, scene, "detail");
  return calls;
}

const lineTos = (calls: Call[]) => calls.filter((c) => c.op === "lineTo");
const texts = (calls: Call[]) => calls.filter((c) => c.op === "fillText").map((c) => c.args[0]);
/** Negation bubble: a screen-stable arc centered just inside the gate output. */
const hasBubble = (calls: Call[]) =>
  calls
    .filter((c) => c.op === "arc")
    .some((c) => c.args[0] === 145 && c.args[1] === 100 && c.args[2] === 3.4);

describe("canvasRenderer symbol differentiation", () => {
  it("keeps an active connection solid and adds one restrained flow highlight", () => {
    const { ctxAsDom, calls } = recorderCtx();
    const renderer = new CanvasRenderer(makeCanvas(ctxAsDom), { x: 0, y: 0, zoom: 2 }, {
      components: [],
      wires: [],
    } as unknown as Scene);
    const seam = renderer as unknown as {
      drawWire: (
        points: Point[],
        color: string,
        width: number,
        animate: boolean,
        flowT?: number,
      ) => void;
    };
    calls.length = 0;

    seam.drawWire(
      [
        { x: 0, y: 0 },
        { x: 100, y: 0 },
      ],
      "#42d392",
      1,
      true,
      0.5,
    );

    expect(calls.filter((call) => call.op === "setLineDash")).toEqual([]);
    expect(calls.filter((call) => call.op === "stroke")).toHaveLength(2);
    expect(lineTos(calls)).toContainEqual({ op: "lineTo", args: [52, 0] });
  });

  it("does not paint inactive structural contract guides", () => {
    const frame = renderOne("C-CONTRACT", { w: 640, h: 400 });

    expect(texts(frame)).toEqual([]);
    expect(frame.filter((call) => call.op === "fill")).toHaveLength(0);
    expect(lineTos(frame)).toHaveLength(0);
  });

  it("reveals the contract guide only as contextual selection", () => {
    const frame = renderOne("C-CONTRACT", { w: 640, h: 400 }, { selected: true });

    expect(texts(frame)).toEqual(["Contract"]);
    expect(frame.filter((call) => call.op === "fill")).toHaveLength(1);
    expect(
      frame.filter((call) => call.op === "setLineDash").map((call) => call.args[0]),
    ).toContainEqual([6, 4]);
  });

  it("identifies inverted operations by their module labels", () => {
    for (const base of ["C-AND", "C-OR"]) {
      expect(hasBubble(renderOne(base))).toBe(false);
    }
    for (const comp of ["C-NAND", "C-NOR"]) {
      const calls = renderOne(comp);
      expect(hasBubble(calls)).toBe(false);
      expect(texts(calls)).toContain(comp.replace("C-", ""));
    }
    // XNOR keeps its pre-existing bubble via the same helper
    const xnor = renderOne("C-XNOR");
    expect(hasBubble(xnor)).toBe(false);
    expect(texts(xnor)).not.toContain("XOR");
    expect(texts(xnor)).toContain("XNOR");
  });

  it("marks flip-flop clock inputs with an edge wedge and D/T/JK labels", () => {
    const dff = renderOne("C-DFF", { w: 56, h: 40 });
    const tff = renderOne("C-TFF", { w: 56, h: 40 });
    const jk = renderOne("C-JKFF", { w: 60, h: 48 });
    // wedge apex points into the CLK pin at 0.7h / 0.75h from the left edge
    expect(lineTos(dff).some((c) => c.args[0] === 107 && c.args[1] === 108)).toBe(true);
    expect(lineTos(tff).some((c) => c.args[0] === 107 && c.args[1] === 108)).toBe(true);
    expect(lineTos(jk).some((c) => c.args[0] === 107 && c.args[1] === 116)).toBe(true);
    expect(texts(dff)).toContain("D");
    expect(texts(tff)).toContain("T");
    expect(texts(jk)).toContain("JK");
  });

  it("draws the D latch with a dashed level-sensitive body and no clock wedge", () => {
    const latch = renderOne("C-LATCH", { w: 56, h: 40 });
    const dff = renderOne("C-DFF", { w: 56, h: 40 });
    const latchDashes = latch.filter((c) => c.op === "setLineDash").map((c) => c.args[0]);
    const dffDashes = dff.filter((c) => c.op === "setLineDash").map((c) => c.args[0]);
    expect(latchDashes).toContainEqual([5, 3]);
    expect(dffDashes).toEqual([]);
    expect(lineTos(latch).some((c) => c.args[0] === 107)).toBe(false);
    expect(texts(latch)).toContain("D");
  });

  it("renders source and sink as one-layer labeled signal cards", () => {
    const input = renderOne("C-INPUT", { w: 28, h: 28 }, { label: "A" });
    const output = renderOne("C-OUTPUT", { w: 28, h: 28 }, { label: "Y" });
    const inputArcTos = input.filter((c) => c.op === "arcTo");
    const outputArcTos = output.filter((c) => c.op === "arcTo");
    expect(inputArcTos.length).toBe(4);
    expect(outputArcTos.length).toBe(4);
    expect(lineTos(output).some((c) => c.args[0] === 126 && c.args[1] === 94)).toBe(false);
    expect(texts(input)).toContain("A");
    expect(texts(input)).toContain("0");
    expect(texts(output)).toContain("Y");
    expect(texts(output)).toContain("–");
    expect(input.filter((call) => call.op === "arc").some((call) => call.args[2] === 7.5)).toBe(
      false,
    );
  });

  it("keeps clock and output names readable above small signal cards at board scale", () => {
    for (const label of ["CLK", "Q0", "RESET", "EN"]) {
      const calls = renderOne("C-INPUT", { w: 28, h: 28 }, { label }, {}, 0.6);
      expect(texts(calls)).toContain(label);
      expect(texts(calls)).not.toContain("…");
    }
  });

  it("contains long component names without painting over adjacent connections", () => {
    const label = "Counter output enable and reset with a deliberately long label";
    const calls = renderOne("C-INPUT", { w: 28, h: 28 }, { label });
    expect(texts(calls)).not.toContain(label);
    expect(texts(calls)).toContain("Co…");
    expect(texts(calls)).toContain("0");
  });

  it("gives every module one connector at its actual output pin", () => {
    const and = renderOne("C-AND");
    const nand = renderOne("C-NAND");
    const hasOutputPort = (calls: Call[]) =>
      calls
        .filter((call) => call.op === "arc")
        .some((call) => call.args[0] === 148 && call.args[1] === 100);

    expect(hasOutputPort(and)).toBe(true);
    expect(hasOutputPort(nand)).toBe(true);
    expect(
      nand.filter((call) => call.op === "arc" && call.args[0] === 148 && call.args[1] === 100),
    ).toHaveLength(1);
  });

  it("keeps rotated module names upright and pins in world coordinates", () => {
    for (const rotation of [0, 90, 180, 270]) {
      const calls = renderOne(
        "C-NOT",
        { w: 24, h: 40 },
        { rotation, pins: [{ id: "y", dir: "out", x: 112, y: 120 }] },
      );
      expect(calls.filter((call) => call.op === "rotate")).toHaveLength(0);
      expect(calls.find((call) => call.op === "fillText" && call.args[0] === "NOT")?.args).toEqual([
        "NOT",
        112,
        109.6,
      ]);
      expect(
        calls
          .filter((call) => call.op === "arc")
          .some((call) => call.args[0] === 112 && call.args[1] === 120),
      ).toBe(true);
    }
    const not = renderOne("C-NOT");
    const bubble = not
      .filter((call) => call.op === "arc")
      .find((call) => call.args[0] === 148 && call.args[1] === 100);

    expect(bubble?.args[2]).toBe(3.1);
    expect(not.filter((call) => call.op === "arcTo")).toHaveLength(4);
  });

  it.each([
    {
      rotation: 0,
      w: 128,
      h: 72,
      pins: [
        [100, 98],
        [100, 134],
        [228, 116],
      ],
      labels: [
        [108, 101],
        [108, 137],
        [220, 119],
      ],
    },
    {
      rotation: 90,
      w: 72,
      h: 128,
      pins: [
        [154, 80],
        [118, 80],
        [136, 208],
      ],
      labels: [
        [151, 88],
        [115, 88],
        [133, 200],
      ],
    },
    {
      rotation: 180,
      w: 128,
      h: 72,
      pins: [
        [228, 134],
        [228, 98],
        [100, 116],
      ],
      labels: [
        [220, 131],
        [220, 95],
        [108, 113],
      ],
    },
    {
      rotation: 270,
      w: 72,
      h: 128,
      pins: [
        [118, 208],
        [154, 208],
        [136, 80],
      ],
      labels: [
        [121, 200],
        [157, 200],
        [139, 88],
      ],
    },
  ])("keeps CODE port labels inside the body at $rotation degrees", (fixture) => {
    const names = ["a", "b", "y"];
    const calls = renderOne(
      "C-CODE",
      { w: fixture.w, h: fixture.h },
      {
        rotation: fixture.rotation,
        label: "block",
        pins: fixture.pins.map(([x, y], index) => ({
          id: names[index]!,
          name: names[index]!,
          dir: index === 2 ? "out" : "in",
          x: x!,
          y: y!,
        })),
      },
      { showPinNames: false },
    );
    const portLabels = calls.filter(
      (call) => call.op === "fillText" && names.includes(String(call.args[0])),
    );
    expect(portLabels).toHaveLength(3);
    for (const [index, call] of portLabels.entries()) {
      expect(call.world?.x).toBeCloseTo(fixture.labels[index]![0]!);
      expect(call.world?.y).toBeCloseTo(fixture.labels[index]![1]!);
    }
    const connectors = calls.filter((call) => call.op === "arc");
    expect(connectors).toHaveLength(3);
    for (const [index, call] of connectors.entries()) {
      expect(call.args.slice(0, 2)).toEqual(fixture.pins[index]);
      expect(call.world?.x).toBeCloseTo(fixture.pins[index]![0]!);
      expect(call.world?.y).toBeCloseTo(fixture.pins[index]![1]!);
    }
  });

  it("centers operation captions under the glyph and keeps signal values centered", () => {
    for (const type of ["C-NOT", "C-AND", "C-OR", "C-NAND", "C-NOR", "C-XOR", "C-XNOR"]) {
      const label = renderOne(type).find(
        (call) => call.op === "fillText" && call.args[0] === type.slice(2),
      );
      expect(label?.args[1]).toBe(124);
      expect(label?.args[2]).toBe(109.6);
    }
    const input = renderOne("C-INPUT", { w: 28, h: 28 }, { label: "A", selected: true });
    expect(input.find((call) => call.op === "fillText" && call.args[0] === "0")?.args).toEqual([
      "0",
      114,
      94,
    ]);
    expect(input.filter((call) => call.op === "arcTo")).toHaveLength(4);
  });

  it("uses a quiet object outline for hover and a confident outline for selection", () => {
    const idle = renderOne("C-AND");
    const hovered = renderOne("C-AND", undefined, { hovered: true });
    const selected = renderOne("C-AND", undefined, { selected: true });

    expect(idle.filter((call) => call.op === "arcTo")).toHaveLength(4);
    expect(hovered.filter((call) => call.op === "arcTo")).toHaveLength(8);
    expect(selected.filter((call) => call.op === "arcTo")).toHaveLength(8);
  });

  it("does not report an unsampled lamp as a known zero", () => {
    expect(texts(renderOne("C-LED", { w: 28, h: 28 }, { label: "Y" }))).toEqual(
      expect.arrayContaining(["Y", "–"]),
    );
    expect(texts(renderOne("C-LED", { w: 28, h: 28 }, { label: "Y", value: "X" }))).toEqual(
      expect.arrayContaining(["Y", "X"]),
    );
    expect(texts(renderOne("C-OUTPUT", { w: 48, h: 40 }, { label: "Y", value: "1010" }))).toEqual(
      expect.arrayContaining(["Y", "1010"]),
    );
  });

  it("renders LED output as an explicit labeled value instead of a floating status dot", () => {
    const off = renderOne("C-LED", { w: 28, h: 28 }, { label: "Y", value: "0" });
    const on = renderOne("C-LED", { w: 28, h: 28 }, { label: "Y", value: "1" });

    expect(off.filter((call) => call.op === "arcTo")).toHaveLength(4);
    expect(
      off
        .filter((call) => call.op === "arc")
        .every((call) => typeof call.args[2] === "number" && call.args[2] <= 4),
    ).toBe(true);
    expect(texts(off)).toEqual(expect.arrayContaining(["Y", "0"]));
    expect(texts(on)).toEqual(expect.arrayContaining(["Y", "1"]));
    expect(on.filter((call) => call.op === "fill")).toHaveLength(
      off.filter((call) => call.op === "fill").length,
    );
  });
});

describe("canvas electrical crossing cues", () => {
  const crossing: Scene = {
    gridSize: 20,
    components: [],
    showLabels: true,
    wires: [
      {
        id: "a",
        value: "1",
        label: "A",
        points: [
          { x: 10, y: 50 },
          { x: 110, y: 50 },
        ],
      },
      {
        id: "b",
        selected: true,
        points: [
          { x: 50, y: 10 },
          { x: 50, y: 110 },
        ],
      },
    ],
  };
  const draw = (scene: Scene, zoom = 1) => {
    const { ctxAsDom, calls } = recorderCtx();
    const renderer = new CanvasRenderer(makeCanvas(ctxAsDom), { x: 0, y: 0, zoom }, scene);
    (renderer as unknown as { draw(): void }).draw();
    return calls;
  };

  it("paints a visible lower-route gap including its selected halo, without a fake junction dot", () => {
    const calls = draw(crossing);
    expect(
      lineTos(calls).filter((call) => call.args[0] === 50 && call.args[1] === 45.5),
    ).toHaveLength(2);
    expect(
      calls.filter((call) => call.op === "moveTo" && call.args[0] === 50 && call.args[1] === 54.5),
    ).toHaveLength(2);
    expect(
      calls.some((call) => call.op === "arc" && call.args[0] === 50 && call.args[1] === 50),
    ).toBe(false);
    expect(texts(calls)).toContain("A");
  });

  it("fills one dot for a saved junction and keeps member routes continuous", () => {
    const calls = draw({
      ...crossing,
      junctions: [{ id: "j", x: 50, y: 50, wireIds: ["a", "b"], value: "1" }],
    });
    expect(
      calls.filter((call) => call.op === "arc" && call.args[0] === 50 && call.args[1] === 50),
    ).toHaveLength(1);
    expect(lineTos(calls).some((call) => call.args[0] === 50 && call.args[1] === 45.5)).toBe(false);
  });

  it("keeps a timed pulse from temporarily filling the separation", () => {
    const calls = draw({
      ...crossing,
      wires: crossing.wires.map((wire) =>
        wire.id === "b" ? { ...wire, value: "1", flowT: 0.4 } : wire,
      ),
    });
    expect(lineTos(calls).some((call) => call.args[0] === 50 && call.args[1] === 54)).toBe(false);
  });
  it("refreshes cached gaps when routes move and keeps the gap size correct after zoom", () => {
    const { ctxAsDom, calls } = recorderCtx();
    const renderer = new CanvasRenderer(makeCanvas(ctxAsDom), { x: 0, y: 0, zoom: 1 }, crossing);
    const seam = renderer as unknown as { draw(): void };
    seam.draw();
    calls.length = 0;
    renderer.setScene({
      ...crossing,
      wires: crossing.wires.map((wire) =>
        wire.id === "b"
          ? {
              ...wire,
              points: [
                { x: 70, y: 10 },
                { x: 70, y: 110 },
              ],
            }
          : wire,
      ),
    });
    seam.draw();
    expect(lineTos(calls).some((call) => call.args[0] === 70 && call.args[1] === 45.5)).toBe(true);
    calls.length = 0;
    renderer.setCamera({ x: 0, y: 0, zoom: 2 });
    seam.draw();
    expect(lineTos(calls).some((call) => call.args[0] === 70 && call.args[1] === 47.75)).toBe(true);
  });
});
