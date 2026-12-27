import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { breakoutHousing, breakoutBitPath, breakoutChannels, BREAKOUT_ROOF_BOTTOM } from "./breakout3d";
import { CABLE_Y, CONDUCTOR_THICKNESS } from "./conductor3d";

describe("covered breakout sockets", () => {
  it.each([3, 8, 16])("leaves real cable openings at all %s contact rows", rows => {
    const material = new THREE.MeshBasicMaterial();
    const housing = breakoutHousing(.2, (rows + 1) * .1, .1, rows, material, material);
    housing.updateMatrixWorld(true);
    expect(housing.children.length).toBeLessThanOrEqual(2);
    expect(BREAKOUT_ROOF_BOTTOM).toBeGreaterThan(CABLE_Y + CONDUCTOR_THICKNESS / 2);
    for (let row = 1; row <= rows; row++) {
      const ray = new THREE.Raycaster(new THREE.Vector3(-.1, CABLE_Y, row * .1), new THREE.Vector3(1, 0, 0), 0, .4);
      expect(ray.intersectObject(housing, true)).toHaveLength(0);
    }
    const roof = new THREE.Raycaster(new THREE.Vector3(.1, 1, .1), new THREE.Vector3(0, -1, 0));
    expect(roof.intersectObject(housing, true)[0]!.point.y).toBeLessThan(CABLE_Y);
    const lip = new THREE.Raycaster(new THREE.Vector3(.04, 1, .1), new THREE.Vector3(0, -1, 0));
    expect(lip.intersectObject(housing, true)[0]!.point.y).toBeGreaterThan(BREAKOUT_ROOF_BOTTOM);
    housing.traverse(child => { if (child instanceof THREE.Mesh) child.geometry.dispose(); });
    material.dispose();
  });
});

describe("breakout cutaway", () => {
  it.each([1, 3, 8, 16])("keeps all %s independent lanes continuous from bundle to matching port", rows => {
    for (const merge of [false, true]) for (let bit = 0; bit < rows; bit++) {
      const path = breakoutBitPath(.2, .1, rows, bit, merge);
      expect(path.getPointAt(0).x).toBeCloseTo(merge ? .2 : 0);
      expect(path.getPointAt(1).x).toBeCloseTo(merge ? 0 : .2);
      expect(path.getPointAt(1).z).toBeCloseTo((bit + 1) * .1);
      for (let step = 0; step <= 100; step++) {
        const point = path.getPointAt(step / 100);
        expect(point.y).toBeCloseTo(CABLE_Y);
        expect(point.x).toBeGreaterThanOrEqual(-1e-6);
        expect(point.x).toBeLessThanOrEqual(.200001);
      }
    }
  });
  it("routes the eight lanes without crossing or joining each other", () => {
    const paths = Array.from({ length: 8 }, (_, bit) => breakoutBitPath(.2, .1, 8, bit).getSpacedPoints(120));
    const side = (a: THREE.Vector3, b: THREE.Vector3, p: THREE.Vector3) => (b.x - a.x) * (p.z - a.z) - (b.z - a.z) * (p.x - a.x);
    let intersections = 0;
    for (let first = 0; first < paths.length; first++) for (let second = first + 1; second < paths.length; second++) {
      const a = paths[first]!, b = paths[second]!;
      for (let i = 1; i < a.length; i++) for (let j = 1; j < b.length; j++) {
        const crosses = side(a[i - 1]!, a[i]!, b[j - 1]!) * side(a[i - 1]!, a[i]!, b[j]!) < -1e-16 &&
          side(b[j - 1]!, b[j]!, a[i - 1]!) * side(b[j - 1]!, b[j]!, a[i]!) < -1e-16;
        if (crosses) intersections++;
      }
    }
    expect(intersections).toBe(0);
  });
  it("updates internal lanes from current values, including zero and unknown", () => {
    const view = breakoutChannels(.2, .1, 3);
    view.update([{ v: 1, u: 0 }, { v: 0, u: 0 }, { v: 0, u: 1 }]);
    const colors = () => view.group.children.map(child => ((child as THREE.Mesh).material as THREE.MeshBasicMaterial).color.getHex());
    expect(colors()).toEqual([0x54caa2, 0x7c91a1, 0xd6ae6c]);
    view.update([{ v: 0, u: 0 }, { v: 1, u: 0 }, { v: 1, u: 0 }]);
    expect(colors()).toEqual([0x7c91a1, 0x54caa2, 0x54caa2]);
    view.group.children.forEach(child => { const mesh = child as THREE.Mesh; mesh.geometry.dispose(); (mesh.material as THREE.Material).dispose(); });
  });
});
