import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { createLogicMachine3D } from "./logicMachine3d";
import { LIBRARY } from "../model/library";
const make = (kind: "and" | "or" | "xor" = "and") => createLogicMachine3D(.5, .4, LIBRARY[kind]!.geom({ inputs: 2, bits: 1 }).pins, {
  cachedGeo: (_key, make) => make(), shared: (_key, make) => make(), label: () => new THREE.Texture(),
}, kind);
describe("shared logic instruments", () => {
  it.each(["and", "or", "xor"] as const)("%s displays the simulator output even before it settles", kind => {
    const view = make(kind);
    // Deliberately supply a transient output different from the combinational answer.
    // Rendering must never recompute it and hide an actual simulator transition.
    view.update([{ v: 1, u: 0 }, { v: 0, u: 0 }], { v: 0, u: 1 });
    expect(view.group.getObjectByName("output-state-X")!.visible).toBe(true);
    expect(view.group.getObjectByName("output-state-0")!.visible).toBe(false);
    expect(view.group.getObjectByName("output-state-1")!.visible).toBe(false);
    expect(view.setDetail(false)).toBe(true);
    view.update([{ v: 1, u: 0 }, { v: 1, u: 0 }], { v: 1, u: 0 });
    view.setDetail(true);
    expect(view.group.getObjectByName("output-state-1")!.visible).toBe(true);
    expect(view.group.getObjectByName("output-state-X")!.visible).toBe(false);
  });
});
describe("AND state machine illustration", () => {
  it.each([[0, 0], [0, 1], [1, 0], [1, 1]])("shows %i AND %i without inventing transport delays", (a, b) => {
    const view = make();
    view.update([{ v: a!, u: 0 }, { v: b!, u: 0 }], { v: a! & b!, u: 0 });
    expect(view.group.userData.machine).toEqual({ inputs: [String(a), String(b)], output: String(a! & b!) });
    const path = view.group.getObjectByName("output-path") as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
    expect(path.material.color.getHexString()).toBe(a! & b! ? "25c997" : "667580");
    expect(view.group.getObjectByName("and-center")).toBeDefined();
    expect(view.group.getObjectByName("and-shutter-0")).toBeUndefined();
    path.geometry.computeBoundingBox();
    const end = path.geometry.boundingBox!.max.x + path.position.x;
    const start = path.geometry.boundingBox!.min.x + path.position.x;
    expect(end).toBeCloseTo(.5, 2);
    expect(start).toBeLessThan(.5 * .68);
  });
  it("updates the full output path immediately with and without reduced motion", () => {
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
