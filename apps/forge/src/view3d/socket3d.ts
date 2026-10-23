import * as THREE from "three";
import type { PinSpec } from "../model/library";
import { componentEntrances } from "./componentEntrances3d";

/** A tunnel arch over the cable where it enters a part (world units; a grid cell is 0.1). */
const OUTER_HALF = 0.03;
const OUTER_HEIGHT = 0.042;
const INNER_HALF = 0.019;
const INNER_HEIGHT = 0.028;
const LENGTH = 0.032;

let archGeometry: THREE.BufferGeometry | null = null;
let mouthGeometry: THREE.BufferGeometry | null = null;
let archMaterial: THREE.MeshStandardMaterial | null = null;
let mouthMaterial: THREE.MeshBasicMaterial | null = null;

/** An arch outline standing on the floor: straight sides and a round top. */
function archPath(path: THREE.Path, half: number, height: number, reverse: boolean) {
  const shoulder = height - half;
  if (!reverse) {
    path.moveTo(-half, 0);
    path.lineTo(-half, shoulder);
    path.absarc(0, shoulder, half, Math.PI, 0, true);
    path.lineTo(half, 0);
  } else {
    path.moveTo(half, 0);
    path.lineTo(half, shoulder);
    path.absarc(0, shoulder, half, 0, Math.PI, false);
    path.lineTo(-half, 0);
  }
}

function resources() {
  if (!archGeometry) {
    const outer = new THREE.Shape();
    archPath(outer, OUTER_HALF, OUTER_HEIGHT, false);
    outer.lineTo(INNER_HALF, 0);
    const inner = new THREE.Path();
    archPath(inner, INNER_HALF, INNER_HEIGHT, true);
    outer.curves.push(...inner.curves);
    outer.lineTo(-OUTER_HALF, 0);
    archGeometry = new THREE.ExtrudeGeometry(outer, { depth: LENGTH, bevelEnabled: false, curveSegments: 10 });
    const mouth = new THREE.Shape();
    archPath(mouth, INNER_HALF, INNER_HEIGHT, false);
    mouth.lineTo(-INNER_HALF, 0);
    mouthGeometry = new THREE.ShapeGeometry(mouth, 10);
    archMaterial = new THREE.MeshStandardMaterial({ color: "#f4f2ec", roughness: 0.55, metalness: 0 });
    mouthMaterial = new THREE.MeshBasicMaterial({ color: "#1d232c", toneMapped: false });
    // The host keeps materials marked shared when it clears a scene.
    archMaterial.userData.shared = true;
    mouthMaterial.userData.shared = true;
  }
  return { archGeometry: archGeometry!, mouthGeometry: mouthGeometry!, archMaterial: archMaterial!, mouthMaterial: mouthMaterial! };
}

/**
 * A small tunnel at every pin: the cable runs into a white arch on the part's wall and disappears
 * into a dark mouth, so it is obvious where signals go in and come out. Shared geometry and
 * materials keep this cheap; the Workshop skips it.
 */
export function addCableSockets(body: THREE.Object3D, pins: readonly PinSpec[], width: number, height: number) {
  const { archGeometry, mouthGeometry, archMaterial, mouthMaterial } = resources();
  const group = new THREE.Group();
  group.name = "cable-sockets";
  for (const entrance of componentEntrances(pins, width, height)) {
    // Local +Z points out of the wall, along the cable.
    const angle = Math.atan2(entrance.dx, entrance.dz);
    const arch = new THREE.Mesh(archGeometry, archMaterial);
    arch.position.set(entrance.x - entrance.dx * 0.004, 0, entrance.z - entrance.dz * 0.004);
    arch.rotation.y = angle;
    arch.castShadow = true;
    arch.receiveShadow = true;
    const mouth = new THREE.Mesh(mouthGeometry, mouthMaterial);
    mouth.position.copy(arch.position);
    mouth.rotation.y = angle;
    mouth.userData.noShadow = true;
    group.add(arch, mouth);
  }
  body.add(group);
  return group;
}
