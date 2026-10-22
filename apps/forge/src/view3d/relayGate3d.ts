import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { PinSpec } from "../model/library";
import { localPin } from "../model/geometry";
import { carveComponentEntrances, componentEntrances } from "./componentEntrances3d";
import { extrude, roundedRectShape } from "./three-util";
import { MACHINE_FINISH, MACHINE_SIGNAL } from "./tokens3d";

import type { RelayKind } from "../render/relayTeaching";
export { relayGateSupported, type RelayKind } from "../render/relayTeaching";
type Value = { v: number; u: number };
type Level = 0 | 1 | "X";

/** Ideal contacts: a separate control circuit operates a powered series/parallel network. */
export function relayNetwork(kind: RelayKind, inputs: readonly Value[]) {
  const contacts: Level[] = inputs.map(value => value.u ? "X" : kind === "not" ? value.v ? 0 : 1 : value.v ? 1 : 0);
  const branches: Level[] = [];
  let powered: Level = kind === "and" ? 1 : 0;
  for (const closed of contacts) {
    if (kind === "and") powered = powered === 0 || closed === 0 ? 0 : powered === "X" || closed === "X" ? "X" : 1;
    else powered = powered === 1 || closed === 1 ? 1 : powered === "X" || closed === "X" ? "X" : 0;
    branches.push(kind === "and" ? powered : closed);
  }
  return { contacts, branches, output: powered };
}

interface Resources {
  cachedGeo: (key: string, make: () => THREE.BufferGeometry) => THREE.BufferGeometry;
  shared: <T extends THREE.Material>(key: string, make: () => T) => T;
  label: (text: string) => THREE.Texture;
}

/** A real contact arrangement, not a conveyor that consumes input bits. All coordinates stay inside the logical footprint. */
export function createRelayGate3D(kind: RelayKind, width: number, height: number, pins: readonly PinSpec[], resources: Resources) {
  const group = new THREE.Group(); group.name = `relay-${kind}`;
  const coilOffset = kind === "or" ? .03 : 0;
  let mount: THREE.Object3D = group;
  const inputPins = pins.filter(pin => pin.dir === "in");
  const rows = inputPins.map(pin => pin.at * .1);
  const key = `${kind}:${width}:${height}:${rows.join(",")}`;
  const copper = resources.shared("relay:copper", () => new THREE.MeshStandardMaterial({ color: 0xa78555, roughness: .45, metalness: .5 }));
  const metal = resources.shared("relay:steel", () => new THREE.MeshStandardMaterial({ color: 0x9caab2, roughness: .36, metalness: .65 }));
  const dark = resources.shared("relay:insulator", () => new THREE.MeshStandardMaterial({ color: MACHINE_FINISH.recess, roughness: .8 }));
  const ceramic = resources.shared("relay:ceramic", () => new THREE.MeshStandardMaterial({ color: MACHINE_FINISH.ceramic, roughness: .6 }));
  const ownedMaterials: THREE.Material[] = [];
  const pickables: THREE.Mesh[] = [];
  const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D = mount) => {
    const item = new THREE.Mesh(geometry, material); parent.add(item); pickables.push(item); return item;
  };
  const geo = (name: string, make: () => THREE.BufferGeometry) => resources.cachedGeo(`relay:${key}:${name}`, make);
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, material = ceramic) => {
    const item = mesh(geo(`box:${w}:${h}:${d}`, () => new THREE.BoxGeometry(w, h, d)), material);
    item.position.set(x, y, z); return item;
  };
  // Keep the conventional gate silhouettes around their exposed contact networks.
  const outline = (inset: number) => {
    if (kind === "not") return roundedRectShape(width - 2 * inset, height - 2 * inset, .022);
    const w = width - 2 * inset, h = height - 2 * inset, nose = w * .28;
    const shape = new THREE.Shape();
    if (kind === "or") {
      shape.moveTo(0, 0);
      shape.bezierCurveTo(w * .65, 0, w * .88, -h * .10, w, -h / 2);
      shape.bezierCurveTo(w * .88, -h * .90, w * .65, -h, 0, -h);
      shape.quadraticCurveTo(w * .16, -h / 2, 0, 0);
      return shape;
    }
    shape.moveTo(0, 0); shape.lineTo(w - nose, 0);
    shape.absellipse(w - nose, -h / 2, nose, h / 2, Math.PI / 2, -Math.PI / 2, true, 0);
    shape.lineTo(0, -h); shape.closePath();
    return shape;
  };
  const neutral = mesh(geo("base", () => carveComponentEntrances(extrude(outline(.004), .035, .002).translate(.004, 0, .004),
    componentEntrances(pins, width, height), { inspectionHeight: .035, inspectionInset: .04 + coilOffset })), dark);
  neutral.name = "relay-recessed-base";
  const rim = mesh(geo("rim", () => {
    const shape = outline(.004);
    const inner = outline(.016).getPoints(64).map(p => new THREE.Vector2(p.x + .012, p.y - .012));
    shape.holes.push(new THREE.Path(inner));
    return carveComponentEntrances(extrude(shape, .012, .001).translate(.004, .035, .004),
      componentEntrances(pins, width, height));
  }), ceramic);
  rim.name = "relay-symbol-rim";

  const text = (caption: string, x: number, z: number, w: number, h = .025) => {
    const material = resources.shared(`relay:label:${caption}`, () => new THREE.MeshBasicMaterial({ map: resources.label(caption), transparent: true, depthWrite: false, toneMapped: false }));
    const item = mesh(geo(`label:${w}:${h}`, () => new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2)), material);
    item.position.set(x, .049, z); return item;
  };
  text(kind.toUpperCase(), .052, .029, .067);
  text(kind === "and" ? "SERIES" : kind === "or" ? "PARALLEL" : "NC", kind === "and" ? width * .51 : kind === "or" ? width * .57 : width - .073, kind === "or" ? .077 : .029, Math.min(.11, width * .3), .019);
  const levelMaterial = () => {
    const material = new THREE.MeshStandardMaterial({ color: MACHINE_SIGNAL.low, roughness: .45, metalness: .25 });
    ownedMaterials.push(material); return material;
  };
  const point = (x: number, z: number, y = .05) => new THREE.Vector3(x, y, z);
  const path = (points: THREE.Vector3[], material: THREE.Material, radius = .003) => {
    return mesh(geo(`path:${radius}:${points.map(p => p.toArray().join(",")).join(";")}`, () => {
      const clean = points.filter((p, i) => !i || p.distanceToSquared(points[i - 1]!) > 1e-12);
      const curve = new THREE.CurvePath<THREE.Vector3>();
      let cursor = clean[0]!;
      for (let i = 1; i < clean.length - 1; i++) {
        const previous = clean[i - 1]!, corner = clean[i]!, next = clean[i + 1]!;
        const inset = Math.min(.008, previous.distanceTo(corner) * .25, corner.distanceTo(next) * .25);
        const entry = corner.clone().lerp(previous, inset / corner.distanceTo(previous));
        const exit = corner.clone().lerp(next, inset / corner.distanceTo(next));
        if (cursor.distanceToSquared(entry) > 1e-12) curve.add(new THREE.LineCurve3(cursor, entry));
        curve.add(new THREE.QuadraticBezierCurve3(entry, corner, exit));
        cursor = exit;
      }
      const end = clean.at(-1)!;
      if (cursor.distanceToSquared(end) > 1e-12) curve.add(new THREE.LineCurve3(cursor, end));
      const pieces: THREE.BufferGeometry[] = [new THREE.TubeGeometry(curve, Math.max(24, Math.ceil(curve.getLength() / .001)), radius, 16, false)];
      // Close internal lead ends at coil and contact joins, without extending external pins.
      for (const p of [clean[0]!, end]) if (p.x > radius && p.x < width - radius)
        pieces.push(new THREE.SphereGeometry(radius, 16, 10).translate(p.x, p.y, p.z));
      const geometry = mergeGeometries(pieces);
      pieces.forEach(piece => piece.dispose());
      return geometry;
    }), material);
  };
  const outputX = kind === "and" ? width * .68 : kind === "or" ? width * .70 : width - .037;
  const returnEndX = kind === "and" ? width * .72 : kind === "or" ? width * .43 : width - .03;
  const returnX = .12 + coilOffset, returnZ = height - .029;
  path([point(returnX, rows[0]! + .029), point(returnX, returnZ), point(returnEndX, returnZ)], copper, .0025);
  text("0V", kind === "or" ? returnX - .025 : returnX + .035, returnZ - .018, .038, .02);
  const laneX = width * (kind === "and" ? .52 : .61);
  const supplyX = kind === "and" ? laneX : width * .37;
  text("+5V", supplyX + .039, .052, .048, .02);
  const positive = resources.shared("relay:positive", () => new THREE.MeshStandardMaterial({ color: 0x985951, roughness: .6 }));
  for (const [x, z, collar] of [[supplyX, .045, positive], [returnX, returnZ, dark]] as const) {
    const ring = mesh(geo("binding-collar", () => new THREE.CylinderGeometry(.011, .011, .006, 12)), collar);
    ring.position.set(x, .043, z);
    const post = mesh(geo("binding-post", () => new THREE.CylinderGeometry(.006, .006, .012, 12)), copper);
    post.position.set(x, .051, z);
  }
  const feed = levelMaterial(); feed.color.set(MACHINE_SIGNAL.high);
  const outputMaterial = levelMaterial();
  const branchMaterials: THREE.MeshStandardMaterial[] = [];
  const coils: THREE.MeshStandardMaterial[] = [];
  const blades: THREE.Group[] = [];
  const bladeMaterials: THREE.MeshStandardMaterial[] = [];
  const mechanisms: { pivot: THREE.Group; plunger: THREE.Mesh; link: THREE.Mesh; spring: THREE.Mesh; anchor: THREE.Vector3; coilZ: number; angle: number; from: number; target: number; elapsed: number; energized: number; fromEnergized: number; targetEnergized: number; known: boolean }[] = [];
  const axis = new THREE.Vector3(0, 1, 0), direction = new THREE.Vector3();
  const movingAnchor = new THREE.Vector3(), coilAnchor = new THREE.Vector3();
  const fitBetween = (item: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => {
    direction.subVectors(b, a);
    item.position.copy(a).add(b).multiplyScalar(.5);
    item.quaternion.setFromUnitVectors(axis, direction.clone().normalize());
    item.scale.set(1, direction.length(), 1);
  };
  const length = Math.min(.064, width * .22);
  const firstRow = rows[0]!;
  if (kind === "and") path([point(supplyX, .045), point(supplyX, firstRow - length / 2)], feed);
  else path([point(supplyX, .045), point(supplyX, rows.at(-1)!)], feed);

  inputPins.forEach((pin, index) => {
    const z = rows[index]!;
    const coilAssembly = new THREE.Group(); coilAssembly.name = `relay-coil-assembly-${index}`;
    coilAssembly.position.x = coilOffset; group.add(coilAssembly); mount = coilAssembly;
    const coilMat = levelMaterial(); coils.push(coilMat);
    const input = localPin(pin, width / .1, height / .1);
    const inletX = .04;
    const inputLead = path([point(input.x * .1 - coilOffset, input.y * .1, .009), point(inletX, z, .009), point(inletX, z, .086), point(.055, z, .086), point(.055, z, .078)], coilMat);
    inputLead.name = `relay-coil-feed-${index}`;
    const core = mesh(geo("core", () => new THREE.CylinderGeometry(.012, .012, .045, 32).rotateZ(Math.PI / 2)), metal);
    core.position.set(.076, .062, z);
    // An insulating bobbin separates the electrical winding from the magnetic core.
    const bobbin = mesh(geo("coil-bobbin", () => new THREE.CylinderGeometry(.0138, .0138, .046, 32, 1, true).rotateZ(Math.PI / 2)), ceramic);
    bobbin.name = `relay-bobbin-${index}`; bobbin.position.set(.076, .062, z);
    for (const x of [.050, .098]) {
      const flange = mesh(geo("bobbin-flange", () => {
        const shape = new THREE.Shape(); shape.absarc(0, 0, .0185, 0, Math.PI * 2, false);
        const hole = new THREE.Path(); hole.absarc(0, 0, .0122, 0, Math.PI * 2, true); shape.holes.push(hole);
        return new THREE.ExtrudeGeometry(shape, { depth: .002, bevelEnabled: false, curveSegments: 32 }).rotateY(Math.PI / 2);
      }), ceramic);
      flange.name = `relay-flange-${index}-${x < .07 ? "left" : "right"}`;
      flange.position.set(x, .062, z);
    }
    const helix = Array.from({ length: 289 }, (_, step) => {
      const t = step / 288, angle = t * Math.PI * 12;
      return new THREE.Vector3(.055 + t * .040, .062 + Math.cos(angle) * .016, z + Math.sin(angle) * .016);
    });
    const winding = mesh(geo(`coil:${index}`, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helix), 288, .0016, 12, false)), copper);
    winding.name = `relay-winding-${index}`;
    const returnLead = path([point(.095, z, .078), point(.095, z, .086), point(.105, z, .086), point(.105, z + .029, .086), point(.105, z + .029), point(returnX - coilOffset, z + .029)], copper, .002);
    returnLead.name = `relay-coil-return-${index}`;
    text(String.fromCharCode(65 + index), .07, z - .029, .024, .022);
    mount = group;
    const alongZ = kind === "and";
    const hingeX = alongZ ? laneX : width * (kind === "or" ? .53 : .65) - length / 2;
    const hingeZ = alongZ ? z - length / 2 : z;
    const endX = alongZ ? hingeX : hingeX + length;
    const endZ = alongZ ? hingeZ + length : hingeZ;
    for (const [position, [x, zz]] of [[hingeX, hingeZ], [endX, endZ]].entries()) {
      box(.014, .008, .014, x!, .039, zz!, dark);
      const contact = mesh(geo("contact", () => new THREE.CylinderGeometry(.005, .005, .007, 24)), copper);
      contact.position.set(x!, .050, zz!);
      contact.name = `relay-${position === 0 ? "hinge" : "fixed"}-${index}`;
    }
    const pivot = new THREE.Group(); pivot.name = `relay-contact-${index}`; pivot.userData.contact = { length, alongZ, fixed: [endX, .055, endZ] }; pivot.position.set(hingeX, .055, hingeZ); group.add(pivot); blades.push(pivot);
    const bladeMat = levelMaterial(); bladeMaterials.push(bladeMat);
    const arm = mesh(geo(`blade:${alongZ}:${length}`, () => new THREE.BoxGeometry(alongZ ? .006 : length, .003, alongZ ? length : .006)), bladeMat, pivot);
    arm.name = "relay-blade";
    arm.position.set(alongZ ? 0 : length / 2, 0, alongZ ? length / 2 : 0);
    // Separate the copper electrical winding from the magnetic armature and insulated actuator.
    const plunger = box(.004, .024, .026, .110 + coilOffset, .062, z, metal);
    plunger.name = `relay-armature-${index}`;
    const link = mesh(geo("actuator-link", () => new THREE.CylinderGeometry(.0018, .0018, 1, 12)), metal);
    link.name = `relay-link-${index}`;
    const pusher = box(.007, .019, .007, 0, 0, 0, dark);
    pivot.add(pusher); pusher.position.set(alongZ ? 0 : length * .42, .011, alongZ ? length * .42 : 0);
    const spring = mesh(geo("return-spring", () => {
      const points = Array.from({ length: 121 }, (_, i) => {
        const t = i / 120, envelope = Math.sin(Math.PI * t);
        return new THREE.Vector3(Math.cos(t * Math.PI * 10) * .0025 * envelope, t - .5, Math.sin(t * Math.PI * 10) * .0025 * envelope);
      });
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 120, .0007, 8, false);
    }), metal);
    spring.name = `relay-return-spring-${index}`;
    const anchor = point(hingeX - .012, hingeZ - .014, .043);
    box(.008, .008, .008, anchor.x, anchor.y, anchor.z, dark);
    mechanisms.push({ pivot, plunger, link, spring, anchor, coilZ: z, angle: 0, from: 0, target: 0, elapsed: .24, energized: 0, fromEnergized: 0, targetEnergized: 0, known: false });
    const branch = levelMaterial(); branchMaterials.push(branch);
    if (alongZ) {
      const next = rows[index + 1];
      if (next !== undefined) path([point(endX, endZ), point(endX, next - length / 2)], branch);
      else path([point(endX, endZ), point(outputX, endZ), point(outputX, height / 2)], branch);
    } else {
      path([point(supplyX, z), point(hingeX, z)], feed);
      path([point(endX, z), point(outputX, z)], branch);
    }
  });
  if (kind !== "and" && rows.length > 1) path([point(outputX, firstRow), point(outputX, rows.at(-1)!)], outputMaterial);
  const outputPin = pins.find(pin => pin.dir === "out")!;
  const outputPosition = localPin(outputPin, width / .1, height / .1);
  path([point(outputX, height / 2), point(width - .04, outputPosition.y * .1), point(width - .04, outputPosition.y * .1, .009), point(width, outputPosition.y * .1, .009)], outputMaterial);
  // The load branches below the last contact, so it cannot be shorted by a crossing power rail.
  const loadX = kind === "and" ? width * .60 : kind === "or" ? width * .43 : width - .07;
  const loadRow = rows.at(-1)! + (kind === "and" ? length / 2 : 0);
  // AND taps its straight horizontal rail. OR routes below both contacts so the
  // load lead cannot cross the open contact gap or leave a stub at the elbow.
  const loadStart = loadRow + (kind === "or" ? .024 : 0);
  const loadCenter = (loadStart + returnZ) / 2;
  path(kind === "or"
    ? [point(outputX, loadRow), point(outputX, loadStart), point(loadX, loadStart), point(loadX, loadCenter - .0115)]
    : [point(loadX, loadStart), point(loadX, loadCenter - .0115)], outputMaterial, .002);
  path([point(loadX, loadCenter + .0115), point(loadX, returnZ)], copper, .002);
  const resistor = mesh(geo("load", () => new THREE.CapsuleGeometry(.006, .011, 6, 24).rotateX(Math.PI / 2)), ceramic);
  resistor.position.set(loadX, .05, loadCenter);
  text("R", loadX - .016, loadCenter, .015, .016);
  const tone = (level: Level) => level === "X" ? MACHINE_SIGNAL.x : level ? MACHINE_SIGNAL.high : MACHINE_SIGNAL.low;
  let last = "";
  const poseMechanism = (index: number) => {
    const m = mechanisms[index]!;
    if (kind === "and") m.pivot.rotation.x = -m.angle;
    else m.pivot.rotation.z = m.angle;
    m.plunger.position.x = .110 + coilOffset - .007 * m.energized;
    m.pivot.updateMatrix();
    movingAnchor.set(kind === "and" ? 0 : length * .42, .0205, kind === "and" ? length * .42 : 0).applyMatrix4(m.pivot.matrix);
    coilAnchor.set(m.plunger.position.x, .075, m.coilZ);
    fitBetween(m.link, coilAnchor, movingAnchor);
    movingAnchor.set(kind === "and" ? 0 : length * .42, .014, kind === "and" ? length * .42 : 0).applyMatrix4(m.pivot.matrix);
    fitBetween(m.spring, m.anchor, movingAnchor);
  };
  const advance = (seconds: number, reducedMotion = false) => {
    let active = false;
    mechanisms.forEach((m, index) => {
      if (m.elapsed >= .24) return;
      m.elapsed = reducedMotion ? .24 : Math.min(.24, m.elapsed + Math.max(0, seconds));
      const t = m.elapsed / .24, eased = t * t * (3 - 2 * t);
      m.angle = m.from + (m.target - m.from) * eased;
      m.energized = m.fromEnergized + (m.targetEnergized - m.fromEnergized) * eased;
      poseMechanism(index);
      active ||= m.elapsed < .24;
    });
    return active;
  };
  const update = (inputs: readonly Value[], output: Value, animate = false) => {
    const tag = JSON.stringify([inputs.map(v => [v.v, v.u]), output.v, output.u]);
    if (tag === last) return; last = tag;
    const network = relayNetwork(kind, inputs);
    network.contacts.forEach((closed, index) => {
      const pivot = blades[index]!;
      pivot.visible = closed !== "X";
      const m = mechanisms[index]!;
      m.plunger.visible = m.link.visible = m.spring.visible = closed !== "X";
      const target = closed === 0 ? .52 : 0;
      const energized = inputs[index]?.v ? 1 : 0;
      if (target !== m.target || energized !== m.targetEnergized || !m.known || !animate) {
        m.from = m.angle; m.fromEnergized = m.energized;
        m.target = target; m.targetEnergized = energized;
        m.elapsed = animate && m.known && closed !== "X" ? 0 : .24;
        if (m.elapsed === .24) { m.angle = target; m.energized = energized; }
        poseMechanism(index);
      }
      m.known = closed !== "X";
      coils[index]!.color.set(tone(inputs[index]?.u ? "X" : inputs[index]?.v ? 1 : 0));
      bladeMaterials[index]!.color.set(tone(kind === "and" && index > 0 ? network.branches[index - 1]! : 1));
      branchMaterials[index]!.color.set(tone(kind === "and" ? network.branches[index]! : network.output));
    });
    outputMaterial.color.set(tone(output.u ? "X" : output.v ? 1 : 0));
    group.userData.relay = { kind, ...network, actualOutput: output.u ? "X" : output.v & 1 };
  };
  update(inputPins.map(() => ({ v: 0, u: 1 })), { v: 0, u: 1 });
  return { group, pickables, ownedMaterials, update, advance, inputPins, topHeight: .115 };
}
