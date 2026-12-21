import * as THREE from "three";
import type { PinSpec } from "../model/library";
import { extrude, gateShape, roundedRectShape } from "./three-util";
import { MACHINE_FINISH } from "./tokens3d";
import { carveComponentEntrances, componentEntrances } from "./componentEntrances3d";

type Value = { v: number; u: number };
interface Resources {
  high?: string;
  cachedGeo(key: string, make: () => THREE.BufferGeometry): THREE.BufferGeometry;
  shared<T extends THREE.Material>(key: string, make: () => T): T;
  label(text: string, color?: string): THREE.Texture;
}
/** A state illustration, not a transport or delay model. Unknown states remain explicit. */
export const logicState = (value: Value | undefined) => !value || value.u ? "X" : value.v & 1 ? "1" : "0";
export function createLogicMachine3D(width: number, height: number, pins: readonly PinSpec[], resources: Resources, kind: "and" | "or" | "xor" = "and") {
  const group = new THREE.Group(); group.name = `${kind}-machine`;
  let mount = group;
  const pickables: THREE.Mesh[] = [], ownedMaterials: THREE.Material[] = [];
  const inputPins = pins.filter(pin => pin.dir === "in");
  const geo = (key: string, make: () => THREE.BufferGeometry) => resources.cachedGeo(`logic-machine:${kind}:${width}:${height}:${key}`, make);
  const finish = (key: string, color: string) => resources.shared(`and-machine:${key}:${color}`, () => new THREE.MeshStandardMaterial({ color, roughness: .55, metalness: .08 }));
  const shell = finish("shell", MACHINE_FINISH.ceramic), dark = finish("recess", "#263540"), metal = finish("metal", "#82949d");
  const chassis = finish("chassis", "#344161");
  let shape = new THREE.Shape();
  shape.moveTo(0, 0); shape.lineTo(width * .5, 0);
  shape.bezierCurveTo(width * .78, 0, width, -height * .22, width, -height / 2);
  shape.bezierCurveTo(width, -height * .78, width * .78, -height, width * .5, -height);
  shape.lineTo(0, -height); shape.closePath();
  if (kind !== "and") shape = gateShape(kind, width, height);
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material) => {
    const mesh = new THREE.Mesh(geometry, material); mesh.castShadow = mesh.receiveShadow = true;
    mount.add(mesh); pickables.push(mesh); return mesh;
  };
  // A continuous lower chassis and ceramic rim share the canonical D silhouette.
  // The inset follows that silhouette too, so it reads as one manufactured enclosure.
  const entrances = componentEntrances(pins, width, height);
  const frame = shape.clone();
  frame.holes.push(new THREE.Path(shape.getPoints(40).map(point => new THREE.Vector2(point.x * .84 + width * .065, point.y * .76 - height * .12))));
  add(geo("chassis", () => carveComponentEntrances(extrude(shape, .018, .005), entrances)), chassis);
  add(geo("shell", () => carveComponentEntrances(extrude(frame, .019, .004).translate(0, .018, 0), entrances)), shell);
  if (kind === "xor") {
    const rib = new THREE.Shape();
    rib.moveTo(-.007, 0); rib.quadraticCurveTo(width * .24 - .007, -height / 2, -.007, -height);
    rib.lineTo(0, -height); rib.quadraticCurveTo(width * .24, -height / 2, 0, 0); rib.closePath();
    add(geo("xor-rib", () => extrude(rib, .037, .002)), shell);
  }
  const box = (key: string, w: number, h: number, d: number, x: number, y: number, z: number, material: THREE.Material) => {
    const mesh = add(geo(key, () => extrude(roundedRectShape(w, d, Math.min(.008, w / 3, d / 3)), h, .001).translate(-w / 2, -h / 2, -d / 2)), material); mesh.position.set(x, y, z); return mesh;
  };
  const lane = (key: string, x: number, z: number, length: number, material: THREE.Material) => box(key, length, .005, height * .065, x, .043, z, material);
  const print = (text: string, x: number, z: number, size: number, y = .065, ink = "#f4f7f8") => {
    const material = resources.shared(`and-machine:label:${text}:${ink}`, () => new THREE.MeshBasicMaterial({ map: resources.label(text, ink), transparent: true, depthWrite: false, toneMapped: false }));
    const mesh = add(geo("label", () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), material);
    mesh.scale.set(size * 2, 1, size); mesh.position.set(x, y, z); mesh.castShadow = false; mesh.userData.noShadow = true; return mesh;
  };
  const overview = print(kind.toUpperCase(), width * (kind === "and" ? .44 : .49), height * .5, Math.min(width * .46, height * .58), .054, "#ffffff");
  const overviewCover = add(geo("overview-cover", () => extrude(shape, .01, .004).translate(0, .037, 0)), finish("lid", "#30426a"));
  overviewCover.scale.set(.91, 1, .89);
  overviewCover.position.set(width * .04, 0, height * .055);
  const detail = new THREE.Group(); group.add(detail); mount = detail;
  overview.visible = false;
  overviewCover.visible = false;
  const setDetail = (visible: boolean) => {
    const changed = detail.visible !== visible; detail.visible = visible; overview.visible = overviewCover.visible = !visible; return changed;
  };
  const well = add(geo("well", () => extrude(shape, .004, .002)), dark);
  well.scale.set(.84, 1, .76); well.position.set(width * .065, .019, height * .12);
  if (kind !== "and") print(kind.toUpperCase(), width * .42, height * .08, height * .13, .047, MACHINE_FINISH.ink);
  const outputMaterial = new THREE.MeshStandardMaterial({ color: "#667580", roughness: .5 }); ownedMaterials.push(outputMaterial);
  const outlet = lane("output", width * .83, height / 2, width * .34, outputMaterial);
  outlet.position.y = .049; outlet.name = "output-path";
  const channels: { material: THREE.MeshStandardMaterial; labels: THREE.Mesh[] }[] = [];
  inputPins.forEach((pin, i) => {
    const row = pin.at * .1;
    const material = new THREE.MeshStandardMaterial({ color: "#87949c", roughness: .45 }); ownedMaterials.push(material);
    const path = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, .043, row), new THREE.Vector3(width * .3, .043, row),
      new THREE.Vector3(width * (kind === "and" ? .38 : .52), .043, kind === "or" ? row : height / 2 + (i ? 1 : -1) * height * .12),
      new THREE.Vector3(width * (kind === "and" ? .46 : .7), .043, height / 2 + (kind === "and" ? (i ? 1 : -1) * height * .09 : 0)),
    ]);
    add(geo(`channel-bed-${i}`, () => new THREE.TubeGeometry(path, 32, .009, 8, false)), chassis);
    const conductor = add(geo(`channel-${i}`, () => new THREE.TubeGeometry(path, 32, .004, 8, false)), material);
    conductor.position.y = .006; conductor.name = `input-path-${i}`;
    box(`input-display-${i}`, width * .12, .008, height * .14, width * .3, .05, row, chassis);
    channels.push({ material, labels: ["0", "1", "X"].map(text => print(text, width * .3, row, height * .15)) });
  });
  if (kind === "and") {
    // Separate input routes terminate at one recognizable Boolean operator.
    // Its output contact and the entire outgoing path share the simulator state.
    const core = add(geo("and-core", () => extrude(gateShape("and", width * .24, height * .36), .018, .003)), chassis);
    core.position.set(width * .44, .044, height * .32); core.name = "and-center";
    box("and-output-contact", width * .035, .009, height * .09, width * .67, .052, height / 2, outputMaterial);
    print("AND", width * .55, height / 2, height * .14, .066);
  }
  const comparisonLabels: THREE.Mesh[] = [];
  if (kind === "xor") {
    box("comparison", width * .2, .013, height * .25, width * .58, .052, height / 2, chassis);
    comparisonLabels.push(...["=", "≠", "X"].map(text => print(text, width * .58, height / 2, height * .18, .066)));
  }
  // The output has the same readable state window as the two inputs.
  box("output-display", width * .12, .008, height * .14, width * .84, .053, height / 2, chassis);
  const outputLabels = ["0", "1", "X"].map(text => print(text, width * .84, height / 2, height * .15, .066));
  outputLabels.forEach((label, i) => { label.name = `output-state-${["0", "1", "X"][i]}`; });
  for (const z of [.065, .935]) {
    const fastener = add(geo("fastener", () => new THREE.CylinderGeometry(.006, .006, .002, 16)), metal);
    fastener.position.set(width * .035, .041, height * z);
  }
  let last = "";
  // This diagram has no mechanical transit: state changes are immediate, including
  // under reduced motion. Keep the shared renderer lifecycle without a frame loop.
  const advance = (_dt: number, _reduced = false) => false;
  const update = (inputs: readonly Value[], output: Value, _animate = false) => {
    const states = inputPins.map((_, i) => logicState(inputs[i])), out = logicState(output), key = states.join("") + out;
    if (last === key) return; last = key;
    channels.forEach((channel, i) => {
      const state = states[i]!;
      channel.material.color.set(state === "1" ? resources.high ?? "#25c997" : state === "X" ? "#e7b45a" : "#87949c");
      channel.labels.forEach((label, n) => { label.visible = n === (state === "0" ? 0 : state === "1" ? 1 : 2); });
    });
    comparisonLabels.forEach((label, n) => { label.visible = n === (states.includes("X") ? 2 : states[0] === states[1] ? 0 : 1); });
    outputMaterial.color.set(out === "1" ? resources.high ?? "#25c997" : out === "X" ? "#e7b45a" : "#667580");
    outputLabels.forEach((label, n) => { label.visible = n === (out === "0" ? 0 : out === "1" ? 1 : 2); });
    group.userData.machine = { inputs: states, output: out };
  };
  update([], { v: 0, u: 1 });
  return { group, pickables, ownedMaterials, inputPins, update, advance, setDetail, topHeight: .08 };
}
