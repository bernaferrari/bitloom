// @vitest-environment jsdom
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { partGeom, propsOf } from "../model/library";
import type { Part, Project } from "../model/types";
import { partDecal, sigShown, topKey, type TopInput } from "../view3d/tokens3d";
import { PartBody, type Sig } from "./PartBody";
import { drivenInputDisplay } from "./inputControls";

const part = (kind: string): Part => ({ id: "boundary", kind, x: 0, y: 0, rot: 0, props: kind === "number" ? { bits: 4 } : {} });
const project: Project = { id: "driven-plates", name: "Driven plates", main: "main", circuits: {}, updatedAt: 1 };
function top(component: Part, signal: Sig | undefined, inputDriven = true): TopInput {
  return { part: component, props: propsOf(component), ...partGeom(component, project), sig: signal ? { o: signal } : {}, input: 0, inputDriven };
}
function body(component: Part, signal: Sig | undefined, inputDriven = true) {
  const t = top(component, signal, inputDriven);
  const host = document.createElement("div");
  host.innerHTML = renderToStaticMarkup(<svg><PartBody {...t} chip={undefined} sigKey="observed" /></svg>);
  return host;
}
let fillText: ReturnType<typeof vi.fn>;
let fills: string[];
let strokes: string[];
beforeEach(() => {
  fillText = vi.fn(); fills = []; strokes = [];
  vi.stubGlobal("Path2D", class { constructor(public path: string) {} });
  const context = { scale() {}, translate() {}, save() {}, restore() {}, rotate() {}, fillText,
    fill(path: { path: string }) { fills.push(path.path); }, stroke(path: { path: string }) { strokes.push(path.path); },
    createLinearGradient() { return { addColorStop() {} }; },
  };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context as unknown as CanvasRenderingContext2D);
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe("parent-driven input plates", () => {
  it("never invents zero for absent, fully unknown, or partially unknown parent values", () => {
    expect(drivenInputDisplay(undefined, 1).text).toBe("X");
    expect(drivenInputDisplay({ v: 0, u: 15 }, 4).text).toBe("XXXX");
    expect(drivenInputDisplay({ v: 9, u: 2 }, 4).text).toBe("10X1");
  });

  it.each(["switch", "number"])("renders the driven %s as an observed 2D plate without manual affordances", (kind) => {
    const component = part(kind), width = kind === "number" ? 4 : 1;
    const drawn = body(component, { v: 0, u: kind === "number" ? 15 : 1, w: width });
    expect(drawn.querySelector("[data-driven-input]")?.textContent).toBe(kind === "number" ? "XXXX" : "X");
    expect(drawn.querySelector(".interactive, [data-number-step]")).toBeNull();
    expect(body(component, { v: 1, u: 0, w: width }, false).querySelector(kind === "number" ? "[data-number-step]" : ".interactive")).not.toBeNull();
  });

  it("draws the exact partial-unknown word on a 3D number plate without stepper engraving", () => {
    const t = top(part("number"), { v: 9, u: 2, w: 4 });
    partDecal(t);
    expect(fillText.mock.calls.map((call) => call[0])).toEqual(["10X1"]);
    expect(fills).toHaveLength(1);
    expect(strokes).toHaveLength(2);
  });

  it("draws X on a driven 3D switch without a toggle handle", () => {
    partDecal(top(part("switch"), { v: 0, u: 1, w: 1 }));
    expect(fillText.mock.calls.map((call) => call[0])).toEqual(["X"]);
    expect(fills).toHaveLength(1);
  });

  it("invalidates 3D plates for parent value or unknown-mask changes, while ignoring local switch state", () => {
    const t = top(part("number"), { v: 0, u: 15, w: 4 });
    expect(sigShown(t, "o")).toBe(true);
    const unknown = topKey(t);
    expect(topKey({ ...t, input: 15 })).toBe(unknown);
    expect(topKey({ ...t, sig: { o: { v: 0, u: 0, w: 4 } } })).not.toBe(unknown);
    expect(topKey({ ...t, sig: { o: { v: 1, u: 0, w: 4 } } })).not.toBe(unknown);
    expect(sigShown({ ...t, inputDriven: false }, "o")).toBe(false);
  });
});
