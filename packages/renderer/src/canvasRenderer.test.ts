import { describe, expect, it } from "vitest";
import { CanvasRenderer } from "./canvasRenderer";
import type { Camera, RenderComponent, Scene } from "./types";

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
function renderOne(typeId: string, size = { w: 48, h: 40 }): Call[] {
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
/** Negation bubble: r=3.2 arc centered on the gate output pin (145, 100). */
const hasBubble = (calls: Call[]) =>
  calls
    .filter((c) => c.op === "arc")
    .some((c) => c.args[0] === 145 && c.args[1] === 100 && c.args[2] === 3.2);

describe("canvasRenderer symbol differentiation", () => {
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
    expect(hasBubble(renderOne("C-XNOR"))).toBe(true);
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

  it("shapes INPUT as a rounded-left pad and OUTPUT as a right-pointing probe", () => {
    const input = renderOne("C-INPUT", { w: 28, h: 28 });
    const output = renderOne("C-OUTPUT", { w: 28, h: 28 });
    const inputArcTos = input.filter((c) => c.op === "arcTo");
    const outputArcTos = output.filter((c) => c.op === "arcTo");
    // INPUT rounds only its two left corners; OUTPUT is a plain arrow-head polygon
    expect(inputArcTos.length).toBe(2);
    expect(outputArcTos.length).toBe(0);
    // arrow tip on the right edge midpoint (x+w-2, y+h/2)
    expect(lineTos(output).some((c) => c.args[0] === 126 && c.args[1] === 94)).toBe(true);
    expect(lineTos(input).some((c) => c.args[0] === 126)).toBe(false);
  });
});
