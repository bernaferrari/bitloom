import * as THREE from "three";
import type { PinSpec } from "../model/library";
import { componentEntrances } from "./componentEntrances3d";

/**
 * A pin is a small metal contact pad on the part's edge (world units; a grid cell is 0.1), half under
 * the wall and half on the board, like a pad on a real PCB. A wired cable ends in a ferrule that seats
 * on it; an open pin is the bare pad.
 */
export const PAD = { along: 0.036, across: 0.026, thick: 0.005, out: 0.01 };

let padGeometry: THREE.BufferGeometry | null = null;
let padMaterial: THREE.MeshStandardMaterial | null = null;

function resources() {
  if (!padGeometry) {
    padGeometry = new THREE.BoxGeometry(PAD.across, PAD.thick, PAD.along);
    padMaterial = new THREE.MeshStandardMaterial({ color: "#b6bcc6", metalness: 0.3, roughness: 0.36 });
    // The host keeps materials marked shared when it clears a scene.
    padMaterial.userData.shared = true;
  }
  return { padGeometry: padGeometry!, padMaterial: padMaterial! };
}

/** Where each pad sits in the part body's local frame: centred a little outside the wall, along the pin. */
export function pinPadFrames(pins: readonly PinSpec[], width: number, height: number) {
  return componentEntrances(pins, width, height).map((e) => ({
    x: e.x + e.dx * PAD.out,
    y: PAD.thick / 2,
    z: e.z + e.dz * PAD.out,
    angle: Math.atan2(e.dx, e.dz),
  }));
}

export function addPinPads(body: THREE.Object3D, pins: readonly PinSpec[], width: number, height: number) {
  const { padGeometry, padMaterial } = resources();
  const group = new THREE.Group();
  group.name = "pin-pads";
  for (const frame of pinPadFrames(pins, width, height)) {
    const pad = new THREE.Mesh(padGeometry, padMaterial);
    pad.position.set(frame.x, frame.y, frame.z);
    pad.rotation.y = frame.angle;
    pad.receiveShadow = true;
    group.add(pad);
  }
  body.add(group);
  return group;
}
