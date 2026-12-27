import * as THREE from "three";
import type { PinSpec } from "../model/library";
import type { Rot } from "../model/types";
import { roundPolyline } from "../model/wireCrossings";
import { CABLE_Y, conductorJointFrame, conductorJointGeometry, conductorSegmentFrame, conductorSegmentGeometry } from "./conductor3d";
import { makeTrack, type Track, type TrackPoint } from "./packets";
import { S, extrude, gateShape, roundedRectShape } from "./three-util";
import { PAL } from "./tokens3d";
import { themeName } from "./theme3d";

/*
 * Build-mode visuals for the 3D world: the placement hologram, pin rings, the belt preview that
 * follows a wire drag, selection frames, the box-select rectangle and landing dust. Everything is
 * a handful of draw calls (instanced where it repeats) and lives in one group.
 */

const GATES = new Set(["and", "or", "nand", "nor", "xor", "xnor", "not", "buf"]);
/** Accent per part family (same crayons as the hotbar). */
export const FAMILY_HUE: Record<string, string> = {
  io: "#2ee6a0",
  gates: "#8b7bff",
  wiring: "#38c6ff",
  plexers: "#ffb02e",
  arith: "#ff5fa2",
  memory: "#b78bff",
  chips: "#ffd23f",
};
/** Pins are wiring affordances: the one action colour (--accent), outputs a shade deeper. */
export const PIN_IN = new THREE.Color(PAL.accent);
export const PIN_OUT = new THREE.Color(PAL.accent).multiplyScalar(0.7);
const OK = new THREE.Color(PAL.high);
const BAD = new THREE.Color(PAL.err);
const SEL = new THREE.Color(PAL.accent);
/** Re-read the accent / signal colours after a theme change (the materials below keep their objects). */
function themeColors() {
  PIN_IN.set(PAL.accent);
  // outputs a shade further from the board than inputs: deeper on paper, brighter at night
  if (themeName() === "dark") PIN_OUT.set(PAL.accent).lerp(WHITE, 0.25);
  else PIN_OUT.set(PAL.accent).multiplyScalar(0.7);
  OK.set(PAL.high);
  BAD.set(PAL.err);
  SEL.set(PAL.accent);
}
const WHITE = new THREE.Color(1, 1, 1);
export type WireTone = "neutral" | "ready" | "replace" | "invalid";

export const PREVIEW_CABLE_HEIGHT = CABLE_Y;
const PREVIEW_CABLE_WIDTH = 0.28;
export interface BeltPreviewOptions {
  /** A production centerline already includes its rounded bends and real bridge/roof heights. */
  rounded?: boolean;
}

/** The same corner radius as a committed cable; explicit rising vertices retain their clearance. */
export function previewCableTrack(points: readonly TrackPoint[], options: BeltPreviewOptions = {}): Track {
  const normalized: TrackPoint[] = [];
  for (const point of points) {
    const previous = normalized.at(-1), h = point.h ?? PREVIEW_CABLE_HEIGHT / S;
    if (previous && Math.hypot(point.x - previous.x, point.y - previous.y, h - previous.h!) < 1e-8) continue;
    normalized.push({ x: point.x, y: point.y, h });
  }
  if (options.rounded || normalized.length < 3) return makeTrack(normalized, -1, 1);
  const rounded: TrackPoint[] = [normalized[0]!];
  for (let i = 1; i < normalized.length - 1; i++) {
    const a = normalized[i - 1]!, corner = normalized[i]!, b = normalized[i + 1]!;
    if (Math.abs(a.h! - corner.h!) > 1e-8 || Math.abs(corner.h! - b.h!) > 1e-8) {
      rounded.push(corner);
      continue;
    }
    const bend = roundPolyline([a, corner, b], 0.6);
    for (const point of bend.slice(1, -1)) rounded.push({ ...point, h: corner.h });
  }
  rounded.push(normalized.at(-1)!);
  return makeTrack(rounded, -1, 1);
}

/** A rounded outline with a soft inner glow; tinted per use. */
let frameTex: THREE.CanvasTexture | null = null;
function frameTexture() {
  if (frameTex) return frameTex;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d")!;
  x.shadowColor = "#fff";
  x.shadowBlur = 10;
  x.strokeStyle = "#fff";
  x.lineWidth = 5;
  x.beginPath();
  x.roundRect(12, 12, 104, 104, 16);
  x.stroke();
  x.shadowBlur = 0;
  x.fillStyle = "rgba(255,255,255,0.10)";
  x.fill();
  frameTex = new THREE.CanvasTexture(c);
  frameTex.colorSpace = THREE.SRGBColorSpace;
  return frameTex;
}

let softTex: THREE.CanvasTexture | null = null;
/** White radial falloff (dust puffs, glow halos). */
export function softTexture() {
  if (softTex) return softTex;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,0.45)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  softTex = new THREE.CanvasTexture(c);
  return softTex;
}

/** Nine-slice-free trick: a frame plane stretched per instance still reads fine at these sizes. */
const flat = (g: THREE.BufferGeometry) => g.rotateX(-Math.PI / 2);

export interface GhostSpec {
  kind: string;
  family: string;
  w: number;
  h: number;
  rot: Rot;
  pins: PinSpec[];
}

/** Local transform of a part body for a rotation (matches the real parts and the 2D editor). */
export function bodyOffset(rot: Rot, W: number, H: number, o: THREE.Object3D) {
  o.position.set(0, 0, 0);
  o.rotation.set(0, 0, 0);
  if (rot === 1) {
    o.position.set(H, 0, 0);
    o.rotation.y = -Math.PI / 2;
  } else if (rot === 2) {
    o.position.set(W, 0, H);
    o.rotation.y = -Math.PI;
  } else if (rot === 3) {
    o.position.set(0, 0, W);
    o.rotation.y = (-3 * Math.PI) / 2;
  }
}

export class BuildFx {
  group = new THREE.Group();

  /* placement hologram */
  private ghost = new THREE.Group();
  private ghostBody = new THREE.Group();
  private ghostMat = new THREE.MeshStandardMaterial({ color: PAL.accent, emissive: PAL.accent, emissiveIntensity: 0.12, transparent: true, opacity: 0.3, depthWrite: false, roughness: 0.5, metalness: 0 });
  private ghostEdge = new THREE.LineBasicMaterial({ color: PAL.accent, transparent: true, opacity: 0.9 });
  private ghostFoot: THREE.Mesh;
  private ghostKey = "";
  private ghostAt = new THREE.Vector3();
  private ghostTo = new THREE.Vector3();
  private ghostShown = false;
  private ghostHue = new THREE.Color();
  ghostValid = true;

  /* pin rings */
  private rings: THREE.InstancedMesh;
  private ringData: { x: number; y: number; c: THREE.Color; strong: boolean }[] = [];

  /* belt preview */
  private belt: THREE.InstancedMesh;
  private beltJoints: THREE.InstancedMesh;
  private beltDots: THREE.InstancedMesh;
  private beltTrack: Track | null = null;
  private beltColor = new THREE.Color();

  /* selection frames */
  private frames: THREE.InstancedMesh;

  /* box select */
  private box = new THREE.Group();

  /* landing dust */
  private dustRing: THREE.InstancedMesh;
  private dustPuff: THREE.InstancedMesh;
  private dust: { x: number; z: number; r: number; t0: number }[] = [];

  private dummy = new THREE.Object3D();
  private cableMaterial: THREE.MeshStandardMaterial;
  /** Materials drawn in the accent (selection, ghost, box select). */
  private selMaterials: (THREE.MeshBasicMaterial | THREE.MeshStandardMaterial | THREE.LineBasicMaterial)[] = [];

  /** The theme changed: recolour the accent pieces in place. */
  retheme() {
    themeColors();
    for (const m of this.selMaterials) {
      m.color.copy(SEL);
      if (m instanceof THREE.MeshStandardMaterial) m.emissive.copy(SEL);
    }
    this.cableMaterial.color.copy(SEL);
    this.cableMaterial.emissive.copy(SEL);
    this.ghostHue.copy(SEL);
  }
  private tmp = new THREE.Color();

  constructor(private lite: boolean) {
    this.group.add(this.ghost);
    this.ghost.add(this.ghostBody);
    this.ghost.visible = false;
    this.ghostFoot = new THREE.Mesh(flat(new THREE.PlaneGeometry(1, 1)), new THREE.MeshBasicMaterial({ map: frameTexture(), transparent: true, depthWrite: false, opacity: 0.6, color: PAL.accent }));
    this.ghostFoot.renderOrder = 2;
    this.ghost.add(this.ghostFoot);

    const ringGeo = flat(new THREE.RingGeometry(0.035, 0.039, 4, 1, Math.PI / 4));
    this.rings = new THREE.InstancedMesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }), 4096);
    this.rings.count = 0;
    this.rings.frustumCulled = false;
    this.rings.renderOrder = 8;
    this.rings.setColorAt(0, new THREE.Color());

    const cableMaterial = this.cableMaterial = new THREE.MeshStandardMaterial({ color: SEL, emissive: SEL, emissiveIntensity: 0.15, roughness: 0.55, metalness: 0 });
    this.belt = new THREE.InstancedMesh(conductorSegmentGeometry(), cableMaterial, 64);
    this.belt.name = "wire-preview-conductor";
    this.belt.count = 0;
    this.belt.frustumCulled = false;
    this.beltJoints = new THREE.InstancedMesh(conductorJointGeometry(), cableMaterial, 64);
    this.beltJoints.name = "wire-preview-joints";
    this.beltJoints.count = 0;
    this.beltJoints.frustumCulled = false;
    this.beltDots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 10, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), 48);
    this.beltDots.name = "wire-preview-markers";
    this.beltDots.count = 0;
    this.beltDots.frustumCulled = false;

    // selection = four focus corners in the accent colour (the 2D canvas's .sel-corners), 8 bars per part
    this.frames = new THREE.InstancedMesh(flat(new THREE.PlaneGeometry(1, 1)), new THREE.MeshBasicMaterial({ color: PAL.accent, transparent: true, depthWrite: false, toneMapped: false }), 8 * 1024);
    this.frames.count = 0;
    this.frames.frustumCulled = false;
    this.frames.renderOrder = 9;

    this.selMaterials.push(this.ghostMat, this.ghostEdge, this.ghostFoot.material as THREE.MeshBasicMaterial, this.frames.material as THREE.MeshBasicMaterial);
    const boxFill = new THREE.Mesh(flat(new THREE.PlaneGeometry(1, 1)), new THREE.MeshBasicMaterial({ color: SEL, transparent: true, opacity: 0.08, depthWrite: false, depthTest: false }));
    const boxEdge = new THREE.LineSegments(new THREE.EdgesGeometry(flat(new THREE.PlaneGeometry(1, 1))), new THREE.LineBasicMaterial({ color: SEL, transparent: true, opacity: 0.95, depthTest: false }));
    boxFill.renderOrder = boxEdge.renderOrder = 9;
    this.selMaterials.push(boxFill.material, boxEdge.material);
    this.box.add(boxFill, boxEdge);
    this.box.visible = false;

    this.dustRing = new THREE.InstancedMesh(flat(new THREE.RingGeometry(0.94, 1, 56)), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 24);
    this.dustPuff = new THREE.InstancedMesh(flat(new THREE.PlaneGeometry(1, 1)), new THREE.MeshBasicMaterial({ map: softTexture(), color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 24 * 10);
    for (const m of [this.dustRing, this.dustPuff]) {
      m.count = 0;
      m.frustumCulled = false;
      m.setColorAt(0, new THREE.Color());
    }
    this.group.add(this.rings, this.belt, this.beltJoints, this.beltDots, this.frames, this.box, this.dustRing, this.dustPuff);
  }

  /* ---------- Ghost ---------- */

  /** Show the hologram of a part about to be placed (or hide with null). */
  setGhost(spec: GhostSpec | null) {
    if (!spec) {
      this.ghost.visible = false;
      this.ghostShown = false;
      this.ghostHidden = false;
      this.ghostKey = "";
      return;
    }
    const key = `${spec.kind}:${spec.w}:${spec.h}:${spec.rot}:${spec.pins.length}`;
    if (key !== this.ghostKey) {
      this.ghostKey = key;
      for (const c of [...this.ghostBody.children]) {
        this.ghostBody.remove(c);
        (c as THREE.Mesh).geometry?.dispose();
      }
      const W = spec.w * S;
      const H = spec.h * S;
      const geo = GATES.has(spec.kind) ? extrude(gateShape(spec.kind, W, H), 0.12, 0.014) : extrude(roundedRectShape(W, H, 0.035), 0.1, 0.012);
      this.ghostBody.add(new THREE.Mesh(geo, this.ghostMat));
      this.ghostBody.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), this.ghostEdge));
      // pins: inputs blue, outputs amber
      const pinGeo = new THREE.SphereGeometry(0.018, 12, 8);
      for (const p of spec.pins) {
        const m = new THREE.Mesh(pinGeo, new THREE.MeshBasicMaterial({ color: p.dir === "in" ? PIN_IN : PIN_OUT }));
        m.position.set(p.side === "l" ? 0 : p.side === "r" ? W : p.at * S, 0.03, p.side === "t" ? 0 : p.side === "b" ? H : p.at * S);
        this.ghostBody.add(m);
      }
      bodyOffset(spec.rot, W, H, this.ghostBody);
      const fw = (spec.rot % 2 ? spec.h : spec.w) * S;
      const fd = (spec.rot % 2 ? spec.w : spec.h) * S;
      this.ghostFoot.scale.set(fw + 0.08, 1, fd + 0.08);
      this.ghostFoot.position.set(fw / 2, 0.006, fd / 2);
      // One action colour for every family; red only when the spot is taken.
      this.ghostHue.copy(SEL);
    }
    if (!this.ghost.visible) this.ghostShown = false;
    this.ghost.visible = !this.ghostHidden;
  }

  /** Move the hologram to a grid cell (top-left, grid units); it glides there. */
  moveGhost(x: number, y: number, valid: boolean) {
    this.ghostTo.set(x * S, 0, y * S);
    if (!this.ghostShown) {
      this.ghostAt.copy(this.ghostTo);
      this.ghostShown = true;
    }
    this.ghostValid = valid;
  }

  get ghostVisible() {
    return this.ghost.visible || this.ghostHidden;
  }

  private ghostHidden = false;
  /** Hide the hologram for a moment (right after a stamp, so the drop is visible). */
  hideGhost(hidden: boolean) {
    if (hidden === this.ghostHidden) return;
    this.ghostHidden = hidden;
    if (hidden) this.ghost.visible = false;
    else if (this.ghostKey) {
      this.ghost.visible = true;
      this.ghostShown = false;
    }
  }

  /* ---------- Pins ---------- */

  /** Rings on pins (wire targets, hovered pins). `strong` ones pulse bigger. */
  setRings(list: { x: number; y: number; dir: "in" | "out"; strong?: boolean; ok?: boolean; tone?: WireTone }[]) {
    this.ringData = list.slice(0, 4096).map((r) => ({ x: r.x, y: r.y, c: r.tone === "invalid" ? BAD : r.tone === "replace" ? PIN_OUT : r.ok || r.tone === "ready" ? OK : r.dir === "in" ? PIN_IN : PIN_OUT, strong: !!r.strong }));
  }

  /* ---------- Belt preview ---------- */

  setBelt(pts: readonly TrackPoint[] | null, ok: boolean | WireTone = false, options: BeltPreviewOptions = {}) {
    const track = pts ? previewCableTrack(pts, options) : null;
    this.beltTrack = track && track.len > 0 ? track : null;
    this.beltColor.copy(ok === "invalid" ? BAD : ok === "replace" ? PIN_OUT : ok === true || ok === "ready" ? OK : SEL);
    const points = this.beltTrack?.pts ?? [];
    this.belt = this.beltCapacity(this.belt, Math.max(0, points.length - 1));
    this.beltJoints = this.beltCapacity(this.beltJoints, points.length);
    const material = this.belt.material as THREE.MeshStandardMaterial;
    material.color.copy(this.beltColor);
    material.emissive.copy(this.beltColor);
    for (let i = 0; i < points.length; i++) {
      const point = points[i]!;
      this.beltJoints.setMatrixAt(i, conductorJointFrame(point, point.h! * S, PREVIEW_CABLE_WIDTH, S));
      if (!i) continue;
      const a = points[i - 1]!;
      this.belt.setMatrixAt(i - 1, conductorSegmentFrame(a, point, a.h! * S, PREVIEW_CABLE_WIDTH, S, point.h! * S));
    }
    this.belt.count = Math.max(0, points.length - 1);
    this.beltJoints.count = points.length;
    this.belt.instanceMatrix.needsUpdate = true;
    this.beltJoints.instanceMatrix.needsUpdate = true;
    this.beltDots.count = 0;
  }

  /** Long previews keep their endpoint instead of silently truncating at the original 64 runs. */
  private beltCapacity(mesh: THREE.InstancedMesh, required: number) {
    if (mesh.instanceMatrix.count >= required) return mesh;
    const grown = new THREE.InstancedMesh(mesh.geometry, mesh.material, Math.max(required, mesh.instanceMatrix.count * 2));
    grown.name = mesh.name;
    grown.frustumCulled = false;
    this.group.remove(mesh);
    this.group.add(grown);
    mesh.dispose();
    return grown;
  }

  /* ---------- Selection ---------- */

  /** Focus corners around each selected footprint (grid units), like SelectionCorners in the 2D canvas. */
  setFrames(rects: { x0: number; y0: number; x1: number; y1: number; top: number; base?: number }[]) {
    const d = this.dummy;
    const px = S / 10; // world units per 2D px
    const n = Math.min(rects.length, 1024);
    let k = 0;
    for (let i = 0; i < n; i++) {
      const r = rects[i]!;
      const w = (r.x1 - r.x0) * 10;
      const h = (r.y1 - r.y0) * 10;
      const len = Math.min(5, Math.max(3, Math.min(w, h) * 0.2));
      const t = .65;
      const x0 = r.x0 * 10 - 3;
      const y0 = r.y0 * 10 - 3;
      const x1 = r.x1 * 10 + 3;
      const y1 = r.y1 * 10 + 3;
      const y = (r.base ?? 0) + 0.004;
      const bar = (cx: number, cz: number, sx: number, sz: number) => {
        d.position.set(cx * px, y, cz * px);
        d.rotation.set(0, 0, 0);
        d.scale.set(sx * px, 1, sz * px);
        d.updateMatrix();
        this.frames.setMatrixAt(k++, d.matrix);
      };
      for (const [cx, cy, sx, sy] of [
        [x0, y0, 1, 1],
        [x1, y0, -1, 1],
        [x1, y1, -1, -1],
        [x0, y1, 1, -1],
      ] as const) {
        bar(cx + (sx * len) / 2 - (sx * t) / 2 + (sx * t) / 2, cy, len, t);
        bar(cx, cy + (sy * len) / 2, t, len);
      }
    }
    this.frames.count = k;
    this.frames.instanceMatrix.needsUpdate = true;
  }

  /** Box-select rectangle in grid units (null hides it). */
  setBox(r: { x0: number; y0: number; x1: number; y1: number } | null) {
    this.box.visible = !!r;
    if (!r) return;
    const x0 = Math.min(r.x0, r.x1);
    const x1 = Math.max(r.x0, r.x1);
    const y0 = Math.min(r.y0, r.y1);
    const y1 = Math.max(r.y0, r.y1);
    this.box.position.set(((x0 + x1) / 2) * S, 0.03, ((y0 + y1) / 2) * S);
    this.box.scale.set(Math.max(0.01, (x1 - x0) * S), 1, Math.max(0.01, (y1 - y0) * S));
  }

  /* ---------- Dust ---------- */

  /** A ring of dust where a part lands. `r` is about half its footprint (world units). */
  puff(x: number, z: number, r: number, now: number) {
    this.dust.push({ x, z, r, t0: now });
    if (this.dust.length > 24) this.dust.shift();
  }

  /* ---------- Per frame ---------- */

  update(now: number, dt: number, reducedMotion = false) {
    const d = this.dummy;
    // ghost glides to its cell and hovers
    if (this.ghost.visible) {
      const k = reducedMotion ? 1 : 1 - Math.exp(-dt * 28);
      this.ghostAt.lerp(this.ghostTo, k);
      this.ghost.position.copy(this.ghostAt);
      this.ghost.position.y = 0.05;
      const col = this.ghostValid ? this.ghostHue : BAD;
      this.ghostMat.color.copy(col);
      this.ghostMat.emissive.copy(col);
      this.ghostMat.opacity = 0.34;
      this.ghostEdge.color.copy(col).multiplyScalar(0.7);
      (this.ghostFoot.material as THREE.MeshBasicMaterial).color.copy(col);
      this.ghostFoot.position.y = 0.006 - this.ghost.position.y;
    }
    // A restrained focus rim; ordinary sockets stay still.
    const pulse = 1;
    const n = this.ringData.length;
    for (let i = 0; i < n; i++) {
      const r = this.ringData[i]!;
      d.position.set(r.x * S, 0.04, r.y * S);
      d.rotation.set(0, 0, 0);
      d.scale.setScalar(r.strong ? 1.2 * pulse : 1);
      d.updateMatrix();
      this.rings.setMatrixAt(i, d.matrix);
      this.rings.setColorAt(i, this.tmp.copy(r.c).lerp(WHITE, r.strong ? 0 : 0.35));
    }
    this.rings.count = n;
    if (n) {
      this.rings.instanceMatrix.needsUpdate = true;
      this.rings.instanceColor!.needsUpdate = true;
    }
    // A preview is one colour along its whole length: no travelling markers (a wire has no delay).
    this.beltDots.count = 0;
    // selection frames breathe
    (this.frames.material as THREE.MeshBasicMaterial).opacity = 0.95;
    // dust
    this.dust = reducedMotion ? [] : this.dust.filter((p) => now - p.t0 < 650);
    let nr = 0;
    let np = 0;
    for (const p of this.dust) {
      const k = (now - p.t0) / 650;
      const e = 1 - Math.pow(1 - k, 3);
      d.position.set(p.x, 0.01, p.z);
      d.rotation.set(0, 0, 0);
      d.scale.setScalar(p.r * (0.85 + e * 0.9));
      d.updateMatrix();
      this.dustRing.setMatrixAt(nr, d.matrix);
      this.dustRing.setColorAt(nr++, this.tmp.setRGB(0.5, 0.56, 0.75).multiplyScalar((1 - k) * (1 - k) * 0.3));
      const puffs = this.lite ? 5 : 10;
      for (let i = 0; i < puffs; i++) {
        const a = (i / puffs) * Math.PI * 2 + p.t0;
        const rr = p.r * (0.6 + e * 0.7);
        d.position.set(p.x + Math.cos(a) * rr, 0.015 + e * 0.04, p.z + Math.sin(a) * rr);
        d.scale.setScalar(0.05 + e * 0.08);
        d.updateMatrix();
        this.dustPuff.setMatrixAt(np, d.matrix);
        this.dustPuff.setColorAt(np++, this.tmp.setRGB(0.5, 0.52, 0.6).multiplyScalar((1 - k) * 0.4));
      }
    }
    this.dustRing.count = nr;
    this.dustPuff.count = np;
    for (const m of [this.dustRing, this.dustPuff]) {
      if (!m.count) continue;
      m.instanceMatrix.needsUpdate = true;
      m.instanceColor!.needsUpdate = true;
    }
  }

  dispose() {
    this.group.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m instanceof THREE.InstancedMesh) m.dispose();
      m.geometry?.dispose();
      const mat = m.material as THREE.Material | undefined;
      mat?.dispose();
    });
    this.group.parent?.remove(this.group);
  }
}
