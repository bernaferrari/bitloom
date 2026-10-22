import { carveComponentEntrances } from "./componentEntrances3d";
import * as THREE from "three";
import { lightAppearance } from "../render/lightAppearance";
import { MACHINE_FINISH } from "./tokens3d";
import { extrude, roundedRectShape } from "./three-util";

type HardwareKind = "led" | "switch" | "button";
type Signal = { v: number; u: number };

export interface IOHardwareResources {
  cachedGeo: (key: string, make: () => THREE.BufferGeometry) => THREE.BufferGeometry;
  shared: <T extends THREE.Material>(key: string, make: () => T) => T;
  label: (text: string, color: string) => THREE.Texture;
}

export interface IOHardware3D {
  group: THREE.Group;
  pickables: THREE.Mesh[];
  update: (signal: Signal | undefined) => void;
  /** Highest possible surface, including a rocker's raised end, in part-local coordinates. */
  topHeight: number;
  /** Actual centre of the current control/readout surface; follows the physical actuator. */
  controlTop: THREE.Vector3;
  footprint: { w: number; h: number };
  /** Instance-owned materials; cached geometry, neutral finishes and glyphs belong to the host. */
  ownedMaterials: readonly THREE.Material[];
}

function roundedPath(path: THREE.Path, x: number, z: number, w: number, h: number, r: number) {
  path.moveTo(x + r, -z);
  path.lineTo(x + w - r, -z);
  path.quadraticCurveTo(x + w, -z, x + w, -z - r);
  path.lineTo(x + w, -z - h + r);
  path.quadraticCurveTo(x + w, -z - h, x + w - r, -z - h);
  path.lineTo(x + r, -z - h);
  path.quadraticCurveTo(x, -z - h, x, -z - h + r);
  path.lineTo(x, -z - r);
  path.quadraticCurveTo(x, -z, x + r, -z);
  path.closePath();
}

/** Bevels stay inside the requested footprint and height, rather than extending past the ports. */
function roundedSolid(w: number, h: number, thickness: number, radius: number, bevel: number) {
  return extrude(roundedRectShape(w - bevel * 2, h - bevel * 2, radius - bevel), thickness - bevel * 2, bevel)
    .translate(bevel, bevel, bevel);
}

function shoulderGeometry(w: number, h: number, openingW: number, openingH: number, thickness: number, scale: number) {
  const bevel = 0.003 * scale;
  const shape = roundedRectShape(w - bevel * 2, h - bevel * 2, 0.029 * scale);
  const hole = new THREE.Path();
  // The bevel grows into an opening; expand its path to retain the intended clear aperture.
  roundedPath(hole, (w - openingW) / 2 - bevel * 2, (h - openingH) / 2 - bevel * 2,
    openingW + bevel * 2, openingH + bevel * 2, 0.024 * scale);
  shape.holes.push(hole);
  return extrude(shape, thickness - bevel * 2, bevel).translate(bevel, bevel, bevel);
}

function rockerMarks(scale: number) {
  const zero = new THREE.Shape(), hole = new THREE.Path(), one = new THREE.Shape();
  roundedPath(zero, -0.093 * scale, -0.021 * scale, 0.029 * scale, 0.042 * scale, 0.011 * scale);
  roundedPath(hole, -0.087 * scale, -0.015 * scale, 0.017 * scale, 0.030 * scale, 0.005 * scale);
  zero.holes.push(hole);
  roundedPath(one, 0.075 * scale, -0.021 * scale, 0.007 * scale, 0.042 * scale, 0.002 * scale);
  return new THREE.ShapeGeometry([zero, one], 12).rotateX(-Math.PI / 2);
}

/** Distinct physical instruments sharing the schematic's footprint and exact logical states.
 * The host owns resource caches and wires. Updating a state only changes existing materials,
 * maps and actuator transforms: no canvas work, allocations, light sources or independent clock.
 */
export function createIOHardware3D({ kind, w, h, color, driven = false }: {
  kind: HardwareKind;
  w: number;
  h: number;
  color?: string;
  driven?: boolean;
}, resources: IOHardwareResources): IOHardware3D {
  const group = new THREE.Group();
  group.name = `io-${kind}`;
  group.userData.driven = driven;
  const pickables: THREE.Mesh[] = [];
  const ownedMaterials: THREE.Material[] = [];
  const scale = Math.min(w / (kind === "led" ? 0.2 : 0.4), h / 0.2);
  const key = `${kind}:${w}:${h}`;
  const geometry = (role: string, make: () => THREE.BufferGeometry) => resources.cachedGeo(`io3d:${key}:${role}`, make);
  const finish = (role: keyof typeof MACHINE_FINISH, roughness: number, metalness: number) =>
    resources.shared(`io3d:finish:${role}:${roughness}:${metalness}`, () => new THREE.MeshStandardMaterial({ color: MACHINE_FINISH[role], roughness, metalness }));
  const mesh = (name: string, geo: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D = group) => {
    const item = new THREE.Mesh(geo, material);
    item.name = `io-${kind}-${name}`;
    item.castShadow = true;
    item.receiveShadow = true;
    parent.add(item); pickables.push(item);
    return item;
  };
  const labelMaterials = (inkColor?: string) => appearances.map((appearance) => {
    const ink = inkColor ?? appearance.ink;
    return resources.shared(`io3d:glyph:${appearance.text}:${ink}`, () => new THREE.MeshBasicMaterial({
      map: resources.label(appearance.text, ink), transparent: true, depthWrite: false, toneMapped: false,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
    }));
  });
  const appearances = [lightAppearance({ v: 0, u: 0 }, color), lightAppearance({ v: 1, u: 0 }, color), lightAppearance({ v: 0, u: 1 }, color)];
  const stateColors = appearances.map((appearance) => new THREE.Color(appearance.lens));
  const lensMaterial = new THREE.MeshStandardMaterial({ roughness: 0.31, metalness: 0, emissiveIntensity: 0 });
  ownedMaterials.push(lensMaterial);
  const base = mesh("housing", geometry("housing", () => carveComponentEntrances(roundedSolid(w - 0.008 * scale, h - 0.008 * scale, 0.064 * scale, 0.034 * scale, 0.005 * scale),
    [{ x: (kind === "led" ? 0 : w) - .004 * scale, z: h / 2 - .004 * scale, dx: kind === "led" ? -1 : 1, dz: 0 }], { offsetY: .002 * scale })), finish("base", 0.62, 0.15));
  base.position.set(0.004 * scale, 0.002 * scale, 0.004 * scale);
  const openingW = (kind === "led" ? 0.140 : 0.282) * scale;
  const openingH = 0.140 * scale;
  const shoulder = mesh("shoulder", geometry("shoulder", () => shoulderGeometry(w - 0.016 * scale, h - 0.016 * scale, openingW, openingH, 0.034 * scale, scale)), finish("ceramic", 0.43, 0.08));
  shoulder.position.set(0.008 * scale, 0.052 * scale, 0.008 * scale);
  const glyphGeo = geometry("glyph", () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2));
  const controlTop = new THREE.Vector3();
  let actuator: THREE.Group | null = null;
  let glyph: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  let topHeight: number;
  let centerSurface: number;

  if (kind === "led" || driven) {
    const lensW = (kind === "led" ? 0.126 : 0.264) * scale, lensH = 0.126 * scale;
    const lensHeight = (kind === "led" ? 0.023 : 0.011) * scale;
    const lensY = 0.073 * scale;
    const lens = mesh("lens", geometry(driven ? "passive-lens" : "lens", () => roundedSolid(lensW, lensH, lensHeight, 0.025 * scale, 0.004 * scale)), lensMaterial);
    lens.position.set((w - lensW) / 2, lensY, (h - lensH) / 2);
    glyph = mesh("value", glyphGeo, labelMaterials()[0]!) as typeof glyph;
    glyph.scale.set(0.096 * scale, 1, 0.096 * scale);
    centerSurface = lensY + lensHeight + 0.0005 * scale;
    glyph.position.set(w / 2, centerSurface, h / 2);
    topHeight = Math.max(0.086 * scale, centerSurface);
    controlTop.set(w / 2, centerSurface, h / 2);
  } else {
    actuator = new THREE.Group();
    actuator.name = kind === "switch" ? "io-switch-rocker" : "io-button-plunger";
    actuator.position.set(w / 2, 0.096 * scale, h / 2);
    group.add(actuator);
    const capW = 0.254 * scale, capH = 0.116 * scale, capThickness = 0.026 * scale;
    const cap = mesh("cap", geometry("cap", () => roundedSolid(capW, capH, capThickness, 0.025 * scale, 0.004 * scale)), finish("ceramic", 0.40, 0.06), actuator);
    cap.position.set(-capW / 2, -capThickness / 2, -capH / 2);
    if (kind === "switch") {
      const marks = mesh("marks", geometry("marks", () => rockerMarks(scale)), resources.shared("io3d:engraving", () => new THREE.MeshBasicMaterial({ color: MACHINE_FINISH.ink, toneMapped: false })), actuator);
      marks.position.y = capThickness / 2 + 0.0004 * scale;
      marks.userData.noShadow = true;
      marks.castShadow = false;
      marks.receiveShadow = false;
    }
    const windowW = (kind === "switch" ? 0.058 : 0.088) * scale, windowH = 0.066 * scale;
    const window = mesh("lens", geometry("control-lens", () => roundedSolid(windowW, windowH, 0.003 * scale, 0.010 * scale, 0.0005 * scale)), lensMaterial, actuator);
    window.position.set(-windowW / 2, capThickness / 2 - 0.0015 * scale, -windowH / 2);
    glyph = mesh("value", glyphGeo, labelMaterials()[0]!, actuator) as typeof glyph;
    glyph.scale.set(0.048 * scale, 1, 0.048 * scale);
    centerSurface = capThickness / 2 + 0.002 * scale;
    glyph.position.y = centerSurface;
    // A rocker pivots across X. Its positive end is physically pressed down in state 1.
    topHeight = kind === "switch" ? (0.096 + Math.sin(0.14) * 0.127 + Math.cos(0.14) * 0.015) * scale : 0.111 * scale;
  }
  const states = labelMaterials();
  glyph.userData.noShadow = true;
  glyph.castShadow = false;
  glyph.receiveShadow = false;
  glyph.renderOrder = 2;
  let previous = -1;
  const update = (signal: Signal | undefined) => {
    const state = signal?.u ? 2 : signal?.v === 1 ? 1 : 0;
    if (state === previous) return;
    previous = state;
    group.userData.state = appearances[state]!.state;
    lensMaterial.color.copy(stateColors[state]!);
    lensMaterial.emissive.copy(stateColors[state]!);
    lensMaterial.emissiveIntensity = state === 1 ? 0.45 : state === 2 ? 0.10 : 0;
    glyph.material = states[state]!;
    if (actuator) {
      if (kind === "switch") {
        const angle = state === 2 ? 0 : state === 1 ? -0.14 : 0.14;
        actuator.rotation.z = angle;
        controlTop.set(w / 2 - Math.sin(angle) * centerSurface, actuator.position.y + Math.cos(angle) * centerSurface, h / 2);
      } else {
        actuator.position.y = (state === 1 ? 0.078 : 0.096) * scale;
        controlTop.set(w / 2, actuator.position.y + centerSurface, h / 2);
      }
    }
  };
  update(undefined);
  return { group, pickables, update, topHeight, controlTop, footprint: { w, h }, ownedMaterials };
}
