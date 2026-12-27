import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { CABLE_Y } from "./conductor3d";
import { extrude, roundedRectShape } from "./three-util";

export const BREAKOUT_ROOF_BOTTOM = .030;
export const BREAKOUT_TOP = .040;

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
  const lid = (x: number, z: number, w: number, d: number) => {
    const roof = new THREE.Mesh(extrude(roundedRectShape(w, d, Math.min(.009, w / 3)),
      BREAKOUT_TOP - BREAKOUT_ROOF_BOTTOM, .001), cap);
    roof.position.set(x, BREAKOUT_ROOF_BOTTOM, z);
    group.add(roof);
  };
  box(span, .003, height - inset * 2, width / 2, -.0015, height / 2, side);
  // A cutaway between two flush entrance rails exposes the individual insulated lanes.
  lid(inset, inset, pitch * .24, height - inset * 2);
  lid(width - inset - pitch * .24, inset, pitch * .24, height - inset * 2);
  lid(inset, inset, span, pitch * .14);
  lid(inset, height - inset - pitch * .14, span, pitch * .14);
  for (let row = 0; row <= rows; row++) {
    const z = (row + .5) * pitch;
    for (const x of [inset + pitch * .12, width - inset - pitch * .12])
      box(pitch * .24, BREAKOUT_ROOF_BOTTOM, pitch * .12, x, BREAKOUT_ROOF_BOTTOM / 2, z, side);
  }
  for (let row = 1; row <= rows; row++) for (const x of [inset + pitch * .12, width - inset - pitch * .12])
    for (const offset of [-.34, .34])
      box(pitch * .24, BREAKOUT_ROOF_BOTTOM, pitch * .28, x, BREAKOUT_ROOF_BOTTOM / 2, (row + offset) * pitch, side);
  const batches = new Map<THREE.Material, THREE.BufferGeometry[]>();
  for (const child of group.children) {
    const mesh = child as THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
    mesh.updateMatrix();
    const geometry = mesh.geometry.applyMatrix4(mesh.matrix);
    const geometries = batches.get(mesh.material) ?? [];
    geometries.push(geometry);
    batches.set(mesh.material, geometries);
  }
  group.clear();
  for (const [material, geometries] of batches) {
    // The caller may share one material for both cap and walls; normalize indexing first.
    const normalized = geometries.map(geometry => geometry.index ? geometry.toNonIndexed() : geometry);
    const merged = mergeGeometries(normalized);
    if (merged) group.add(new THREE.Mesh(merged, material));
    for (const geometry of new Set([...geometries, ...normalized])) geometry.dispose();
  }
  return group;
}

/** Each lane extracts one bit; the shared bus never becomes a single electrically joined rail. */
export function breakoutBitPath(width: number, pitch: number, rows: number, bit: number, merge = false) {
  const z = pitch + (bit - (rows - 1) / 2) * Math.min(.0025, .024 / rows);
  const lane = width * .65 - bit / Math.max(1, rows - 1) * width * .32;
  const end = (bit + 1) * pitch;
  const radius = Math.min(CABLE_Y, Math.abs(end - z) / 3);
  const points = [new THREE.Vector3(0, CABLE_Y, z), new THREE.Vector3(lane - radius, CABLE_Y, z)];
  const curve = new THREE.CurvePath<THREE.Vector3>();
  const mirror = (p: THREE.Vector3) => new THREE.Vector3(merge ? width - p.x : p.x, p.y, p.z);
  const line = (a: THREE.Vector3, b: THREE.Vector3) => curve.add(new THREE.LineCurve3(mirror(a), mirror(b)));
  line(points[0]!, points[1]!);
  if (radius > .00001) {
    const dir = Math.sign(end - z);
    const a = new THREE.Vector3(lane, CABLE_Y, z + dir * radius);
    curve.add(new THREE.QuadraticBezierCurve3(mirror(points[1]!), mirror(new THREE.Vector3(lane, CABLE_Y, z)), mirror(a)));
    const b = new THREE.Vector3(lane, CABLE_Y, end - dir * radius);
    line(a, b);
    curve.add(new THREE.QuadraticBezierCurve3(mirror(b), mirror(new THREE.Vector3(lane, CABLE_Y, end)), mirror(new THREE.Vector3(lane + radius, CABLE_Y, end))));
    line(new THREE.Vector3(lane + radius, CABLE_Y, end), new THREE.Vector3(width, CABLE_Y, end));
  } else line(points[1]!, new THREE.Vector3(width, CABLE_Y, end));
  return curve;
}

export function breakoutChannels(width: number, pitch: number, rows: number, merge = false) {
  const group = new THREE.Group();
  const paths = Array.from({ length: rows }, (_, bit) => breakoutBitPath(width, pitch, rows, bit, merge));
  const materials = paths.map(path => {
    const material = new THREE.MeshBasicMaterial({ color: 0x7c91a1 });
    group.add(new THREE.Mesh(new THREE.TubeGeometry(path, Math.max(24, rows * 6), Math.min(.001, .008 / rows), 6, false), material));
    return material;
  });
  return { group, paths, update: (values: readonly { v: number; u: number }[]) => {
    materials.forEach((material, bit) => {
      const value = values[bit];
      material.color.setHex(value?.u ? 0xd6ae6c : value?.v ? 0x54caa2 : 0x7c91a1);
    });
  } };
}
