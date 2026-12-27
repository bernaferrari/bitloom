import * as THREE from "three";
import { lightAppearance } from "../render/lightAppearance";
import { MACHINE_FINISH, PAL } from "./tokens3d";
import { STAGE } from "./theme3d";
import { mixHex } from "../render/PartBody";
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
  /** Show a signal. `animate` lets the knob / cap travel (call `advance` every frame). */
  update: (signal: Signal | undefined, animate?: boolean) => void;
  /** Moves an animating actuator toward its detent; returns true while it is still moving. */
  advance: (dt: number) => boolean;
  /** Highest possible surface in part-local coordinates. */
  topHeight: number;
  /** Actual centre of the current value print; follows the physical actuator. */
  controlTop: THREE.Vector3;
  footprint: { w: number; h: number };
  /** Instance-owned materials; cached geometry, neutral finishes and glyphs belong to the host. */
  ownedMaterials: readonly THREE.Material[];
}

/** What a light, switch or button shows for one signal: the same states as the 2D board. */
export interface HardwareLook {
  state: "low" | "high" | "unknown";
  text: "0" | "1" | "X";
  /** Bulb glass, toggle track or button cap colour. */
  fill: string;
  /** Ink of the printed value. */
  ink: string;
}

/** A neutral lens for 0, the chosen lamp colour for 1 and amber for an unknown input. */
export function bulbLook(signal: Signal | undefined, color = PAL.bulbOn): HardwareLook {
  const light = lightAppearance(signal, color);
  if (light.state === "high") return { state: "high", text: "1", fill: color, ink: light.ink };
  if (light.state === "unknown") return { state: "unknown", text: "X", fill: mixHex(PAL.x, PAL.ledOff, 0.62), ink: PAL.xText };
  // Every unlit lamp is the same neutral lens: only a lit one shows its colour.
  return { state: "low", text: "0", fill: PAL.ledOff, ink: PAL.text3 };
}

/** Toggle switch / push button: a green slot or cap for 1, grey for 0; the value printed beside it. */
export function controlLook(signal: Signal | undefined): HardwareLook {
  if (signal?.u) return { state: "unknown", text: "X", fill: mixHex(PAL.x, PAL.switchOffBg, 0.55), ink: PAL.xText };
  if (signal?.v === 1) return { state: "high", text: "1", fill: PAL.switchOnBg, ink: PAL.highText };
  return { state: "low", text: "0", fill: PAL.switchOffBg, ink: PAL.text3 };
}

/** A parent-driven input is a passive readout: its value in mono on a quiet field (PartBody's driven input). */
export function readoutLook(signal: Signal | undefined): HardwareLook {
  if (signal?.u) return { state: "unknown", text: "X", fill: PAL.field, ink: PAL.xText };
  if (signal?.v === 1) return { state: "high", text: "1", fill: PAL.field, ink: PAL.highText };
  return { state: "low", text: "0", fill: PAL.field, ink: PAL.text3 };
}


/** Bevels stay inside the requested footprint and height, rather than extending past the ports. */
function roundedSolid(w: number, h: number, thickness: number, radius: number, bevel: number) {
  return extrude(roundedRectShape(w - bevel * 2, h - bevel * 2, Math.max(0.0001, radius - bevel)), thickness - bevel * 2, bevel)
    .translate(bevel, bevel, bevel);
}

/** A true capsule (or a disc when w = h): round ends, not squared-off corners. */
function capsule(w: number, h: number, thickness: number, bevel: number) {
  const iw = w - bevel * 2, r = h / 2 - bevel;
  const shape = new THREE.Shape();
  shape.moveTo(r, 0);
  shape.lineTo(iw - r, 0);
  shape.absarc(iw - r, -r, r, Math.PI / 2, -Math.PI / 2, true);
  shape.lineTo(r, -r * 2);
  shape.absarc(r, -r, r, -Math.PI / 2, -Math.PI * 1.5, true);
  shape.closePath();
  return extrude(shape, thickness - bevel * 2, bevel).translate(bevel, bevel, bevel);
}

/** A soft round glow printed on the paper under a lit bulb (the 2D halo, never a light source). */
let glowTexture: THREE.DataTexture | null = null;
function glow() {
  if (glowTexture) return glowTexture;
  // Built from data (no canvas), so it also exists in tests and workers.
  const n = 64;
  const data = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const d = Math.hypot(x + 0.5 - n / 2, y + 0.5 - n / 2) / (n / 2);
    const a = d >= 1 ? 0 : d < 0.28 ? 0.75 : 0.75 * (1 - (d - 0.28) / 0.72) ** 1.6;
    const i = (y * n + x) * 4;
    data[i] = data[i + 1] = data[i + 2] = 255;
    data[i + 3] = Math.round(a * 255);
  }
  glowTexture = new THREE.DataTexture(data, n, n, THREE.RGBAFormat);
  glowTexture.magFilter = THREE.LinearFilter;
  glowTexture.minFilter = THREE.LinearFilter;
  glowTexture.needsUpdate = true;
  return glowTexture;
}

/**
 * Real objects with the 2D board's states: a slide toggle whose square block moves along a green /
 * grey slot, a push key whose cap goes down, and a round LED lens that lights in its colour. The host
 * owns resource caches and wires; a state change only swaps colours, maps and transforms.
 */
export function createIOHardware3D({ kind, w, h, color, driven = false, rot = 0 }: {
  kind: HardwareKind;
  w: number;
  h: number;
  color?: string;
  driven?: boolean;
  /** The part's quarter turns; printed values counter-rotate so they always read upright. */
  rot?: number;
}, resources: IOHardwareResources): IOHardware3D {
  const group = new THREE.Group();
  group.name = `io-${kind}`;
  group.userData.driven = driven;
  const pickables: THREE.Mesh[] = [];
  const ownedMaterials: THREE.Material[] = [];
  const scale = Math.min(w / (kind === "led" ? 0.2 : 0.4), h / 0.2);
  const key = `${kind}:${w}:${h}:${driven}`;
  const geometry = (role: string, make: () => THREE.BufferGeometry) => resources.cachedGeo(`io3d:${key}:${role}`, make);
  const finish = (name: string, hex: string, roughness: number) =>
    resources.shared(`io3d:finish:${name}`, () => new THREE.MeshStandardMaterial({ color: hex, roughness, metalness: 0 }));
  const white = finish("white", MACHINE_FINISH.ceramic, 0.5);
  const side = finish("side", mixHex(MACHINE_FINISH.ceramic, MACHINE_FINISH.base, 0.32), 0.5);
  const mesh = (name: string, geo: THREE.BufferGeometry, material: THREE.Material | THREE.Material[], parent: THREE.Object3D = group, pick = true) => {
    const item = new THREE.Mesh(geo, material);
    item.name = `io-${kind}-${name}`;
    item.castShadow = true;
    item.receiveShadow = true;
    parent.add(item);
    if (pick) pickables.push(item);
    return item;
  };
  const glyphMaterial = (look: HardwareLook) => resources.shared(`io3d:glyph:${look.text}:${look.ink}`, () => new THREE.MeshBasicMaterial({
    map: resources.label(look.text, look.ink), transparent: true, depthWrite: false, toneMapped: false,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  }));
  const looks = (fn: (signal: Signal | undefined) => HardwareLook) => [fn({ v: 0, u: 0 }), fn({ v: 1, u: 0 }), fn({ v: 0, u: 1 })];
  const states = kind === "led" ? looks((signal) => bulbLook(signal, color)) : driven ? looks(readoutLook) : looks(controlLook);
  const fills = states.map((look) => new THREE.Color(look.fill));
  const glyphs = states.map(look => glyphMaterial(kind === "switch" && !driven
    ? { ...look, ink: look.state === "high" ? "#08734b" : look.state === "unknown" ? "#9b5700" : "#24344b" }
    : look));
  const glyphGeo = geometry("glyph", () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2));
  // The coloured element (bulb glass, toggle track, button cap) owns its material.
  const tint = new THREE.MeshStandardMaterial({ roughness: kind === "led" ? 0.28 : 0.55, metalness: 0, emissiveIntensity: 0 });
  ownedMaterials.push(tint);
  const controlTop = new THREE.Vector3();
  let glyph: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  let topHeight: number;
  let place: (state: number, t: number) => void = () => {};
  let lampLevel: (k: number) => void = () => {};
  const pad = 0.004 * scale;
  const pill = kind === "led";
  /** The part's body: the 2D outline made solid, with the shared coloured edge. */
  const housing = (thickness: number) => {
    const bw = w - pad * 2, bh = h - pad * 2, bevel = 0.008 * scale;
    return pill ? capsule(bw, bh, thickness, bevel) : roundedSolid(bw, bh, thickness, 0.05 * scale, bevel);
  };

  /** One 2D board pixel at this part's scale. */
  const u = 0.01 * scale;
  if (kind === "led") {
    // A lamp: a low collar in the shared edge colour holding a shallow lens, lit in its own colour for 1
    // and dark (faintly tinted) for 0. A lit lens throws a faint pool of its colour on the page.
    const collarT = 0.04 * scale;
    mesh("housing", geometry("housing", () => housing(collarT)), [white, side]).position.set(pad, 0.002 * scale, pad);
    const top = 0.002 * scale + collarT;
    const r = Math.min(w, h) / 2 - 0.7 * u;
    const lensH = 0.019 * scale;
    tint.roughness = 0.3;
    const lensR = r - 1.6 * u;
    mesh("lens", geometry("lens", () => new THREE.SphereGeometry(1, 48, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(lensR, lensH, lensR)), tint)
      .position.set(w / 2, top, h / 2);
    const lampColor = new THREE.Color(color ?? PAL.bulbOn);
    const halo = new THREE.Mesh(geometry("halo", () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({
      map: glow(), color: lampColor, transparent: true, depthWrite: false, toneMapped: false, opacity: 0,
      blending: STAGE.name === "dark" ? THREE.AdditiveBlending : THREE.NormalBlending,
    }));
    ownedMaterials.push(halo.material);
    halo.name = "io-led-halo";
    halo.userData.glow = true;
    halo.userData.noShadow = true;
    const haloD = (r + 6 * u) * 2;
    halo.scale.set(haloD, 1, haloD);
    halo.position.set(w / 2, 0.0015, h / 2);
    halo.renderOrder = 1;
    halo.visible = false;
    group.add(halo);
    glyph = mesh("value", glyphGeo, glyphs[0]!) as typeof glyph;
    glyph.scale.set(0.124 * scale, 1, 0.124 * scale);
    const surface = top + lensH + 0.0006 * scale;
    glyph.position.set(w / 2, surface, h / 2);
    controlTop.copy(glyph.position);
    topHeight = surface;
    const peak = STAGE.name === "dark" ? 0.42 : 0.2;
    // The pool of light fades with the lens, so an LED never pops on or off.
    lampLevel = (k) => {
      halo.visible = k > 0.01;
      halo.material.opacity = peak * k;
    };
  } else if (driven) {
    // A parent-driven input cannot be operated here: a passive dark readout of its value.
    const base = mesh("housing", geometry("housing", () => housing(0.045 * scale)), [white, side]);
    base.position.set(pad, 0.002 * scale, pad);
    const lensW = w - 7 * u, lensH = h - 7 * u;
    const lens = mesh("lens", geometry("readout", () => roundedSolid(lensW, lensH, 0.004 * scale, 2 * u, 0.001 * scale)), tint);
    lens.position.set((w - lensW) / 2, 0.045 * scale, (h - lensH) / 2);
    glyph = mesh("value", glyphGeo, glyphs[0]!) as typeof glyph;
    glyph.scale.set(0.12 * scale, 1, 0.12 * scale);
    glyph.position.set(w / 2, 0.0496 * scale, h / 2);
    controlTop.copy(glyph.position);
    topHeight = 0.05 * scale;
  } else {
    const bodyT = 0.042 * scale;
    const frame = geometry("housing", () => {
      if (kind !== "switch") return housing(bodyT);
      // Cut the slideway through the frame. Its inner walls occlude the far edge of the track when tilted.
      const lip = 0.006 * scale;
      const inset = pad + lip;
      const shell = roundedRectShape(w - 2 * inset, h - 2 * inset, 0.034 * scale);
      const opening = roundedRectShape(w - 4 * u, h - 4 * u, 0.032 * scale);
      const points = opening.getPoints(8).map(p => p.add(new THREE.Vector2(u, -u)));
      shell.holes.push(new THREE.Path(points));
      return extrude(shell, bodyT - 2 * lip, lip).translate(lip, lip, lip);
    });
    mesh("housing", frame, [white, side]).position.set(pad, 0.002 * scale, pad);
    const top = 0.002 * scale + bodyT;
    const slot = kind === "switch"
      ? { x: 3 * u, w: w - 6 * u, h: h - 6 * u }
      : { x: 3.5 * u, w: Math.min(22 * u, w - 16 * u), h: h - 7 * u };
    const valueX = (slot.x + slot.w + w) / 2;
    glyph = mesh("value", glyphGeo, glyphs[0]!) as typeof glyph;
    glyph.scale.set(0.13 * scale, 1, 0.13 * scale);
    glyph.position.set(valueX, top + 0.0006 * scale, h / 2);
    controlTop.copy(glyph.position);
    if (kind === "switch") {
      const trackTop = top - 0.013 * scale;
      mesh("track", geometry("track", () => roundedSolid(w - 3 * u, h - 3 * u, trackTop, 0.035 * scale, 0.003 * scale)), tint)
        .position.set(1.5 * u, 0, 1.5 * u);
      const knob = new THREE.Group();
      knob.name = "io-switch-knob";
      group.add(knob);
      const block = slot.h - 0.4 * u;
      const blockW = block + 2 * u;
      const blockT = 0.052 * scale;
      const knobFinish = finish("slider", "#fcfdff", 0.36);
      mesh("cap", geometry("knob", () => roundedSolid(blockW, block, blockT, 0.031 * scale, 0.012 * scale)
        .translate(-blockW / 2, 0, -block / 2)), knobFinish, knob);
      knob.position.set(0, trackTop, h / 2);
      topHeight = trackTop + blockT + 0.001 * scale;
      const left = slot.x + 0.2 * u + blockW / 2;
      const knobX = [left, w - left, w / 2];
      glyph.scale.set(.133 * scale, 1, .133 * scale);
      place = (state, t) => {
        const from = knob.userData.from ?? knobX[state]!;
        knob.position.x = from + (knobX[state]! - from) * t;
        glyph.position.set(knob.position.x, topHeight, h / 2);
        controlTop.copy(glyph.position);
      };
    } else {
      // The push key: a square cap that sinks a hair and fills green while it is held.
      const plunger = new THREE.Group();
      plunger.name = "io-button-plunger";
      group.add(plunger);
      const capT = 0.025 * scale;
      mesh("cap", geometry("cap", () => roundedSolid(slot.w, slot.h, capT, 3 * u, 0.005 * scale)), tint, plunger)
        .position.set(-slot.w / 2, 0, -slot.h / 2);
      const up = top - 0.002 * scale, down = top - 0.018 * scale;
      plunger.position.set(slot.x + slot.w / 2, up, h / 2);
      topHeight = up + capT + 0.001 * scale;
      place = (state, t) => {
        const target = state === 1 ? down : up;
        const from = plunger.userData.from ?? target;
        plunger.position.y = from + (target - from) * t;
      };
    }
  }
  glyph.rotation.y = (rot * Math.PI) / 2;
  glyph.userData.noShadow = true;
  glyph.castShadow = false;
  glyph.receiveShadow = false;
  glyph.renderOrder = 2;
  let previous = -1;
  let progress = 1;
  const actuator = group.getObjectByName("io-switch-knob") ?? group.getObjectByName("io-button-plunger");
  const update = (signal: Signal | undefined, animate = false) => {
    const state = signal?.u ? 2 : signal?.v === 1 ? 1 : 0;
    if (state === previous) return;
    const first = previous < 0;
    previous = state;
    group.userData.state = states[state]!.state;
    // An LED warms up (~70 ms) and cools a little slower (~140 ms), like the 2D lens; everything else is paint.
    glowFrom.color.copy(tint.color);
    glowFrom.intensity = tint.emissiveIntensity;
    glowDuration = state === 1 ? 0.07 : 0.14;
    warm = animate && !first && kind === "led" && !driven ? 0 : 1;
    shine(state, warm);
    glyph.material = glyphs[state]!;
    if (actuator) actuator.userData.from = kind === "switch" ? actuator.position.x : actuator.position.y;
    progress = animate && !first && actuator ? 0 : 1;
    place(state, progress);
  };
  const glowFrom = { color: new THREE.Color(), intensity: 0 };
  let warm = 1;
  let glowDuration = 0.07;
  const shine = (state: number, t: number) => {
    // Only a lit LED glows; a green slot is paint, not light.
    const intensity = kind === "led" && !driven ? (state === 1 ? STAGE.ledGlow : state === 2 ? 0.12 : 0) : 0;
    tint.color.copy(glowFrom.color).lerp(fills[state]!, t);
    tint.emissive.copy(tint.color);
    tint.emissiveIntensity = glowFrom.intensity + (intensity - glowFrom.intensity) * t;
    lampLevel(Math.max(0, (tint.emissiveIntensity - 0.12) / (STAGE.ledGlow - 0.12)));
  };
  /** A toggle reaches its detent in 90 ms, a push cap in 60 ms (ease-out), the same as the 2D board. */
  const travel = kind === "button" ? 0.06 : 0.09;
  const advance = (dt: number) => {
    if (previous < 0) return false;
    if (warm < 1) {
      warm = Math.min(1, warm + dt / glowDuration);
      shine(previous, 1 - (1 - warm) ** 2);
    }
    if (progress < 1) {
      progress = Math.min(1, progress + dt / travel);
      place(previous, 1 - (1 - progress) ** 3);
    }
    return progress < 1 || warm < 1;
  };
  update(undefined);
  return { group, pickables, update, advance, topHeight, controlTop, footprint: { w, h }, ownedMaterials };
}
