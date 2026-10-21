// @vitest-environment jsdom
import * as THREE from "three";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Project } from "../model/types";
import { Engine } from "../sim/engine";
import { GateJunctionFaces3D, junctionReadoutPins3D, observedJunctions3D } from "./gateJunction3d";
import { observedSignalAnnotations, SignalLabels3D } from "./signalExplanation3d";

afterEach(() => vi.restoreAllMocks());

function context() {
  return {
    setTransform: vi.fn(), save: vi.fn(), restore: vi.fn(), clip: vi.fn(), clearRect: vi.fn(),
    beginPath: vi.fn(), moveTo: vi.fn(), lineTo: vi.fn(), quadraticCurveTo: vi.fn(), closePath: vi.fn(),
    stroke: vi.fn(), fill: vi.fn(), fillText: vi.fn(), roundRect: vi.fn(), arc: vi.fn(), setLineDash: vi.fn(),
  } as unknown as CanvasRenderingContext2D;
}

describe("gate face readout coverage", () => {
  it.each([0, 1, 2, 3] as const)("keeps every uncovered pin's external fallback in rotation %i", (rot) => {
    const project: Project = { id: "readouts", name: "Readouts", main: "main", updatedAt: 0, circuits: {
      main: { id: "main", name: "Main", wires: [], notes: [], parts: ["and", "nand", "not", "buf"].map((kind, index) => ({
        id: kind, kind, x: index * 12, y: 0, rot, props: {},
      })) },
    } };
    const engine = new Engine(); engine.compile(project, "main");
    const faces = observedJunctions3D(project, "main", engine, [], () => .2, { detail: "all" });
    const pins = (id: string) => junctionReadoutPins3D(faces.find((face) => face.id === id)!);
    expect(pins("and")).toEqual(["i0", "i1", "o"]);
    // The inversion mark occupies NAND's output readout; narrow unary faces have no numeral plates.
    expect(pins("nand")).toEqual(["i0", "i1"]);
    expect(pins("not")).toEqual([]);
    expect(pins("buf")).toEqual([]);
  });

  it.each(["not", "buf", "and"])("subtracts only the rule and values actually painted on a readable %s face", (kind) => {
    const ctx = context();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx);
    const project: Project = { id: "fallback", name: "Fallback", main: "main", updatedAt: 0, circuits: {
      main: { id: "main", name: "Main", notes: [], parts: [
        { id: "a", kind: "switch", x: 0, y: 0, rot: 0, props: {} },
        { id: "gate", kind, x: 8, y: 0, rot: 0, props: {} },
      ], wires: [
        { id: "input", from: { part: "a", pin: "o" }, to: { part: "gate", pin: "i0" } },
        ...(kind === "and" ? [{ id: "second", from: { part: "a", pin: "o" }, to: { part: "gate", pin: "i1" } }] : []),
      ] },
    } };
    const engine = new Engine(); engine.compile(project, "main");
    const host = document.createElement("div");
    const faces = new GateJunctionFaces3D(host);
    const labels = new SignalLabels3D(host);
    const face = observedJunctions3D(project, "main", engine, ["gate"], () => .2)[0]!;
    faces.sync([face], "Observed gate");
    labels.sync(observedSignalAnnotations(project, "main", engine, ["gate"], () => .2));
    const center = new THREE.Vector3((face.bounds.x + face.bounds.w / 2) * .1, .211, (face.bounds.y + face.bounds.h / 2) * .1);
    const camera = new THREE.PerspectiveCamera(45, 1, .01, 100);
    camera.position.copy(center).add(new THREE.Vector3(0, 2, 2));
    camera.lookAt(center); camera.updateMatrixWorld();
    faces.layout(true, camera, 100);
    expect(faces.isVisible("gate")).toBe(true);
    const unary = kind !== "and";
    // Exercise the renderer coverage callback used by Scene3D, rather than a synthetic policy.
    labels.layout(true, (annotation) => ({ x: 250, y: annotation.equation ? 200 : 50, z: 0 }), 500, 300,
      (part, pin) => faces.explains(part, pin));
    const equation = labels.billboards.querySelector<HTMLElement>(".cs-signal3d-equation")!;
    expect(equation.textContent).toBe(kind === "not" ? "NOT 0 → 1" : kind === "buf" ? "0 → 0" : "0 AND 0 → 0");
    expect(equation.hidden).toBe(!unary);
    expect(faces.explains("gate")).toBe(!unary);
    expect(ctx.fillText).toHaveBeenCalledWith(unary ? face.rule.symbol : kind.toUpperCase(), expect.any(Number), expect.any(Number));
    const ports = [...labels.billboards.querySelectorAll<HTMLElement>(".cs-signal3d-port")];
    expect(ports.every((port) => port.hidden === !unary)).toBe(true);
    expect(labels.element.querySelectorAll('[role="img"]:not([hidden])')).toHaveLength(unary ? 3 : 4);
    faces.dispose(); labels.dispose();
  });
});
