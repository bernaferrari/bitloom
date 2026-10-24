import * as THREE from "three";
import { Brush, Evaluator, SUBTRACTION } from "three-bvh-csg";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { localPin } from "../model/geometry";
import type { PinSpec } from "../model/library";

export interface CableEntrance { x: number; z: number; dx: number; dz: number }
export const ENTRANCE_DEPTH = .16;
export const INSPECTION_INSET = .15;
export const componentInspectionInset = (width: number) => Math.min(INSPECTION_INSET, width * .38);
export const ENTRANCE_HALF_WIDTH = .022;
export const ENTRANCE_CEILING = .031;

export function componentEntrances(pins: readonly PinSpec[], width: number, height: number, scale = .1): CableEntrance[] {
  return pins.map(pin => {
    const point = localPin(pin, width / scale, height / scale);
    return { x: point.x * scale, z: point.y * scale,
      dx: pin.side === "l" ? -1 : pin.side === "r" ? 1 : 0,
      dz: pin.side === "t" ? -1 : pin.side === "b" ? 1 : 0 };
  });
}

/** Rounded, open-bottom bore. The opening surrounds the cable, rather than ending at its surface. */
function bore(entrance: CableEntrance, offsetY: number) {
  const shape = new THREE.Shape();
  const r = ENTRANCE_HALF_WIDTH;
  shape.moveTo(-r, -.012 - offsetY);
  shape.lineTo(r, -.012 - offsetY);
  shape.lineTo(r, .012 - offsetY);
  shape.quadraticCurveTo(r, ENTRANCE_CEILING - offsetY, 0, ENTRANCE_CEILING - offsetY);
  shape.quadraticCurveTo(-r, ENTRANCE_CEILING - offsetY, -r, .012 - offsetY);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: ENTRANCE_DEPTH + .04, bevelEnabled: false, curveSegments: 8 });
  geometry.rotateY(Math.PI / 2);
  // Local X runs inward from just outside the logical pin.
  geometry.rotateY(-Math.atan2(-entrance.dz, -entrance.dx));
  geometry.translate(entrance.x + entrance.dx * .04, 0, entrance.z + entrance.dz * .04);
  return geometry;
}

/** Merge cutters into as few geometries as possible, never merging two whose bounds overlap. */
function disjointGroups(cutters: THREE.BufferGeometry[]): THREE.BufferGeometry[] {
  const groups: { boxes: THREE.Box3[]; parts: THREE.BufferGeometry[] }[] = [];
  for (const geometry of cutters) {
    geometry.computeBoundingBox();
    const box = geometry.boundingBox!.clone().expandByScalar(1e-4);
    const group = groups.find((g) => g.boxes.every((other) => !other.intersectsBox(box)));
    if (group) {
      group.boxes.push(box);
      group.parts.push(geometry);
    } else groups.push({ boxes: [box], parts: [geometry] });
  }
  return groups.flatMap(({ parts }) => {
    if (parts.length === 1) return parts;
    const flat = parts.map((g) => {
      const n = g.index ? g.toNonIndexed() : g.clone();
      n.clearGroups();
      for (const name of Object.keys(n.attributes)) if (name !== "position" && name !== "normal" && name !== "uv") n.deleteAttribute(name);
      return n;
    });
    const merged = mergeGeometries(flat, false);
    for (const g of flat) g.dispose();
    if (!merged) return parts;
    for (const g of parts) g.dispose();
    return [merged];
  });
}

/** Build-time boolean geometry, cached by the host. Consumes the supplied source geometry.
 * The original cap/side material indices survive; new bore walls use the side finish.
 */
export function carveComponentEntrances(source: THREE.BufferGeometry, entrances: readonly CableEntrance[], options: { inspectionHeight?: number; inspectionInset?: number; offsetY?: number } = {}) {
  if (!entrances.length) return source;
  const cap = new THREE.MeshBasicMaterial(), side = new THREE.MeshBasicMaterial();
  const evaluator = new Evaluator();
  let brush = new Brush(source, [cap, side]);
  brush.updateMatrixWorld(true);
  const cutters: THREE.BufferGeometry[] = [];
  for (const entrance of entrances) {
    cutters.push(bore(entrance, options.offsetY ?? 0));
    if (options.inspectionHeight) {
      const well = new THREE.CylinderGeometry(.019, .019, options.inspectionHeight + .04, 16);
      well.translate(entrance.x - entrance.dx * (options.inspectionInset ?? INSPECTION_INSET), options.inspectionHeight / 2, entrance.z - entrance.dz * (options.inspectionInset ?? INSPECTION_INSET));
      cutters.push(well);
    }
  }
  // One subtraction per group of cutters that do not touch each other: a 32-pin chip is carved in two
  // passes instead of 64 (each pass re-meshes the whole body, so this was the cost of opening 3D).
  for (const geometry of disjointGroups(cutters)) {
    const cutter = new Brush(geometry, side);
    cutter.updateMatrixWorld(true);
    const next = evaluator.evaluate(brush, cutter, SUBTRACTION);
    brush.disposeCacheData(); brush.geometry.dispose();
    cutter.disposeCacheData(); geometry.dispose();
    brush = next;
    brush.updateMatrixWorld(true);
  }
  const materials = Array.isArray(brush.material) ? brush.material : [brush.material];
  for (const group of brush.geometry.groups) group.materialIndex = materials[group.materialIndex ?? 0] === cap ? 0 : 1;
  brush.disposeCacheData();
  cap.dispose(); side.dispose();
  return brush.geometry;
}
