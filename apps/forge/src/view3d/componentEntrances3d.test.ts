import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { partGeom } from "../model/library";
import type { Part, Project } from "../model/types";
import { carveComponentEntrances, componentEntrances, componentInspectionInset } from "./componentEntrances3d";
import { extrude, gateShape, roundedRectShape } from "./three-util";
const project: Project = { id: "p", name: "P", main: "c", updatedAt: 0, circuits: { inner: { id: "inner", name: "Inner", notes: [], wires: [], parts: [
  { id: "input", kind: "number", x: 0, y: 0, rot: 0, props: { bits: 8 } },
  { id: "output", kind: "probe", x: 5, y: 0, rot: 0, props: { bits: 8 } },
] } } };

describe("recessed component entrances", () => {
  it.each(["and", "or", "xor", "not", "nand", "nor", "xnor", "buf", "counter", "reg", "mux", "demux", "probe", "const", "clock", "number", "ram", "rom", "add", "cmp", "decoder", "dff", "screen", "hex", "seg7", "tag-send", "tag-recv", "chip"])("cuts genuine open cable bores into %s, retaining the surrounding shell", kind => {
    const part: Part = { id: "p", kind, x: 0, y: 0, rot: 0, props: { bits: 8, inputs: 3, circuit: "inner" } };
    const g = partGeom(part, project), w = g.w * .1, h = g.h * .1;
    const gate = ["and", "or", "xor", "not", "nand", "nor", "xnor", "buf"].includes(kind);
    const entrances = componentEntrances(g.pins, w, h);
    const source = extrude(gate ? gateShape(kind, w, h) : roundedRectShape(w, h, .04), .11, .009);
    if (gate) {
      const original = new THREE.Mesh(source.clone(), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
      original.updateMatrixWorld(true);
      for (const entrance of entrances) for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
        const ray = new THREE.Raycaster(new THREE.Vector3(
          entrance.x - entrance.dx * componentInspectionInset(w) + Math.cos(angle) * .021, .3,
          entrance.z - entrance.dz * componentInspectionInset(w) + Math.sin(angle) * .021), new THREE.Vector3(0, -1, 0));
        expect(ray.intersectObject(original).length, `${kind} well must be surrounded by the real shell`).toBeGreaterThan(0);
      }
      original.geometry.dispose(); original.material.dispose();
    }
    const geometry = carveComponentEntrances(source, entrances, gate ? { inspectionHeight: .119, inspectionInset: componentInspectionInset(w) } : {});
    const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geometry, material); mesh.updateMatrixWorld(true);
    for (const entrance of entrances) {
      const ray = new THREE.Raycaster(new THREE.Vector3(entrance.x + entrance.dx * .03, .009, entrance.z + entrance.dz * .03), new THREE.Vector3(-entrance.dx, 0, -entrance.dz), 0, .12);
      expect(ray.intersectObject(mesh), `${kind} cable blocked at ${JSON.stringify(entrance)}`).toHaveLength(0);
      if (gate) {
        const well = new THREE.Raycaster(new THREE.Vector3(entrance.x - entrance.dx * componentInspectionInset(w), .2, entrance.z - entrance.dz * componentInspectionInset(w)), new THREE.Vector3(0, -1, 0), 0, .2);
        expect(well.intersectObject(mesh)).toHaveLength(0);
      }
    }
    const shell = new THREE.Raycaster(new THREE.Vector3(w / 2, .3, h / 2), new THREE.Vector3(0, -1, 0));
    expect(shell.intersectObject(mesh).length).toBeGreaterThan(0);
    expect(geometry.groups.every(group => group.materialIndex === 0 || group.materialIndex === 1)).toBe(true);
    geometry.dispose(); material.dispose();
  });
});
