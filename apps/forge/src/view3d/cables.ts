import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Cable } from "../canvas/cablePlan";
import { S } from "./three-util";

export const cableHeight = 0.045;
export function makeCableGroup(closed: readonly Cable[], colour: THREE.ColorRepresentation) {
  const runs = new THREE.Group();
  const jacket = new THREE.MeshBasicMaterial({ color: colour });
  const ferrule = new THREE.MeshStandardMaterial({
    color: 0x50627e,
    roughness: 0.5,
    metalness: 0.2,
  });
  for (const c of closed) {
    const length = S * Math.hypot(c.end.x - c.start.x, c.end.y - c.start.y);
    const strip = new THREE.Group();
    strip.position.set(c.start.x * S, cableHeight, c.start.y * S);
    if (c.start.x === c.end.x) strip.rotation.y = -Math.PI / 2;
    const flat = new THREE.Mesh(new RoundedBoxGeometry(length, 0.028, 0.115, 1, 0.009), jacket);
    flat.position.x = length / 2;
    strip.add(flat);
    const end = new RoundedBoxGeometry(0.09, 0.064, 0.18, 2, 0.012);
    for (const x of [0.045, length - 0.045]) {
      const plug = new THREE.Mesh(end, ferrule);
      plug.position.x = x;
      strip.add(plug);
    }
    runs.add(strip);
  }
  return runs;
}
