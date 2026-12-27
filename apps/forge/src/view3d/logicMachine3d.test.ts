import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { createLogicMachine3D } from "./logicMachine3d";
import { MACHINE_SIGNAL } from "./tokens3d";
import { LIBRARY } from "../model/library";
const paint = (view: ReturnType<typeof createLogicMachine3D>, id: string) =>
  `#${(view.group.getObjectByName(`${id}-glass`) as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>).material.color.getHexString()}`;
const make = (kind: "and" | "or" | "xor" | "nor" | "nand" | "xnor" = "and") => createLogicMachine3D(.5, .4, LIBRARY[kind]!.geom({ inputs: 2, bits: 1 }).pins, {
  cachedGeo: (_key, make) => make(), shared: (_key, make) => make(), label: () => new THREE.Texture(),
  finish: [new THREE.MeshBasicMaterial(), new THREE.MeshBasicMaterial()],
}, kind);
describe("shared logic instruments", () => {
  it.each(["and", "or", "xor", "nor", "nand", "xnor"] as const)("%s displays the simulator output even before it settles", kind => {
    const view = make(kind);
    // Deliberately supply a transient output different from the combinational answer.
    // Rendering must never recompute it and hide an actual simulator transition.
    view.update([{ v: 1, u: 0 }, { v: 0, u: 0 }], { v: 0, u: 1 });
    expect(view.group.getObjectByName("output-state-X")!.visible).toBe(true);
    expect(view.group.getObjectByName("output-state-0")!.visible).toBe(false);
    expect(view.group.getObjectByName("output-state-1")!.visible).toBe(false);
    const glass = view.group.getObjectByName("output-glass") as THREE.Mesh;
    expect(paint(view, "output")).toBe(MACHINE_SIGNAL.x);
    const at = glass.getWorldPosition(new THREE.Vector3());
    expect(view.setDetail(false)).toBe(true);
    view.update([{ v: 1, u: 0 }, { v: 1, u: 0 }], { v: 1, u: 0 });
    expect(glass.getWorldPosition(new THREE.Vector3())).toEqual(at);
    expect(paint(view, "output")).toBe(MACHINE_SIGNAL.high);
    expect(view.group.getObjectByName("output-state-1")!.parent!.visible).toBe(false);
    view.setDetail(true);
    expect(view.group.getObjectByName("output-state-1")!.visible).toBe(true);
    expect(view.group.getObjectByName("output-state-X")!.visible).toBe(false);
  });
});
describe("AND readings", () => {
  it.each([[0, 0], [0, 1], [1, 0], [1, 1]])("shows %i AND %i without inventing transport delays", (a, b) => {
    const view = make();
    view.update([{ v: a!, u: 0 }, { v: b!, u: 0 }], { v: a! & b!, u: 0 });
    expect(view.group.userData.machine).toEqual({ inputs: [String(a), String(b)], output: String(a! & b!) });
    // Every light sits on the gate's face, next to the pin it reads.
    const colour = (bit: number) => bit ? MACHINE_SIGNAL.high : MACHINE_SIGNAL.low;
    expect(["input-0", "input-1", "output"].map((id) => paint(view, id))).toEqual([a!, b!, a! & b!].map(colour));
    const x = (id: string) => view.group.getObjectByName(`${id}-glass`)!.position.x;
    expect(x("input-0")).toBeLessThan(.5 * .25);
    expect(x("output")).toBeGreaterThan(.5 * .75);
  });
  it("updates the output immediately with and without reduced motion", () => {
    const view = make(), low = [{ v: 0, u: 0 }, { v: 0, u: 0 }], high = [{ v: 1, u: 0 }, { v: 1, u: 0 }];
    view.update(low, { v: 0, u: 0 });
    view.update(high, { v: 1, u: 0 }, true);
    expect(view.group.userData.machine.output).toBe("1");
    view.advance(.06);
    view.update(low, { v: 0, u: 0 }, true);
    view.advance(0, true);
    expect(view.group.getObjectByName("output-state-0")!.visible).toBe(true);
    expect(view.advance(.1)).toBe(false);
    view.update([{ v: 0, u: 1 }, { v: 0, u: 0 }], { v: 0, u: 0 });
    expect(view.group.userData.machine).toEqual({ inputs: ["X", "0"], output: "0" });
  });
});
