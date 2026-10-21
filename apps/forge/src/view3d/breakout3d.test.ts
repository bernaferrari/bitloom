import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { breakoutHousing, BREAKOUT_ROOF_BOTTOM } from "./breakout3d";
import { CONDUCTOR_THICKNESS } from "./conductor3d";

describe("covered breakout sockets", () => {
  it.each([3, 8, 16])("leaves real cable openings at all %s contact rows", rows => {
    const material = new THREE.MeshBasicMaterial();
    const housing = breakoutHousing(.2, (rows + 1) * .1, .1, rows, material, material);
    housing.updateMatrixWorld(true);
    expect(BREAKOUT_ROOF_BOTTOM).toBeGreaterThan(.009 + CONDUCTOR_THICKNESS / 2);
    for (let row = 1; row <= rows; row++) {
      const ray = new THREE.Raycaster(new THREE.Vector3(-.1, .009, row * .1), new THREE.Vector3(1, 0, 0), 0, .4);
      expect(ray.intersectObject(housing, true)).toHaveLength(0);
    }
    const roof = new THREE.Raycaster(new THREE.Vector3(.1, 1, .1), new THREE.Vector3(0, -1, 0));
    expect(roof.intersectObject(housing, true).length).toBeGreaterThan(0);
    housing.traverse(child => { if (child instanceof THREE.Mesh) child.geometry.dispose(); });
    material.dispose();
  });
});
