import * as THREE from "three";
import { G } from "../model/types";
import { numberStepperBounds } from "../render/inputControls";
import { MACHINE_FINISH, PAL } from "./tokens3d";
import { extrude, roundedRectShape, S } from "./three-util";

export interface NumberInputResources {
  cachedGeo: (key: string, make: () => THREE.BufferGeometry) => THREE.BufferGeometry;
  shared: <T extends THREE.Material>(key: string, make: () => T) => T;
  label: (text: string, color: string) => THREE.Texture;
}

export interface NumberInput3D {
  group: THREE.Group;
  pickables: THREE.Mesh[];
  /** The display's face: the host paints the current value into its map. */
  display: THREE.MeshBasicMaterial;
  /** Push a button down for a moment (+1 = up, -1 = down). `redraw` is called while it moves. */
  press: (direction: 1 | -1, redraw: () => void) => void;
  topHeight: number;
}

/** Housing height; the buttons stand a little above it. */
export const NUMBER_BODY = 0.05;
const BUTTON_RISE = 0.022;
const BUTTON_TRAVEL = 0.012;

/**
 * A number input as a real bench gadget: a low white housing, a dark display window with bright
 * digits, and two round push buttons (▲ / ▼) that sink when clicked. The buttons sit exactly on the
 * 2D stepper's click zones, so picking needs no 3D-specific rules.
 */
export function createNumberInput3D(w: number, h: number, resources: NumberInputResources): NumberInput3D {
  const group = new THREE.Group();
  group.name = "number-input";
  const pickables: THREE.Mesh[] = [];
  const px = S / G;
  const key = `${w.toFixed(3)}:${h.toFixed(3)}`;
  const geometry = (role: string, make: () => THREE.BufferGeometry) => resources.cachedGeo(`num3d:${key}:${role}`, make);
  const finish = (name: string, hex: string, roughness: number) =>
    resources.shared(`num3d:${name}`, () => new THREE.MeshStandardMaterial({ color: hex, roughness, metalness: 0 }));
  const mesh = (name: string, geo: THREE.BufferGeometry, material: THREE.Material | THREE.Material[], parent: THREE.Object3D = group) => {
    const item = new THREE.Mesh(geo, material);
    item.name = `number-${name}`;
    item.castShadow = true;
    item.receiveShadow = true;
    parent.add(item);
    pickables.push(item);
    return item;
  };

  // Housing.
  const pad = 0.006;
  const bevel = 0.006;
  // Bevels stay inside the requested height, so the window and keys sit on the real top face.
  const housing = mesh("housing", geometry("housing", () => extrude(roundedRectShape(w - pad * 2 - bevel * 2, h - pad * 2 - bevel * 2, 0.035 - bevel), NUMBER_BODY - bevel * 2, bevel).translate(bevel, bevel, bevel)),
    [finish("white", MACHINE_FINISH.ceramic, 0.5), finish("side", MACHINE_FINISH.base, 0.62)]);
  housing.position.set(pad, 0, pad);

  // Display window: a quiet field on the left (the 2D number input), the digits painted by the host.
  const stepper = numberStepperBounds(w / px, h / px);
  const stepX = stepper.x * px;
  const winX0 = 0.035, winX1 = stepX - 0.02, winZ0 = 0.035, winZ1 = h - 0.035;
  const glass = mesh("window", geometry("window", () => extrude(roundedRectShape(winX1 - winX0, winZ1 - winZ0, 0.018), 0.004, 0.001)),
    finish("field", PAL.field, 0.6));
  glass.position.set(winX0, NUMBER_BODY - 0.001, winZ0);
  const display = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false });
  // The value texture is 2:1; keep that shape so digits are never stretched, right-aligned like a meter.
  const faceH = (winZ1 - winZ0) * 0.9;
  const faceW = Math.min((winX1 - winX0) * 0.92, faceH * 2);
  const face = new THREE.Mesh(geometry("face", () => new THREE.PlaneGeometry(faceW, faceH).rotateX(-Math.PI / 2)), display);
  face.position.set(winX1 - faceW / 2 - 0.006, NUMBER_BODY + 0.0045, (winZ0 + winZ1) / 2);
  face.renderOrder = 4;
  face.userData.noShadow = true;
  group.add(face);

  // A rocker key on the stepper zone, split into ▲ (upper half) and ▼ (lower half) like a calculator key.
  const keyW = stepper.width * px - 0.014;
  const keyD = h / 2 - 0.03;
  const capGeo = geometry("key", () => extrude(roundedRectShape(keyW, keyD, 0.016), BUTTON_RISE - 0.004, 0.002).translate(-keyW / 2, 0.002, -keyD / 2));
  const capMaterial = finish("button", PAL.btnCap, 0.45);
  const glyphGeo = geometry("glyph", () => new THREE.PlaneGeometry(keyD * 0.85, keyD * 0.85).rotateX(-Math.PI / 2));
  const buttons = ([[1, "▲", h / 2 - keyD / 2 - 0.006], [-1, "▼", h / 2 + keyD / 2 + 0.006]] as const).map(([direction, symbol, z]) => {
    const button = new THREE.Group();
    button.name = direction === 1 ? "number-up" : "number-down";
    button.position.set(stepX + (stepper.width * px) / 2, NUMBER_BODY, z);
    group.add(button);
    mesh(button.name, capGeo, capMaterial, button);
    const icon = new THREE.Mesh(glyphGeo, resources.shared(`num3d:glyph:${symbol}`, () => new THREE.MeshBasicMaterial({
      map: resources.label(symbol, PAL.text2), transparent: true, depthWrite: false, toneMapped: false,
    })));
    icon.position.y = BUTTON_RISE + 0.0006;
    icon.renderOrder = 4;
    icon.userData.noShadow = true;
    button.add(icon);
    return { direction, button };
  });

  const press = (direction: 1 | -1, redraw: () => void) => {
    const target = buttons.find((entry) => entry.direction === direction)?.button;
    if (!target) return;
    target.position.y = NUMBER_BODY - BUTTON_TRAVEL;
    redraw();
    setTimeout(() => {
      target.position.y = NUMBER_BODY;
      redraw();
    }, 120);
  };

  return { group, pickables, display, press, topHeight: NUMBER_BODY + BUTTON_RISE };
}
