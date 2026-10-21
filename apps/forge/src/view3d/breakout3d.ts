import * as THREE from "three";
import { extrude, roundedRectShape } from "./three-util";

export const BREAKOUT_ROOF_BOTTOM = .022;
export const BREAKOUT_TOP = .030;

/** A covered connector, open below the lid at each contact. No solid wall across a cable entrance. */
export function breakoutHousing(width: number, height: number, pitch: number, rows: number, cap: THREE.Material, side: THREE.Material) {
  const group = new THREE.Group();
  const inset = pitch * .3;
  const span = width - inset * 2;
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, material: THREE.Material) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    group.add(mesh);
  };
  const roof = new THREE.Mesh(extrude(roundedRectShape(span, height - inset * 2, pitch * .18),
    BREAKOUT_TOP - BREAKOUT_ROOF_BOTTOM, .001), cap);
  roof.position.set(inset, BREAKOUT_ROOF_BOTTOM, inset);
  group.add(roof);
  // Thin partitions between sockets support the roof; the contact rows remain genuine openings.
  for (let row = 0; row <= rows; row++) {
    const z = (row + .5) * pitch;
    box(span, BREAKOUT_ROOF_BOTTOM, pitch * .12, width / 2, BREAKOUT_ROOF_BOTTOM / 2, z, side);
  }
  return group;
}
