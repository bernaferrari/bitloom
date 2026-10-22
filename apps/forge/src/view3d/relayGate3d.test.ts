import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { partGeom } from "../model/library";
import { Engine } from "../sim/engine";
import type { Project } from "../model/types";
import { createRelayGate3D, relayNetwork, type RelayKind } from "./relayGate3d";
const values = [{ v: 0, u: 0 }, { v: 1, u: 0 }, { v: 0, u: 1 }];
function fixture(kind: RelayKind) {
  const project: Project = { id: "p", name: "Relay", main: "c", updatedAt: 0, circuits: { c: { id: "c", name: "c", notes: [], parts: [
    { id: "a", kind: "number", x: 0, y: 0, rot: 0, props: { bits: 1 } },
    { id: "b", kind: "number", x: 0, y: 4, rot: 0, props: { bits: 1 } },
    { id: "gate", kind, x: 5, y: 0, rot: 0, props: { bits: 1 } },
  ], wires: [{ id: "a", from: { part: "a", pin: "o" }, to: { part: "gate", pin: "i0" } },
    ...(kind === "not" ? [] : [{ id: "b", from: { part: "b", pin: "o" }, to: { part: "gate", pin: "i1" } }])], } } };
  return project;
}

describe("ideal relay teaching mechanisms", () => {
  it.each(["and", "or", "not"] as const)("the %s contact network agrees with the actual engine, including unknown inputs", kind => {
    for (const a of values) for (const b of values) {
      const project = fixture(kind), engine = new Engine();
      project.circuits.c!.wires = project.circuits.c!.wires.filter(wire => !(wire.id === "a" && a.u) && !(wire.id === "b" && b.u));
      engine.compile(project, "c");
      engine.setInput("a", a.v); engine.setInput("b", b.v);
      const inputPins = partGeom(project.circuits.c!.parts[2]!, project).pins.filter(pin => pin.dir === "in");
      const inputs = inputPins.map(pin => engine.value(engine.netAt("gate", pin.id, "in"), 1));
      const actual = engine.value(engine.netAt("gate", "o", "out"), 1);
      expect(relayNetwork(kind, inputs).output).toBe(actual.u ? "X" : actual.v);
    }
  });
  it.each(["and", "or", "not"] as const)("the %s contacts physically touch only when closed, and fit the original footprint", kind => {
    const project = fixture(kind), g = partGeom(project.circuits.c!.parts[2]!, project);
    const geometries = new Map<string, THREE.BufferGeometry>(), materials = new Map<string, THREE.Material>(), textures: THREE.Texture[] = [];
    const view = createRelayGate3D(kind, g.w * .1, g.h * .1, g.pins, {
      cachedGeo: (key, make) => { if (!geometries.has(key)) geometries.set(key, make()); return geometries.get(key)!; },
      shared: <T extends THREE.Material>(key: string, make: () => T) => { if (!materials.has(key)) materials.set(key, make()); return materials.get(key)! as T; },
      label: () => { const texture = new THREE.Texture(); textures.push(texture); return texture; },
    });
    for (const input of values) {
      view.update(view.inputPins.map(() => input), { v: 0, u: input.u }); view.group.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(view.group);
      expect(box.min.x).toBeGreaterThanOrEqual(-.001); expect(box.max.x).toBeLessThanOrEqual(g.w * .1 + .001);
      expect(box.min.z).toBeGreaterThanOrEqual(-.001); expect(box.max.z).toBeLessThanOrEqual(g.h * .1 + .001);
      expect(box.max.y).toBeLessThanOrEqual(view.topHeight);
      if (kind === "and" || kind === "or") {
        const base = view.group.getObjectByName("relay-recessed-base")!;
        const ray = new THREE.Raycaster(new THREE.Vector3(g.w * .1 - .02, 1, .02), new THREE.Vector3(0, -1, 0));
        expect(ray.intersectObject(base)).toHaveLength(0); // The symbolic outline excludes the rectangular corner.
        ray.ray.origin.z = g.h * .05;
        expect(ray.intersectObject(base).length).toBeGreaterThan(0); // The nose still reaches the output.
        if (kind === "or") {
          ray.ray.origin.x = .015;
          expect(ray.intersectObject(base)).toHaveLength(0); // OR has its recognizable concave input edge.
        }
      }
      view.inputPins.forEach((_, index) => {
        const winding = view.group.getObjectByName(`relay-winding-${index}`) as THREE.Mesh;
        const windingBox = new THREE.Box3().setFromObject(winding);
        const leftFlange = new THREE.Box3().setFromObject(view.group.getObjectByName(`relay-flange-${index}-left`)!);
        const rightFlange = new THREE.Box3().setFromObject(view.group.getObjectByName(`relay-flange-${index}-right`)!);
        expect(windingBox.min.x - leftFlange.max.x).toBeGreaterThan(.001);
        expect(rightFlange.min.x - windingBox.max.x).toBeGreaterThan(.001);
        const windingPoints = winding.geometry.getAttribute("position");
        for (let vertex = 0; vertex < windingPoints.count; vertex++)
          expect(Math.hypot(windingPoints.getY(vertex) - .062, windingPoints.getZ(vertex) - view.inputPins[index]!.at * .1)).toBeGreaterThan(.014);
        if (kind === "or") {
          const rim = view.group.getObjectByName("relay-symbol-rim")!;
          for (const name of [`relay-winding-${index}`, `relay-bobbin-${index}`, `relay-flange-${index}-left`, `relay-flange-${index}-right`]) {
            const bounds = new THREE.Box3().setFromObject(view.group.getObjectByName(name)!);
            for (const x of [bounds.min.x, bounds.max.x]) for (const z of [bounds.min.z, bounds.max.z]) {
              const ray = new THREE.Raycaster(new THREE.Vector3(x, 1, z), new THREE.Vector3(0, -1, 0));
              expect(ray.intersectObject(rim), `${name} clears the curved OR rim`).toHaveLength(0);
              expect(ray.intersectObject(view.group.getObjectByName("relay-recessed-base")!).length).toBeGreaterThan(0);
            }
          }
        }
        for (const name of ["feed", "return"]) {
          const lead = view.group.getObjectByName(`relay-coil-${name}-${index}`) as THREE.Mesh;
          const points = lead.geometry.getAttribute("position"), row = view.inputPins[index]!.at * .1;
          for (let vertex = 0; vertex < points.count; vertex++) {
            const x = points.getX(vertex);
            if (x < .0535 || x > .0985) continue;
            expect(Math.hypot(points.getY(vertex) - .062, points.getZ(vertex) - row), `${kind} coil ${name} stays outside its iron core`).toBeGreaterThan(.012);
          }
        }
        const contact = view.group.getObjectByName(`relay-contact-${index}`)!;
        if (input.u) { expect(contact.visible).toBe(false); return; }
        const { length, alongZ, fixed } = contact.userData.contact;
        const tip = contact.localToWorld(new THREE.Vector3(alongZ ? 0 : length, 0, alongZ ? length : 0));
        const gap = tip.distanceTo(new THREE.Vector3(...fixed as [number, number, number]));
        const closed = kind === "not" ? !input.v : !!input.v;
        if (closed) {
          expect(gap).toBeLessThan(.00001);
          const pad = new THREE.Box3().setFromObject(view.group.getObjectByName(`relay-fixed-${index}`)!);
          const blade = new THREE.Box3().setFromObject(contact.getObjectByName("relay-blade")!);
          expect(blade.min.y).toBeCloseTo(pad.max.y, 6); // Actual surfaces touch; no floating gold bead.
        } else expect(gap).toBeGreaterThan(.02);
      });
      view.group.traverse(object => { if (object instanceof THREE.Mesh) expect([...object.geometry.getAttribute("position").array].every(Number.isFinite)).toBe(true); });
    }
    const pose = () => {
      const pivot = view.group.getObjectByName("relay-contact-0")!;
      return Math.abs(kind === "and" ? pivot.rotation.x : pivot.rotation.z);
    };
    const set = (v: number, animate = false) => view.update(view.inputPins.map(() => ({ v, u: 0 })), { v: kind === "not" ? v ^ 1 : v, u: 0 }, animate);
    set(0);
    const resting = pose();
    const armature = view.group.getObjectByName("relay-armature-0")!;
    const restX = armature.position.x;
    set(1, true);
    expect(pose()).toBeCloseTo(resting); // No jump at the start of a transition.
    view.advance(.12);
    expect(pose()).toBeCloseTo(.26);
    expect(armature.position.x).toBeLessThan(restX);
    view.group.updateMatrixWorld(true);
    const moving = view.group.getObjectByName("relay-contact-0")!;
    const alongZ = kind === "and", bladeLength = moving.userData.contact.length;
    const attachment = moving.localToWorld(new THREE.Vector3(alongZ ? 0 : bladeLength * .42, .0205, alongZ ? bladeLength * .42 : 0));
    const linkTip = view.group.getObjectByName("relay-link-0")!.localToWorld(new THREE.Vector3(0, .5, 0));
    expect(linkTip.distanceTo(attachment)).toBeLessThan(1e-6); // Actuator stays attached throughout travel.
    const springAttachment = moving.localToWorld(new THREE.Vector3(alongZ ? 0 : bladeLength * .42, .014, alongZ ? bladeLength * .42 : 0));
    const springTip = view.group.getObjectByName("relay-return-spring-0")!.localToWorld(new THREE.Vector3(0, .5, 0));
    expect(springTip.distanceTo(springAttachment)).toBeLessThan(1e-6);
    set(0, true); // Rapid reversal continues from the visible position.
    expect(pose()).toBeCloseTo(.26);
    view.advance(.24);
    expect(pose()).toBeCloseTo(resting);
    set(1, true); view.advance(0, true);
    expect(pose()).toBeCloseTo(kind === "not" ? .52 : 0); // Reduced motion goes straight to the real state.
    geometries.forEach(geometry => geometry.dispose()); materials.forEach(material => material.dispose()); textures.forEach(texture => texture.dispose()); view.ownedMaterials.forEach(material => material.dispose());
  });
});
