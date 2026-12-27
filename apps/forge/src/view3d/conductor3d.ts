import { busAppearance } from "../render/busAppearance";
import * as THREE from "three";
import type { LiftedPoint } from "../model/wireCrossings";
import type { Vec } from "../model/types";
import { SIGNAL_GLOW } from "./theme3d";

/** Cables are full, slightly flattened cords resting on the page (world units). */
export const CONDUCTOR_THICKNESS = 0.024;
/** Height of a resting cable's centreline: its underside just clears the page. */
export const CABLE_Y = 0.014;
export const JUMPER_RISE = .045;
/** The widest cable still leaves a gap to the neighbouring pin, one grid unit (0.1) away. */
export const MAX_CABLE_WIDTH = 0.066;

/** Resting cable width (2D px) by capacity. Heavier than the 2D line, because perspective thins it. */
export function cableStroke(bits: number) {
  return bits <= 1 ? 2.5 : 1.05 + busAppearance(bits).stroke * .65;
}

/** Keep bits narrower than bundles, including selected wires and distant previews. */
export function conductorWidth(width: number, scale: number, signalBits = 64) {
  return Math.min(width, MAX_CABLE_WIDTH / scale * busAppearance(signalBits).terminalFraction);
}

/**
 * The cable finish. Its instance colour is the signal colour; on the night bench a cable carrying a
 * 1 (green-dominant colour) also lights itself softly by SIGNAL_GLOW, so a 1 glows without bloom or
 * any per-frame work. One shared uniform: a theme switch never recompiles the program.
 */
export function conductorMaterial() {
  const material = new THREE.MeshStandardMaterial({ color: 0xd9d9d9, roughness: 0.6, metalness: 0 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSignalGlow = SIGNAL_GLOW;
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uSignalGlow;")
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
#ifdef USE_COLOR
  float forgeHigh = smoothstep(0.12, 0.3, vColor.g - max(vColor.r, vColor.b));
  totalEmissiveRadiance += vColor.rgb * forgeHigh * uSignalGlow;
#endif`);
  };
  material.customProgramCacheKey = () => "forge-conductor";
  return material;
}

export function conductorSegmentGeometry() {
  const geometry = new THREE.CylinderGeometry(.5, .5, 1, 12, 1, true);
  geometry.rotateZ(Math.PI / 2);
  return geometry;
}

/** Spherical joints make rounded bends continuous with the open-ended shafts. */
export function conductorJointGeometry() {
  return new THREE.SphereGeometry(.5, 12, 8);
}

/** Where a run stays straight in plan, pass its direction: the joint is then only as long as the cable
 * is tall, so it turns a slope into the next one without bulging out of a wide bus. */
export function conductorJointFrame(point: Vec, height: number, width: number, scale: number, along?: Vec) {
  const diameter = conductorWidth(width, scale) * scale;
  const reach = along ? Math.hypot(along.x, along.y) : 0;
  if (along && reach) {
    const x = along.x / reach, z = along.y / reach;
    return new THREE.Matrix4().set(
      x * CONDUCTOR_THICKNESS, 0, -z * diameter, point.x * scale,
      0, CONDUCTOR_THICKNESS, 0, height,
      z * CONDUCTOR_THICKNESS, 0, x * diameter, point.y * scale,
      0, 0, 0, 1,
    );
  }
  return new THREE.Matrix4().set(
    diameter, 0, 0, point.x * scale,
    0, CONDUCTOR_THICKNESS, 0, height,
    0, 0, diameter, point.y * scale,
    0, 0, 0, 1,
  );
}

/** Mixed-direction junctions get a slim square crimp in the same finish as the cable. */
export const JUNCTION_CRIMP = { rim: 0.009, tall: 1.17 };
export function junctionCrimpFrame(point: Vec, height: number, width: number, scale: number) {
  const diameter = conductorWidth(width, scale) * scale + JUNCTION_CRIMP.rim * 2;
  const tall = CONDUCTOR_THICKNESS * JUNCTION_CRIMP.tall;
  return new THREE.Matrix4().set(
    diameter, 0, 0, point.x * scale,
    0, tall, 0, height + (tall - CONDUCTOR_THICKNESS) / 2,
    0, 0, diameter, point.y * scale,
    0, 0, 0, 1,
  );
}

export function conductorSegmentFrame(a: Vec, b: Vec, height: number, width: number, scale: number, endHeight = height) {
  const dx = (b.x - a.x) * scale, dz = (b.y - a.y) * scale, rise = endHeight - height;
  const planarLength = Math.hypot(dx, dz);
  if (planarLength < 1e-8 && Math.abs(rise) > 1e-8) {
    const diameter = conductorWidth(width, scale) * scale;
    return new THREE.Matrix4().set(
      0, -Math.sign(rise) * CONDUCTOR_THICKNESS, 0, a.x * scale,
      rise, 0, 0, (height + endHeight) / 2,
      0, 0, diameter, a.y * scale,
      0, 0, 0, 1,
    );
  }
  const planar = planarLength || 1;
  const length = Math.hypot(dx, dz, rise) || 1;
  const diameter = conductorWidth(width, scale) * scale;
  // Local X follows the real rising shaft. Its shallow oval stays perpendicular to travel.
  return new THREE.Matrix4().set(
    dx, -dx / planar * rise / length * CONDUCTOR_THICKNESS, -dz / planar * diameter, (a.x + b.x) * scale / 2,
    rise, planar / length * CONDUCTOR_THICKNESS, 0, (height + endHeight) / 2,
    dz, -dz / planar * rise / length * CONDUCTOR_THICKNESS, dx / planar * diameter, (a.y + b.y) * scale / 2,
    0, 0, 0, 1,
  );
}

const strokeProjection = new THREE.Matrix4();
const strokeStart = new THREE.Vector3();
const strokeEnd = new THREE.Vector3();
const strokeCenter = new THREE.Vector3();
const strokeU = new THREE.Vector3();
const strokeV = new THREE.Vector3();

/** Project the production shaft's shallow oval, measured perpendicular to its screen centerline. */
export function conductorStrokeRadius(frame: THREE.Matrix4, viewProjection: THREE.Matrix4, width: number, height: number) {
  strokeProjection.multiplyMatrices(viewProjection, frame);
  strokeStart.set(-.5, 0, 0).applyMatrix4(strokeProjection);
  strokeEnd.set(.5, 0, 0).applyMatrix4(strokeProjection);
  const dx = (strokeEnd.x - strokeStart.x) * width / 2;
  const dy = (strokeEnd.y - strokeStart.y) * height / 2;
  const length = Math.hypot(dx, dy) || 1;
  const nx = -dy / length, ny = dx / length;
  let radius = 0;
  for (const x of [-.5, .5]) {
    strokeCenter.set(x, 0, 0).applyMatrix4(strokeProjection);
    strokeU.set(x, .5, 0).applyMatrix4(strokeProjection);
    strokeV.set(x, 0, .5).applyMatrix4(strokeProjection);
    const u = nx * (strokeU.x - strokeCenter.x) * width / 2 + ny * (strokeU.y - strokeCenter.y) * height / 2;
    const v = nx * (strokeV.x - strokeCenter.x) * width / 2 + ny * (strokeV.y - strokeCenter.y) * height / 2;
    radius = Math.max(radius, Math.hypot(u, v));
  }
  return radius;
}

/** Round the shoulders of a jumper without moving its ends, corners or shared deck.
 * The same samples drive the wire mesh, picking and the animated signals. */
export function jumperProfile(points: LiftedPoint[]): LiftedPoint[] {
  const result: LiftedPoint[] = [];
  for (const point of points) {
    const prev = result.at(-1);
    if (prev && prev.lift !== point.lift) {
      for (const t of [.25, .5, .75]) {
        result.push({
          x: prev.x + (point.x - prev.x) * t,
          y: prev.y + (point.y - prev.y) * t,
          lift: prev.lift + (point.lift - prev.lift) * t * t * (3 - 2 * t),
        });
      }
    }
    result.push(point);
  }
  return result;
}

/** Fit the printed channels to the actual cable, including on a sloping jumper. */
export function strandFrame(a: LiftedPoint, b: LiftedPoint, scale: number, surface: number, offset: number, width: number) {
  const dx = b.x - a.x, dz = b.y - a.y;
  const len = Math.hypot(dx, dz) || 1;
  const nx = -dz / len, nz = dx / len;
  const overlap = 1 + width * .25 / len;
  return new THREE.Matrix4().set(
    dx * scale * overlap, 0, nx * width * scale, ((a.x + b.x) / 2 + nx * offset) * scale,
    (b.lift - a.lift) * scale * overlap, 1, 0, surface + (a.lift + b.lift) / 2 * scale,
    dz * scale * overlap, 0, nz * width * scale, ((a.y + b.y) / 2 + nz * offset) * scale,
    0, 0, 0, 1,
  );
}

/** A soft contact strip follows the projected footprint even on devices without shadow maps. */
export function cableShadowBatch() {
  const geo = new THREE.PlaneGeometry(1, 1, 1, 6).rotateX(-Math.PI / 2);
  const position = geo.getAttribute("position");
  const rgba = new THREE.BufferAttribute(new Float32Array(position.count * 4), 4);
  for (let i = 0; i < rgba.count; i++) {
    const d = 2 * Math.abs(position.getZ(i));
    rgba.setXYZW(i, 1, 1, 1, (1 - d * d) ** 3);
  }
  geo.setAttribute("color", rgba);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, transparent: true, depthWrite: false, opacity: .28 });
  return { geo, mat, rise: false, cast: false, receive: false, order: 1 };
}
