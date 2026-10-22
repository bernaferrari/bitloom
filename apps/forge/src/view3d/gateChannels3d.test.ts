import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { Engine } from "../sim/engine";
import type { Project } from "../model/types";
import { gateSignalPaths3D, observedJunctions3D } from "./gateJunction3d";
import { GateChannels3D } from "./gateChannels3d";
import { openTerminalGeometry } from "./terminal3d";

it("leaves the gate terminal open above the cable rather than hiding its access lead under a roof", () => {
  const geometry = openTerminalGeometry();
  const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geometry, material); mesh.updateMatrixWorld();
  const hits = new THREE.Raycaster(new THREE.Vector3(0, .1, 0), new THREE.Vector3(0, -1, 0)).intersectObject(mesh);
  expect(hits.length).toBeGreaterThan(0);
  expect(Math.max(...hits.map((hit) => hit.point.y))).toBeCloseTo(.004);
  geometry.dispose(); material.dispose();
});

describe("exposed gate channels", () => {
  it.each([0, 1, 2, 3] as const)("shares one continuous visible path between the conductor meshes and markers at rotation %i", (rot) => {
    const project: Project = { id: "p", name: "P", main: "m", updatedAt: 0, circuits: { m: { id: "m", name: "M", notes: [], wires: [], parts: [
      { id: "gate", kind: "and", x: 3, y: 5, rot, props: {} },
    ] } } };
    const engine = new Engine(); engine.compile(project, "m");
    const face = observedJunctions3D(project, "m", engine, ["gate"], () => .11)[0]!;
    const paths = gateSignalPaths3D(face);
    for (const path of paths) {
      const input = path.dir === "in";
      const first = path.points[input ? 0 : path.points.length - 1]!;
      const second = path.points[input ? 1 : path.points.length - 2]!;
      expect(first.x).toBe(path.port.position.x); expect(first.y).toBe(path.port.position.y);
      expect(first.h).toBeCloseTo(.09);
      expect(Math.hypot(second.x - first.x, second.y - first.y)).toBeCloseTo(1.5);
      expect(second.h).toBeCloseTo(.09);
      const access = path.points[input ? 2 : path.points.length - 3]!;
      expect(access.x).toBeCloseTo(second.x); expect(access.y).toBeCloseTo(second.y);
      expect(access.h).toBeCloseTo(1.26);
    }
    const channels = new GateChannels3D();
    channels.sync(paths.map((path) => ({ points: path.points, color: "#d6ae6c" })));
    const mesh = channels.group.children[0] as THREE.InstancedMesh;
    expect(mesh.count).toBeGreaterThan(3);
    const matrix = new THREE.Matrix4(); mesh.getMatrixAt(0, matrix);
    expect(matrix.determinant()).toBeGreaterThan(0);
    const first = new THREE.Vector3(-.5, 0, 0).applyMatrix4(matrix);
    const last = new THREE.Vector3(.5, 0, 0).applyMatrix4(matrix);
    expect(first.y).toBeCloseTo(.009); expect(last.y).toBeCloseTo(.009);
    const color = new THREE.Color(); mesh.getColorAt(0, color);
    expect(color.getHexString()).toBe("d6ae6c");
    channels.sync([]); expect(mesh.count).toBe(0);
    channels.dispose();
  });
});
