import * as THREE from "three";
import { batchProjectedPixels, type OverviewGeometry } from "./geometryDetail3d";

/** World units per grid unit. */
export const S = 0.1;

/* ---------- Text ---------- */

const texCache = new Map<string, THREE.CanvasTexture>();
export function labelTexture(text: string, opts: { color?: string; bg?: string; font?: string; w?: number; h?: number } = {}) {
  const key = JSON.stringify([text, opts]);
  const hit = texCache.get(key);
  if (hit) return hit;
  const w = opts.w ?? 256;
  const h = opts.h ?? 128;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  if (opts.bg) {
    ctx.fillStyle = opts.bg;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.fillStyle = opts.color ?? "#e8ebf3";
  ctx.font = opts.font ?? "700 64px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  let size = parseInt((opts.font ?? "64px").match(/(\d+)px/)?.[1] ?? "64", 10);
  while (ctx.measureText(text).width > w * 0.9 && size > 10) {
    size -= 4;
    ctx.font = (opts.font ?? "700 64px Inter, sans-serif").replace(/\d+px/, `${size}px`);
  }
  ctx.fillText(text, w / 2, h / 2 + 2);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (texCache.size > 400) texCache.clear();
  texCache.set(key, t);
  return t;
}

/** A pill-shaped name tag for billboards (always readable against the dark floor). */
export function tagTexture(text: string, accent = "#7c8cff") {
  const key = JSON.stringify(["tag", text, accent]);
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d")!;
  const font = "600 40px Inter, sans-serif";
  ctx.font = font;
  const tw = Math.min(460, Math.ceil(ctx.measureText(text).width));
  c.width = tw + 56;
  c.height = 64;
  ctx.font = font;
  ctx.fillStyle = "rgba(10,13,20,0.86)";
  ctx.beginPath();
  ctx.roundRect(2, 2, c.width - 4, 60, 30);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#eef1f8";
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.fillText(text, c.width / 2, 34, tw);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (texCache.size > 400) texCache.clear();
  texCache.set(key, t);
  return t;
}

/* ---------- Shapes ---------- */

/** Gate outlines in local schematic units (y down), converted to a shape with y negated. */
export function gateShape(kind: string, W: number, H: number) {
  const s = new THREE.Shape();
  const bubble = kind === "nand" || kind === "nor" || kind === "xnor" || kind === "not";
  // The shell overlaps its inversion cap; there is no floating puck or air gap at the outlet.
  const bw = bubble ? W - 0.055 : W;
  if (kind === "and" || kind === "nand") {
    const corner = 0.038;
    const mid = H / 2;
    const nose = Math.min(mid, bw * 0.52);
    s.moveTo(corner, 0);
    s.lineTo(bw - nose, 0);
    s.absellipse(bw - nose, -mid, nose, mid, Math.PI / 2, -Math.PI / 2, true, 0);
    s.lineTo(corner, -H);
    s.quadraticCurveTo(0, -H, 0, -H + corner);
    s.lineTo(0, -corner);
    s.quadraticCurveTo(0, 0, corner, 0);
  } else if (kind === "or" || kind === "nor" || kind === "xor" || kind === "xnor") {
    const inset = kind === "xor" || kind === "xnor" ? 0.054 : 0;
    const mid = -H / 2;
    // Round all three tips before bevelling. A pointed cap develops a spike at the socket.
    s.moveTo(inset + 0.035, 0);
    s.bezierCurveTo(bw * 0.53, 0, bw * 0.8, -H * 0.14, bw - 0.01, mid + 0.024);
    s.quadraticCurveTo(bw + 0.007, mid, bw - 0.01, mid - 0.024);
    s.bezierCurveTo(bw * 0.8, -H * 0.86, bw * 0.53, -H, inset + 0.035, -H);
    s.quadraticCurveTo(inset, -H, inset + 0.013, -H + 0.035);
    s.quadraticCurveTo(inset + 0.21 * bw, mid, inset + 0.013, -0.035);
    s.quadraticCurveTo(inset, 0, inset + 0.035, 0);
  } else {
    const a = Math.min(H / 2, 0.09), mid = -H / 2;
    s.moveTo(0.02, mid + a - 0.023);
    s.quadraticCurveTo(0.02, mid + a, 0.046, mid + a - 0.005);
    s.lineTo(bw - 0.019, mid + 0.015);
    s.quadraticCurveTo(bw + 0.02, mid, bw - 0.019, mid - 0.015);
    s.lineTo(0.046, mid - a + 0.005);
    s.quadraticCurveTo(0.02, mid - a, 0.02, mid - a + 0.023);
    s.closePath();
  }
  return s;
}


export function roundedRectShape(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  r = Math.min(r, w / 2, h / 2);
  s.moveTo(r, 0);
  s.lineTo(w - r, 0);
  s.quadraticCurveTo(w, 0, w, -r);
  s.lineTo(w, -h + r);
  s.quadraticCurveTo(w, -h, w - r, -h);
  s.lineTo(r, -h);
  s.quadraticCurveTo(0, -h, 0, -h + r);
  s.lineTo(0, -r);
  s.quadraticCurveTo(0, 0, r, 0);
  return s;
}

export function extrude(shape: THREE.Shape, depth: number, bevel = 0.012) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 24 });
  g.rotateX(-Math.PI / 2);
  return g;
}

/** Soft radial blob used as a cheap contact shadow ("ambient occlusion" under every part). */
let blobTex: THREE.CanvasTexture | null = null;
export function blobTexture() {
  if (blobTex) return blobTex;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(32, 32, 4, 32, 32, 32);
  g.addColorStop(0, "rgba(0,0,0,0.75)");
  g.addColorStop(0.55, "rgba(0,0,0,0.42)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  blobTex = new THREE.CanvasTexture(c);
  return blobTex;
}

/** Repeating floor tile: fine grid every cell, brighter every 4 cells (Shapez-ish factory floor). */
let floorTex: THREE.CanvasTexture | null = null;
export function floorTexture() {
  if (floorTex) return floorTex;
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const x = c.getContext("2d")!;
  x.fillStyle = "#0e121b";
  x.fillRect(0, 0, 256, 256);
  // subtle tile shading
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      x.fillStyle = (i + j) % 2 ? "rgba(255,255,255,0.012)" : "rgba(0,0,0,0.05)";
      x.fillRect(i * 64, j * 64, 64, 64);
    }
  x.strokeStyle = "rgba(120,140,190,0.07)";
  x.lineWidth = 1;
  for (let i = 0; i <= 256; i += 16) {
    x.beginPath();
    x.moveTo(i + 0.5, 0);
    x.lineTo(i + 0.5, 256);
    x.moveTo(0, i + 0.5);
    x.lineTo(256, i + 0.5);
    x.stroke();
  }
  x.strokeStyle = "rgba(130,150,210,0.16)";
  x.lineWidth = 2;
  x.strokeRect(1, 1, 254, 254);
  floorTex = new THREE.CanvasTexture(c);
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.colorSpace = THREE.SRGBColorSpace;
  floorTex.anisotropy = 8;
  return floorTex;
}

/* ---------- Instancing with per-instance glow ---------- */

/**
 * MeshStandardMaterial whose instances carry their own colour (instanceColor) and their own
 * emissive colour (`aEmit` attribute), so thousands of gates can each glow independently in
 * one draw call.
 */
export function emitMaterial(params: THREE.MeshStandardMaterialParameters = {}) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0.3, ...params });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec3 aEmit;\nvarying vec3 vEmit;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvEmit = aEmit;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vEmit;")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += vEmit;");
  };
  m.customProgramCacheKey = () => "forge-emit";
  return m;
}

interface Item {
  pre: THREE.Matrix4;
  post: THREE.Matrix4;
  delay: number;
  partId?: string;
  /** Freed slot (its part was removed); drawn with a zero matrix until reused. */
  dead?: boolean;
  /** Kept but not drawn (e.g. the "lit" variant of a gate's top while its output is 0). */
  hidden?: boolean;
}

export class Batch {
  items: Item[] = [];
  colors: number[] = [];
  emits: number[] = [];
  /** Slots freed by removed parts, reused by the next live add. */
  free: number[] = [];
  capacity = 0;
  order = 0;
  mesh: THREE.InstancedMesh | null = null;
  emitAttr: THREE.InstancedBufferAttribute | null = null;
  overviewActive = false;
  constructor(
    public geo: THREE.BufferGeometry,
    public mat: THREE.Material | THREE.Material[],
    public rise: boolean,
    public shadows: { cast: boolean; receive: boolean },
    public overview?: OverviewGeometry,
  ) {}
}

const tmpM = new THREE.Matrix4();
const tmpS = new THREE.Matrix4();
const tmpC = new THREE.Color();
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);

/**
 * Groups identical meshes into InstancedMeshes. Each item is `pre × riseScale × post`, so parts can
 * still "rise out of the floor" after a rebuild while being drawn in one call per shape.
 *
 * After `finalize`, the batches stay live: `add` writes straight into the instanced buffers (growing
 * them when full) and `removePart` frees a part's slots, so editing one part never rebuilds the rest.
 */
export class Batches {
  map = new Map<string, Batch>();
  /** partId → [batch, index] so a hovered or lit part can be recoloured. */
  byPart = new Map<string, [Batch, number][]>();
  private maxDelay = 0;
  private settled = false;
  private parent: THREE.Object3D | null = null;
  private dirty = new Set<Batch>();

  /** Bounds follow actual GPU transforms; Three recomputes them lazily before culling. */
  private writeMatrix(b: Batch, i: number, matrix: THREE.Matrix4) {
    const mesh = b.mesh;
    if (!mesh) return;
    const current = mesh.instanceMatrix.array;
    const offset = i * 16;
    // Compare at GPU precision so an unchanged animation/reset does not dirty the whole batch.
    let changed = false;
    for (let index = 0; index < 16; index++) {
      if (current[offset + index] !== Math.fround(matrix.elements[index]!)) { changed = true; break; }
    }
    if (!changed) return;
    mesh.setMatrixAt(i, matrix);
    mesh.instanceMatrix.needsUpdate = true;
    mesh.boundingSphere = null;
    mesh.boundingBox = null;
  }

  add(key: string, make: () => { geo: THREE.BufferGeometry; mat: THREE.Material | THREE.Material[]; rise?: boolean; cast?: boolean; receive?: boolean; order?: number; overview?: OverviewGeometry }, pre: THREE.Matrix4, post: THREE.Matrix4, color: THREE.ColorRepresentation, emit: THREE.ColorRepresentation = 0, delay = 0, partId?: string): [Batch, number] {
    let b = this.map.get(key);
    if (!b) {
      const m = make();
      b = new Batch(m.geo, m.mat, m.rise ?? true, { cast: m.cast ?? true, receive: m.receive ?? true }, m.overview);
      b.order = m.order ?? 0;
      this.map.set(key, b);
    }
    let i: number;
    const item: Item = { pre, post, delay, partId };
    if (this.parent) {
      // live: write into the GPU buffers directly
      i = b.free.pop() ?? b.items.length;
      b.items[i] = item;
      if (!b.mesh) this.alloc(b, 16);
      else if (i >= b.capacity) this.alloc(b, b.capacity * 2);
      const mesh = b.mesh!;
      this.writeMatrix(b, i, tmpM.multiplyMatrices(pre, post));
      mesh.setColorAt(i, tmpC.set(color));
      tmpC.set(emit);
      b.emitAttr!.setXYZ(i, tmpC.r, tmpC.g, tmpC.b);
      mesh.count = Math.max(mesh.count, i + 1);
      // A reused identity transform may be unchanged while the instance count expands.
      mesh.boundingSphere = null;
      mesh.boundingBox = null;
      mesh.instanceColor!.needsUpdate = true;
      b.emitAttr!.needsUpdate = true;
      this.dirty.add(b);
    } else {
      i = b.items.length;
      b.items.push(item);
      tmpC.set(color);
      b.colors.push(tmpC.r, tmpC.g, tmpC.b);
      tmpC.set(emit);
      b.emits.push(tmpC.r, tmpC.g, tmpC.b);
      if (b.rise) this.maxDelay = Math.max(this.maxDelay, delay);
    }
    const ref: [Batch, number] = [b, i];
    if (partId) {
      const l = this.byPart.get(partId);
      if (l) l.push(ref);
      else this.byPart.set(partId, [ref]);
    }
    return ref;
  }

  /** (Re)allocate a batch's InstancedMesh with room for `cap` instances, keeping what it held. */
  private alloc(b: Batch, cap: number) {
    const old = b.mesh;
    const mesh = new THREE.InstancedMesh(b.overviewActive && b.overview ? b.overview.geo : b.geo, b.mat, cap);
    mesh.castShadow = b.shadows.cast;
    mesh.receiveShadow = b.shadows.receive;
    mesh.renderOrder = b.order;
    const colors = new Float32Array(cap * 3);
    const emits = new Float32Array(cap * 3);
    if (old) {
      (mesh.instanceMatrix.array as Float32Array).set(old.instanceMatrix.array as Float32Array);
      colors.set(old.instanceColor!.array as Float32Array);
      emits.set(b.emitAttr!.array as Float32Array);
      mesh.count = old.count;
    } else mesh.count = 0;
    mesh.instanceColor = new THREE.InstancedBufferAttribute(colors, 3);
    mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    b.emitAttr = new THREE.InstancedBufferAttribute(emits, 3);
    b.emitAttr.setUsage(THREE.DynamicDrawUsage);
    b.geo.setAttribute("aEmit", b.emitAttr);
    b.overview?.geo.setAttribute("aEmit", b.emitAttr);
    b.capacity = cap;
    b.mesh = mesh;
    if (old) {
      old.parent?.remove(old);
      old.dispose();
    }
    this.parent?.add(mesh);
  }

  /** Create the InstancedMeshes and add them to a parent. */
  finalize(parent: THREE.Object3D) {
    this.parent = parent;
    for (const b of this.map.values()) {
      const n = b.items.length;
      const cap = Math.max(16, Math.ceil(n * 1.25));
      this.alloc(b, cap);
      const mesh = b.mesh!;
      (mesh.instanceColor!.array as Float32Array).set(b.colors);
      (b.emitAttr!.array as Float32Array).set(b.emits);
      b.colors = [];
      b.emits = [];
      for (let i = 0; i < n; i++) mesh.setMatrixAt(i, b.items[i]!.hidden ? ZERO : tmpM.multiplyMatrices(b.items[i]!.pre, b.items[i]!.post));
      mesh.count = n;
      mesh.computeBoundingSphere();
    }
  }

  /** Free every instance of a part (live). */
  removePart(partId: string) {
    const refs = this.byPart.get(partId);
    if (!refs) return;
    this.byPart.delete(partId);
    for (const [b, i] of refs) {
      const it = b.items[i];
      if (!it || it.dead) continue;
      it.dead = true;
      b.free.push(i);
      this.writeMatrix(b, i, ZERO);
      this.dirty.add(b);
    }
  }

  /** Draw a part as `pre × local × post` (drop / lift animations). Pass null to reset. */
  setPartLocal(partId: string, local: THREE.Matrix4 | null) {
    const refs = this.byPart.get(partId);
    if (!refs) return;
    for (const [b, i] of refs) {
      const it = b.items[i];
      if (!it || it.dead || it.hidden || !b.mesh) continue;
      if (local) tmpM.multiplyMatrices(it.pre, local).multiply(it.post);
      else tmpM.multiplyMatrices(it.pre, it.post);
      this.writeMatrix(b, i, tmpM);
    }
  }

  /** Show or hide one instance (keeps its slot and transform). */
  setShown(b: Batch, i: number, shown: boolean) {
    const it = b.items[i];
    if (!it || it.dead || !it.hidden === shown) return;
    it.hidden = !shown;
    if (!b.mesh) return;
    this.writeMatrix(b, i, shown ? tmpM.multiplyMatrices(it.pre, it.post) : ZERO);
  }

  /** Replace one instance's local transform (e.g. a wire getting thicker when it carries a 1). */
  setPost(b: Batch, i: number, post: THREE.Matrix4) {
    const it = b.items[i];
    if (!it || it.dead) return;
    it.post = post;
    if (!b.mesh || it.hidden) return;
    this.writeMatrix(b, i, tmpM.multiplyMatrices(it.pre, post));
  }

  /** Refresh culling bounds after live edits. */
  flush() {
    for (const b of this.dirty) b.mesh?.computeBoundingSphere();
    this.dirty.clear();
  }

  /** Change only shared geometry at overview scale, preserving instance identity and all live buffers. */
  updateDetail(camera: THREE.Camera, viewportHeight: number) {
    camera.updateMatrixWorld();
    let changed = false;
    for (const b of this.map.values()) {
      if (!b.overview || !b.mesh) continue;
      b.mesh.updateWorldMatrix(true, false);
      const threshold = (b.overview.minPixels ?? 36) * (b.overviewActive ? 1.25 : .8);
      const pixels = batchProjectedPixels(b.mesh, b.overview.worldSize, camera, viewportHeight,
        i => !!b.items[i] && !b.items[i]!.dead && !b.items[i]!.hidden, b.overview.scaleAxis, threshold);
      // Hysteresis prevents camera animation or numerical noise from swapping on adjacent frames.
      const overview = pixels < threshold;
      if (overview === b.overviewActive) continue;
      b.overviewActive = overview;
      b.mesh.geometry = overview ? b.overview.geo : b.geo;
      b.mesh.boundingSphere = null;
      b.mesh.boundingBox = null;
      changed = true;
    }
    return changed;
  }

  /** Animate the rise-from-the-floor (ms since build). Returns false once everything has landed. */
  rise(since: number, curve: (t: number) => number): boolean {
    if (this.settled) return false;
    const done = since > this.maxDelay + 450;
    for (const b of this.map.values()) {
      if (!b.rise || !b.mesh) continue;
      for (let i = 0; i < b.items.length; i++) {
        const it = b.items[i]!;
        if (it.dead || it.hidden) continue;
        const t = Math.min(1, Math.max(0, (since - it.delay) / 420));
        const k = done ? 1 : Math.max(0.001, curve(t));
        tmpS.makeScale(1, k, 1);
        tmpM.multiplyMatrices(it.pre, tmpS).multiply(it.post);
        this.writeMatrix(b, i, tmpM);
      }
    }
    if (done) this.settled = true;
    return !done;
  }

  /** Skip the rise animation (edits after the first build land instantly). */
  settle() {
    this.settled = true;
  }

  get isSettled() {
    return this.settled;
  }

  setColor(b: Batch, i: number, c: THREE.Color) {
    const a = b.mesh?.instanceColor;
    if (!a) return;
    const arr = a.array as Float32Array;
    if (arr[i * 3] === c.r && arr[i * 3 + 1] === c.g && arr[i * 3 + 2] === c.b) return;
    arr[i * 3] = c.r;
    arr[i * 3 + 1] = c.g;
    arr[i * 3 + 2] = c.b;
    a.needsUpdate = true;
  }

  setEmit(b: Batch, i: number, c: THREE.Color) {
    const a = b.emitAttr;
    if (!a) return;
    const arr = a.array as Float32Array;
    if (arr[i * 3] === c.r && arr[i * 3 + 1] === c.g && arr[i * 3 + 2] === c.b) return;
    arr[i * 3] = c.r;
    arr[i * 3 + 1] = c.g;
    arr[i * 3 + 2] = c.b;
    a.needsUpdate = true;
  }

  dispose() {
    for (const b of this.map.values()) {
      b.geo.dispose();
      if (b.overview && b.overview.geo !== b.geo) b.overview.geo.dispose();
      for (const m of Array.isArray(b.mat) ? b.mat : [b.mat]) if (!m.userData.shared) m.dispose();
      b.mesh?.parent?.remove(b.mesh);
      b.mesh?.dispose();
    }
    this.map.clear();
    this.byPart.clear();
    this.dirty.clear();
  }
}
