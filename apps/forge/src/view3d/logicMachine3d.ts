import * as THREE from "three";
import type { PinSpec } from "../model/library";
import { GATE_TOP, gateSolid } from "./gateBody3d";
import { extrude, roundedRectShape } from "./three-util";
import { GATE_FINISH, MACHINE_SIGNAL } from "./tokens3d";

type Value = { v: number; u: number };
type GateKind = "and" | "nand" | "or" | "nor" | "xor" | "xnor";
interface Resources {
  cachedGeo(key: string, make: () => THREE.BufferGeometry): THREE.BufferGeometry;
  /** [top, side] materials of this gate's family, shared with the instanced overview bodies. */
  finish: THREE.Material[];
  shared<T extends THREE.Material>(key: string, make: () => T): T;
  label(text: string, color: string): THREE.Texture;
  /** The printed name, with its size in world units. */
  face?: { map: THREE.Texture; w: number; h: number };
}
export const logicState = (value: Value | undefined) => !value || value.u ? "X" : value.v & 1 ? "1" : "0";

/**
 * A gate close up: the same tablet as in the overview, plus one small light per pin that shows the
 * simulator's value there. Coming closer adds the readings; nothing else moves or changes.
 */
export function createLogicMachine3D(width: number, height: number, pins: readonly PinSpec[], resources: Resources, kind: GateKind = "and", rot = 0) {
  const group = new THREE.Group();
  group.name = `${kind}-machine`;
  const inputPins = pins.filter((pin) => pin.dir === "in");
  const pickables: THREE.Mesh[] = [], ownedMaterials: THREE.Material[] = [];

  const body = new THREE.Mesh(resources.cachedGeo(`gate-solid:${kind}:${width}:${height}`, () => gateSolid(kind, width, height)), resources.finish);
  body.name = `${kind}-body`;
  body.castShadow = body.receiveShadow = true;
  group.add(body);
  pickables.push(body);

  const plane = resources.cachedGeo("gate-print", () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2));
  const print = (name: string, material: THREE.Material, parent: THREE.Object3D, order: number) => {
    const mesh = new THREE.Mesh(plane, material);
    mesh.name = name;
    mesh.userData.noShadow = true;
    mesh.renderOrder = order;
    parent.add(mesh);
    return mesh;
  };
  if (resources.face) {
    const { map, w, h } = resources.face;
    const name = print("name", resources.shared(`gate-name:${map.uuid}`, () => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false })), group, 6);
    name.scale.set(w, 1, h);
    name.position.set(width / 2, GATE_TOP + 0.0015, height / 2);
  }

  const readings = new THREE.Group();
  readings.name = "readings";
  group.add(readings);
  const ink = GATE_FINISH[kind]!.ink;
  const light = (id: string, x: number, z: number) => {
    const paint = new THREE.MeshBasicMaterial({ toneMapped: false });
    ownedMaterials.push(paint);
    const lens = new THREE.Mesh(resources.cachedGeo("gate-light", () => extrude(roundedRectShape(0.046, 0.011, 0.0055), 0.002, 0).translate(-0.023, 0, 0.031)), paint);
    lens.name = `${id}-glass`;
    lens.userData.noShadow = true;
    lens.position.set(x, GATE_TOP + 0.001, z);
    lens.rotation.y = rot * Math.PI / 2;
    readings.add(lens);
    const digits = ["0", "1", "X"].map((text) => {
      const digit = print(`${id}-state-${text}`, resources.shared(`gate-digit:${ink}:${text}`, () => new THREE.MeshBasicMaterial({
        map: resources.label(text, ink), transparent: true, depthWrite: false, toneMapped: false,
      })), readings, 7);
      digit.scale.set(0.182, 1, 0.091);
      digit.rotation.y = rot * Math.PI / 2;
      digit.position.set(x, GATE_TOP + 0.003, z);
      digit.translateZ(-0.008);
      return digit;
    });
    return (state: string) => {
      paint.color.set(state === "1" ? MACHINE_SIGNAL.high : state === "X" ? MACHINE_SIGNAL.x : MACHINE_SIGNAL.low);
      digits.forEach((digit, i) => { digit.visible = "01X"[i] === state; });
    };
  };
  const exclusive = kind === "xor" || kind === "xnor";
  const curved = kind !== "and" && kind !== "nand";
  const inverted = kind === "nand" || kind === "nor" || kind === "xnor";
  const inputs = inputPins.map((pin, i) => light(`input-${i}`, width * (exclusive ? 0.26 : curved ? 0.18 : 0.12), pin.at * 0.1));
  const outlet = light("output", width - (inverted ? 0.109 : curved ? 0.061 : 0.055), height / 2);

  const setDetail = (visible: boolean) => {
    const changed = readings.visible !== visible;
    readings.visible = visible;
    return changed;
  };
  let last = "";
  const update = (values: readonly Value[], output: Value, _animate = false) => {
    const states = inputPins.map((_, i) => logicState(values[i])), out = logicState(output), key = states.join("") + out;
    if (key === last) return;
    last = key;
    inputs.forEach((show, i) => show(states[i]!));
    outlet(out);
    group.userData.machine = { inputs: states, output: out };
  };
  update([], { v: 0, u: 1 });
  return { group, pickables, ownedMaterials, inputPins, update, advance: (_dt: number, _reduced = false) => false, setDetail, topHeight: GATE_TOP + 0.007 };
}
