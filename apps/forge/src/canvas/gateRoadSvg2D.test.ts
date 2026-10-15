// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import type { Project, Rot } from "../model/types";
import { signalDisplay } from "../render/signalPresentation";
import { buildScene } from "./scene";
import { gateRoadGeometry, observeGateRoad } from "./gateRoad2D";
import { GateRoadFace2D, type GateRoadCopy } from "./gateRoadSvg2D";

const copy: GateRoadCopy = { rules: { both: "Both", all: "All", any: "Any", different: "Different", flip: "Flip", pass: "Pass through" }, invert: "Then invert", observed: "Observed port values", guide: "Output is the actual signal value." };
afterEach(() => document.body.replaceChildren());
function fixture(rot: Rot = 0) {
  const project: Project = { id: "junction", name: "Roads", updatedAt: 1, main: "main", circuits: { main: { id: "main", name: "Main", wires: [], notes: [], parts: [{ id: "g", kind: "nand", props: {}, rot, x: 10, y: 10 }] } } };
  const geometry = gateRoadGeometry(buildScene(project.circuits.main!, project).parts[0]!)!;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const parent = document.createElementNS(svg.namespaceURI, "g") as SVGGElement;
  svg.append(parent); document.body.append(svg);
  const face = new GateRoadFace2D(parent, geometry, copy);
  return { project, face, geometry };
}
describe("stationary 2D junction faces", () => {
  it("shows observed zero and unknown lanes, a separate inversion and recognizable gate identity", () => {
    const { project, face, geometry } = fixture();
    const original = JSON.stringify(project);
    face.update(observeGateRoad(geometry, (pin) => pin.spec.id === "i1" ? signalDisplay(0, 1, 1) : signalDisplay(0, 0, 1)));
    expect(face.element.querySelector('[data-junction-pin="g:i0"]')?.getAttribute("data-junction-value")).toBe("0");
    expect(face.element.querySelector('[data-junction-pin="g:i1"]')?.getAttribute("data-tone")).toBe("unknown");
    expect(face.element.querySelector('[data-junction-output="true"]')?.textContent).toBe("0");
    const inversion = face.element.querySelector("[data-junction-inversion]")!;
    expect(inversion.textContent).toBe("¬");
    expect(inversion.hasAttribute("data-junction-value")).toBe(false);
    expect(face.element.querySelector('[data-junction-stage="rule-to-invert"]')?.closest("[data-tone]")).toBeNull();
    expect(face.element.querySelector(".cs-junction-name")?.textContent).toBe("NAND");
    expect(face.element.getAttribute("aria-label")).toContain("NAND · Both · Then invert. Observed port values: 0, X → 0");
    expect(face.element.getAttribute("pointer-events")).toBe("none");
    expect(JSON.stringify(project)).toBe(original);
  });
  it("reuses the same lane nodes while current port observations change", () => {
    const { face, geometry } = fixture();
    const nodes = [...face.element.querySelectorAll("[data-junction-pin]")];
    face.update(observeGateRoad(geometry, () => signalDisplay(1, 0, 1)));
    expect(face.element.getAttribute("data-gate-output")).toBe("1");
    face.update(observeGateRoad(geometry, () => signalDisplay(0, 1, 1)));
    expect([...face.element.querySelectorAll("[data-junction-pin]")]).toEqual(nodes);
    expect(face.element.getAttribute("data-gate-output")).toBe("X");
    expect(face.element.querySelector('[data-junction-output="true"]')?.textContent).toBe("X");
  });
  it.each([0, 1, 2, 3] as const)("keeps rotation %s paths on the actual pins and text upright", (rot) => {
    const { face, geometry } = fixture(rot);
    const paths = [...face.element.querySelectorAll<SVGPathElement>(".cs-junction-road")];
    expect(paths[0]!.getAttribute("d")).toMatch(new RegExp(`^M${geometry.inputs[0]!.pin.pos.x * 10} ${geometry.inputs[0]!.pin.pos.y * 10}`));
    expect(paths.at(-1)!.getAttribute("d")).toMatch(new RegExp(`L${geometry.output.pin.pos.x * 10} ${geometry.output.pin.pos.y * 10}$`));
    expect([...face.element.querySelectorAll("text")].every((text) => !text.hasAttribute("transform"))).toBe(true);
  });
});
