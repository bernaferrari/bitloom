import * as THREE from "three";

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
}

export class Batch {
  items: Item[] = [];
  colors: number[] = [];
  emits: number[] = [];
  mesh: THREE.InstancedMesh | null = null;
  emitAttr: THREE.InstancedBufferAttribute | null = null;
  constructor(
    public geo: THREE.BufferGeometry,
    public mat: THREE.Material,
    public rise: boolean,
    public shadows: { cast: boolean; receive: boolean },
  ) {}
}

const tmpM = new THREE.Matrix4();
const tmpS = new THREE.Matrix4();
const tmpC = new THREE.Color();

/**
 * Groups identical meshes into InstancedMeshes. Each item is `pre × riseScale × post`, so parts can
 * still "rise out of the floor" after a rebuild while being drawn in one call per shape.
 */
export class Batches {
  map = new Map<string, Batch>();
  /** partId → [batch, index] so a hovered or lit part can be recoloured. */
  byPart = new Map<string, [Batch, number][]>();
  private maxDelay = 0;
  private settled = false;

  add(key: string, make: () => { geo: THREE.BufferGeometry; mat: THREE.Material; rise?: boolean; cast?: boolean; receive?: boolean }, pre: THREE.Matrix4, post: THREE.Matrix4, color: THREE.ColorRepresentation, emit: THREE.ColorRepresentation = 0, delay = 0, partId?: string): [Batch, number] {
    let b = this.map.get(key);
    if (!b) {
      const m = make();
      b = new Batch(m.geo, m.mat, m.rise ?? true, { cast: m.cast ?? true, receive: m.receive ?? true });
      this.map.set(key, b);
    }
    const i = b.items.length;
    b.items.push({ pre, post, delay, partId });
    tmpC.set(color);
    b.colors.push(tmpC.r, tmpC.g, tmpC.b);
    tmpC.set(emit);
    b.emits.push(tmpC.r, tmpC.g, tmpC.b);
    if (b.rise) this.maxDelay = Math.max(this.maxDelay, delay);
    const ref: [Batch, number] = [b, i];
    if (partId) {
      const l = this.byPart.get(partId);
      if (l) l.push(ref);
      else this.byPart.set(partId, [ref]);
    }
    return ref;
  }

  /** Create the InstancedMeshes and add them to a parent. */
  finalize(parent: THREE.Object3D) {
    for (const b of this.map.values()) {
      const n = b.items.length;
      const mesh = new THREE.InstancedMesh(b.geo, b.mat, n);
      mesh.castShadow = b.shadows.cast;
      mesh.receiveShadow = b.shadows.receive;
      mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(b.colors), 3);
      b.emitAttr = new THREE.InstancedBufferAttribute(new Float32Array(b.emits), 3);
      b.emitAttr.setUsage(THREE.DynamicDrawUsage);
      mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
      b.geo.setAttribute("aEmit", b.emitAttr);
      b.mesh = mesh;
      for (let i = 0; i < n; i++) mesh.setMatrixAt(i, tmpM.multiplyMatrices(b.items[i]!.pre, b.items[i]!.post));
      mesh.computeBoundingSphere();
      parent.add(mesh);
    }
  }

  /** Animate the rise-from-the-floor (ms since build). Returns false once everything has landed. */
  rise(since: number, curve: (t: number) => number): boolean {
    if (this.settled) return false;
    const done = since > this.maxDelay + 450;
    for (const b of this.map.values()) {
      if (!b.rise || !b.mesh) continue;
      for (let i = 0; i < b.items.length; i++) {
        const it = b.items[i]!;
        const t = Math.min(1, Math.max(0, (since - it.delay) / 420));
        const k = done ? 1 : Math.max(0.001, curve(t));
        tmpS.makeScale(1, k, 1);
        tmpM.multiplyMatrices(it.pre, tmpS).multiply(it.post);
        b.mesh.setMatrixAt(i, tmpM);
      }
      b.mesh.instanceMatrix.needsUpdate = true;
    }
    if (done) this.settled = true;
    return !done;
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
      b.mat.dispose();
      b.mesh?.dispose();
    }
    this.map.clear();
    this.byPart.clear();
  }
}
