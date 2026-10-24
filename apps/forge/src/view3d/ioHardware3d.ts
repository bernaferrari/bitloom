import { carveComponentEntrances } from "./componentEntrances3d";
import * as THREE from "three";
import { lightAppearance } from "../render/lightAppearance";
import { MACHINE_FINISH, PAL } from "./tokens3d";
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

/** Bulb: lit in its own colour for 1, frosted grey for 0, amber for unknown (PartBody "led"). */
export function bulbLook(signal: Signal | undefined, color = PAL.bulbOn): HardwareLook {
  const light = lightAppearance(signal, color);
  if (light.state === "high") return { state: "high", text: "1", fill: color, ink: light.ink };
  if (light.state === "unknown") return { state: "unknown", text: "X", fill: "#f4dcae", ink: PAL.x };
  return { state: "low", text: "0", fill: PAL.ledOff, ink: "#6b717b" };
}

/** Toggle switch / push button: green track or cap for 1, grey for 0 (PartBody "switch"). */
export function controlLook(signal: Signal | undefined): HardwareLook {
  if (signal?.u) return { state: "unknown", text: "X", fill: "#f4dcae", ink: PAL.x };
  if (signal?.v === 1) return { state: "high", text: "1", fill: PAL.switchOnBg, ink: "#ffffff" };
  return { state: "low", text: "0", fill: PAL.switchOffBg, ink: PAL.text3 };
}

/** A parent-driven input is a small dark readout (PartBody's driven input). */
export function readoutLook(signal: Signal | undefined): HardwareLook {
  if (signal?.u) return { state: "unknown", text: "X", fill: PAL.lcdBg, ink: PAL.x };
  if (signal?.v === 1) return { state: "high", text: "1", fill: PAL.lcdBg, ink: PAL.lcdInk };
  return { state: "low", text: "0", fill: PAL.lcdBg, ink: "#aab2bf" };
}

/** Bevels stay inside the requested footprint and height, rather than extending past the ports. */
function roundedSolid(w: number, h: number, thickness: number, radius: number, bevel: number) {
  return extrude(roundedRectShape(w - bevel * 2, h - bevel * 2, Math.max(0.0001, radius - bevel)), thickness - bevel * 2, bevel)
    .translate(bevel, bevel, bevel);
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
 * Real objects with the 2D board's states: a toggle whose white knob slides along a green / grey
 * track, a push button whose cap goes down, and a round bulb that lights in its colour. The host
 * owns resource caches and wires; a state change only swaps colours, maps and transforms.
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
  const finish = (name: string, hex: string, roughness: number) =>
    resources.shared(`io3d:finish:${name}`, () => new THREE.MeshStandardMaterial({ color: hex, roughness, metalness: 0 }));
  const white = finish("white", MACHINE_FINISH.ceramic, 0.5);
  const side = finish("side", MACHINE_FINISH.base, 0.62);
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
  const glyphs = states.map(glyphMaterial);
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
  const entrance = (thickness: number, radius: number) => carveComponentEntrances(roundedSolid(w - pad * 2, h - pad * 2, thickness, radius, 0.006 * scale),
    [{ x: (kind === "led" ? 0 : w) - pad, z: h / 2 - pad, dx: kind === "led" ? -1 : 1, dz: 0 }], { offsetY: 0.002 * scale });

  if (kind === "led") {
    // An indicator lamp: a white ceramic base, a tall glass dome that is frosted when off and glows
    // warm in its colour when on, a soft glow around the glass and a pool of light on the paper.
    const r = Math.min(w, h) / 2 - pad;
    const base = mesh("housing", geometry("housing", () => entrance(0.03 * scale, r)), [white, side]);
    base.position.set(pad, 0.002 * scale, pad);
    const baseTop = 0.032 * scale;
    const seam = mesh("seam", geometry("seam", () => new THREE.RingGeometry(r * 0.78, r * 0.86, 40).rotateX(-Math.PI / 2)),
      resources.shared("io3d:bulb-seam", () => new THREE.MeshBasicMaterial({ color: "#c9ccd3", toneMapped: false })), group, false);
    seam.position.set(w / 2, baseTop + 0.0004 * scale, h / 2);
    seam.userData.noShadow = true;
    const domeR = r * 0.76;
    const domeH = 0.1 * scale;
    tint.transparent = true;
    tint.opacity = 0.94;
    tint.roughness = 0.2;
    mesh("lens", geometry("dome", () => new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2).scale(domeR, domeH, domeR)), tint)
      .position.set(w / 2, baseTop, h / 2);
    const lampColor = new THREE.Color(color ?? PAL.bulbOn);
    const halo = new THREE.Mesh(geometry("halo", () => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({
      map: glow(), color: lampColor, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.5,
    }));
    ownedMaterials.push(halo.material);
    halo.name = "io-led-halo";
    halo.userData.glow = true;
    halo.userData.noShadow = true;
    halo.scale.set(r * 5, 1, r * 5);
    halo.position.set(w / 2, 0.0015, h / 2);
    halo.renderOrder = 1;
    halo.visible = false;
    group.add(halo);
    const aura = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glow(), color: lampColor, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.55, blending: THREE.AdditiveBlending,
    }));
    ownedMaterials.push(aura.material);
    aura.name = "io-led-aura";
    aura.userData.glow = true;
    aura.userData.noShadow = true;
    aura.scale.set(r * 3.2, r * 3.2, 1);
    aura.position.set(w / 2, baseTop + domeH * 0.55, h / 2);
    aura.renderOrder = 3;
    aura.visible = false;
    // Light, not an object: it never takes a click or a ray.
    aura.raycast = () => {};
    group.add(aura);
    glyph = mesh("value", glyphGeo, glyphs[0]!) as typeof glyph;
    glyph.scale.set(0.08 * scale, 1, 0.08 * scale);
    const surface = baseTop + domeH + 0.0006 * scale;
    glyph.position.set(w / 2, surface, h / 2);
    controlTop.copy(glyph.position);
    topHeight = surface;
    // The glass says 0 or 1 by itself; only an unconnected lamp needs its amber X.
    place = (state) => {
      glyph.visible = state === 2;
    };
    // The pool of light and the aura fade with the glass, so a bulb never pops on or off.
    lampLevel = (k) => {
      halo.visible = aura.visible = k > 0.01;
      halo.material.opacity = 0.5 * k;
      aura.material.opacity = 0.55 * k;
    };
  } else if (driven) {
    // A parent-driven input cannot be operated here: a passive dark readout of its value.
    const base = mesh("housing", geometry("housing", () => entrance(0.05 * scale, kind === "switch" ? (h - pad * 2) / 2 : 0.04 * scale)), [white, side]);
    base.position.set(pad, 0.002 * scale, pad);
    const lensW = w - 0.05 * scale, lensH = h - 0.05 * scale;
    const lens = mesh("lens", geometry("readout", () => roundedSolid(lensW, lensH, 0.006 * scale, kind === "switch" ? lensH / 2 : 0.025 * scale, 0.001 * scale)), tint);
    lens.position.set((w - lensW) / 2, 0.049 * scale, (h - lensH) / 2);
    glyph = mesh("value", glyphGeo, glyphs[0]!) as typeof glyph;
    glyph.scale.set(0.09 * scale, 1, 0.09 * scale);
    glyph.position.set(w / 2, 0.0555 * scale, h / 2);
    controlTop.copy(glyph.position);
    topHeight = 0.056 * scale;
  } else if (kind === "switch") {
    // The 2D toggle made solid: a pill that is green for 1 and grey for 0, with a white knob that
    // slides to the 1 side. The pill itself is the coloured element, exactly like the board.
    const r = (h - pad * 2) / 2;
    const bodyT = 0.05 * scale;
    mesh("housing", geometry("housing", () => entrance(bodyT, r)), tint).position.set(pad, 0.002 * scale, pad);
    const knob = new THREE.Group();
    knob.name = "io-switch-knob";
    group.add(knob);
    const knobR = r - 0.026 * scale;
    const knobH = 0.03 * scale;
    const top = 0.002 * scale + bodyT;
    mesh("cap", geometry("knob", () => new THREE.CylinderGeometry(knobR, knobR, knobH, 40).translate(0, knobH / 2, 0)), [white, white, side], knob);
    const rim = mesh("knob-rim", geometry("knob-rim", () => new THREE.RingGeometry(knobR - 0.004 * scale, knobR, 40).rotateX(-Math.PI / 2)),
      resources.shared("io3d:knob-rim", () => new THREE.MeshBasicMaterial({ color: "#9aa1ab", toneMapped: false, transparent: true, opacity: 0.8, depthWrite: false })), knob, false);
    rim.position.y = knobH + 0.0004 * scale;
    rim.userData.noShadow = true;
    knob.position.set(w / 2, top, h / 2);
    glyph = mesh("value", glyphGeo, glyphs[0]!) as typeof glyph;
    glyph.scale.set(0.075 * scale, 1, 0.075 * scale);
    const glyphY = top + 0.0006 * scale;
    topHeight = top + knobH + 0.001 * scale;
    const left = h / 2, right = w - h / 2;
    const knobX = [left, right, w / 2];
    // The value is printed on the free end of the pill, as in the 2D toggle.
    const textX = [w - 0.075 * scale, 0.075 * scale, w / 2];
    place = (state, t) => {
      const from = knob.userData.from ?? knobX[state]!;
      knob.position.x = from + (knobX[state]! - from) * t;
      glyph.position.set(textX[state]!, glyphY, h / 2);
      glyph.visible = state !== 2;
      controlTop.copy(glyph.position);
    };
  } else {
    // The push button: a grey cap that goes down (and turns green) while it is pressed.
    const base = mesh("housing", geometry("housing", () => entrance(0.05 * scale, 0.04 * scale)), [white, side]);
    base.position.set(pad, 0.002 * scale, pad);
    const plunger = new THREE.Group();
    plunger.name = "io-button-plunger";
    group.add(plunger);
    const capW = w - 0.08 * scale, capH = h - 0.07 * scale, capT = 0.03 * scale;
    const cap = mesh("cap", geometry("cap", () => roundedSolid(capW, capH, capT, 0.03 * scale, 0.006 * scale)), tint, plunger);
    cap.position.set(-capW / 2, 0, -capH / 2);
    glyph = mesh("value", glyphGeo, glyphs[0]!, plunger) as typeof glyph;
    glyph.scale.set(0.07 * scale, 1, 0.07 * scale);
    glyph.position.y = capT + 0.0006 * scale;
    glyph.visible = false;
    const up = 0.05 * scale, down = 0.036 * scale;
    plunger.position.set(w / 2, up, h / 2);
    topHeight = up + capT + 0.001 * scale;
    place = (state, t) => {
      const target = state === 1 ? down : up;
      const from = plunger.userData.from ?? target;
      plunger.position.y = from + (target - from) * t;
      controlTop.set(w / 2, plunger.position.y + glyph.position.y, h / 2);
    };
  }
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
    // A bulb warms up (~70 ms) and cools a little slower (~140 ms), like the 2D lens; everything else is paint.
    glowFrom.color.copy(tint.color);
    glowFrom.intensity = tint.emissiveIntensity;
    glowFrom.opacity = tint.opacity;
    glowDuration = state === 1 ? 0.07 : 0.14;
    warm = animate && !first && kind === "led" && !driven ? 0 : 1;
    shine(state, warm);
    glyph.material = glyphs[state]!;
    if (actuator) actuator.userData.from = kind === "switch" ? actuator.position.x : actuator.position.y;
    progress = animate && !first && actuator ? 0 : 1;
    place(state, progress);
  };
  const glowFrom = { color: new THREE.Color(), intensity: 0, opacity: 1 };
  let warm = 1;
  let glowDuration = 0.07;
  const shine = (state: number, t: number) => {
    // Only a lit bulb glows; a green track is paint, not light.
    const intensity = kind === "led" && !driven ? (state === 1 ? 1.15 : state === 2 ? 0.12 : 0) : 0;
    const opacity = kind === "led" ? (state === 1 ? 1 : 0.94) : tint.opacity;
    tint.color.copy(glowFrom.color).lerp(fills[state]!, t);
    tint.emissive.copy(tint.color);
    tint.emissiveIntensity = glowFrom.intensity + (intensity - glowFrom.intensity) * t;
    tint.opacity = glowFrom.opacity + (opacity - glowFrom.opacity) * t;
    lampLevel(Math.max(0, (tint.emissiveIntensity - 0.12) / (1.15 - 0.12)));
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
