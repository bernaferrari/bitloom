import { describe, expect, it } from "vitest";
import { CanvasRenderer } from "./canvasRenderer";
import type { Camera, Point, RenderComponent, Scene } from "./types";

// Node test env: the renderer constructor reads window.devicePixelRatio.
const globalScope = globalThis as Record<string, unknown>;
globalScope.window = { devicePixelRatio: 1 };

type Call = { op: string; args: unknown[] };

/** Records every 2D-context op so tests can assert on drawn geometry. */
function recorderCtx() {
  const calls: Call[] = [];
  const rec =
    (op: string) =>
    (...args: unknown[]) => {
      calls.push({ op, args });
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
  };
  return canvas as unknown as HTMLCanvasElement;
}

/** Draws one component through the real drawComponent path and returns the ops. */
function renderOne(
  typeId: string,
  size = { w: 48, h: 40 },
  patch: Partial<RenderComponent> = {},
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
  const scene = { components: [comp], wires: [] } as unknown as Scene;
  const camera: Camera = { x: 0, y: 0, zoom: 1 };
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

  it("draws an output bubble on NAND/NOR that AND/OR lack", () => {
    for (const base of ["C-AND", "C-OR"]) {
      expect(hasBubble(renderOne(base))).toBe(false);
    }
    for (const comp of ["C-NAND", "C-NOR"]) {
      const calls = renderOne(comp);
      expect(hasBubble(calls)).toBe(true);
      expect(texts(calls)).toContain(comp.replace("C-", ""));
    }
    // XNOR keeps its pre-existing bubble via the same helper
    const xnor = renderOne("C-XNOR");
    expect(hasBubble(xnor)).toBe(true);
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

  it("integrates inverted output bubbles without painting a duplicate connector", () => {
    const and = renderOne("C-AND");
    const nand = renderOne("C-NAND");
    const hasOutputPort = (calls: Call[]) =>
      calls
        .filter((call) => call.op === "arc")
        .some((call) => call.args[0] === 148 && call.args[1] === 100);

    expect(hasOutputPort(and)).toBe(true);
    expect(hasOutputPort(nand)).toBe(false);
    expect(hasBubble(nand)).toBe(true);
  });

  it("joins the NOT inversion bubble to the gate body", () => {
    const not = renderOne("C-NOT");
    const bubble = not
      .filter((call) => call.op === "arc")
      .find((call) => call.args[0] === 148 && call.args[1] === 100);

    expect(bubble?.args[2]).toBe(2.6);
    expect(lineTos(not).some((call) => call.args[0] === 145.4 && call.args[1] === 100)).toBe(true);
  });

  it("uses a quiet object outline for hover and a confident outline for selection", () => {
    const idle = renderOne("C-AND");
    const hovered = renderOne("C-AND", undefined, { hovered: true });
    const selected = renderOne("C-AND", undefined, { selected: true });

    expect(idle.filter((call) => call.op === "arcTo")).toHaveLength(0);
    expect(hovered.filter((call) => call.op === "arcTo")).toHaveLength(4);
    expect(selected.filter((call) => call.op === "arcTo")).toHaveLength(4);
  });

  it("renders LED output as an explicit labeled value instead of a floating status dot", () => {
    const off = renderOne("C-LED", { w: 28, h: 28 }, { label: "Y" });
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
