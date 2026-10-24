import { busAppearance } from "../render/busAppearance";
import * as THREE from "three";
import type { Vec } from "../model/types";
import { TERMINAL_MAX_CABLE_WIDTH } from "./terminal3d";
import { SIGNAL_GLOW } from "./theme3d";

/** A shallow oval cable fits the existing sleeve without a coplanar top plate. */
export const CONDUCTOR_THICKNESS = 0.012;

/** Keep bits narrower than bundles, including selected wires and distant previews. */
export function conductorWidth(width: number, scale: number, signalBits = 64) {
  return Math.min(width, TERMINAL_MAX_CABLE_WIDTH / scale * busAppearance(signalBits).terminalFraction);
}

/**
 * The cable finish. Its instance colour is the signal colour; on the night bench a cable carrying a
 * 1 (green-dominant colour) also lights itself softly by SIGNAL_GLOW, so a 1 glows without bloom or
 * any per-frame work. One shared uniform: a theme switch never recompiles the program.
 */
export function conductorMaterial() {
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0 });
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

export function conductorJointFrame(point: Vec, height: number, width: number, scale: number) {
  const diameter = conductorWidth(width, scale) * scale;
  return new THREE.Matrix4().set(
    diameter, 0, 0, point.x * scale,
    0, CONDUCTOR_THICKNESS, 0, height,
    0, 0, diameter, point.y * scale,
    0, 0, 0, 1,
  );
}

/** A junction's solder knob: a squat dome clearly wider and taller than the cables that meet in it. */
export const JUNCTION_KNOB = { across: 1.9, tall: 1.7 };
export function junctionKnobFrame(point: Vec, height: number, width: number, scale: number) {
  const diameter = conductorWidth(width, scale) * scale * JUNCTION_KNOB.across;
  const tall = CONDUCTOR_THICKNESS * JUNCTION_KNOB.tall;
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
