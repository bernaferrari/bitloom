import * as THREE from "three";
import { timingColor } from "../canvas/partDelay";
import type { CircuitTiming } from "../sim/timing";

export interface TimingRect {
  id: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  top: number;
}

const WAIT = new THREE.Color("#f59e0b");
/** The slowest part's tower, in world units: about one part-width, so the board stays readable. */
const MAX_TOWER = 0.75;

/**
 * Time made visible in 3D, without anything moving along wires:
 * - hovering a part lights the paper under the chain it waits for, warmer towards the part itself;
 * - the Timing view raises a skyline: a column over each part as tall as the moment it is ready,
 *   so the slowest path is the tallest street in the city.
 */
export class TimingOverlay3D {
  readonly group = new THREE.Group();
  private readonly chain = new THREE.Group();
  private readonly skyline = new THREE.Group();
  private readonly plate = new THREE.PlaneGeometry(1, 1);
  private readonly box = new THREE.BoxGeometry(1, 1, 1);

  constructor(private readonly scale: number) {
    this.box.translate(0, 0.5, 0);
    this.group.add(this.chain, this.skyline);
    this.group.renderOrder = 2;
  }

  /** Light the parts a hovered part waits for. `ids` runs from the first cause to the hovered part. */
  showChain(rects: readonly TimingRect[], ids: readonly string[]) {
    this.clear(this.chain);
    const byId = new Map(rects.map((r) => [r.id, r]));
    ids.forEach((id, i) => {
      const r = byId.get(id);
      if (!r) return;
      const last = i === ids.length - 1;
      const material = new THREE.MeshBasicMaterial({
        color: WAIT,
        transparent: true,
        opacity: last ? 0.34 : 0.12 + (0.16 * (i + 1)) / ids.length,
        depthWrite: false,
        toneMapped: false,
      });
      const mesh = new THREE.Mesh(this.plate, material);
      mesh.rotation.x = -Math.PI / 2;
      const pad = 0.2;
      mesh.scale.set((r.x1 - r.x0) * this.scale + pad, (r.y1 - r.y0) * this.scale + pad, 1);
      mesh.position.set(((r.x0 + r.x1) / 2) * this.scale, 0.016, ((r.y0 + r.y1) / 2) * this.scale);
      this.chain.add(mesh);
    });
  }

  /** The Timing view skyline; `timing` null hides it. */
  showSkyline(rects: readonly TimingRect[], timing: CircuitTiming | null) {
    this.clear(this.skyline);
    if (!timing || timing.slowestPs <= 0) return;
    const onPath = new Set(timing.path);
    for (const r of rects) {
      const t = timing.parts.get(r.id);
      // Only parts that do work stand up; inputs, outputs and wiring would just repeat their neighbour.
      if (!t || t.readyPs <= 0 || t.role === "free") continue;
      const k = t.readyPs / timing.slowestPs;
      const material = new THREE.MeshBasicMaterial({
        color: new THREE.Color(timingColor(k)),
        transparent: true,
        opacity: onPath.has(r.id) ? 0.62 : 0.4,
        depthWrite: false,
        toneMapped: false,
      });
      const mesh = new THREE.Mesh(this.box, material);
      const w = Math.max(0.12, Math.min(r.x1 - r.x0, r.y1 - r.y0) * this.scale * 0.42);
      mesh.scale.set(w, Math.max(0.04, k * MAX_TOWER), w);
      mesh.position.set(((r.x0 + r.x1) / 2) * this.scale, r.top + 0.02, ((r.y0 + r.y1) / 2) * this.scale);
      this.skyline.add(mesh);
    }
  }

  dispose() {
    this.clear(this.chain);
    this.clear(this.skyline);
    this.plate.dispose();
    this.box.dispose();
  }

  private clear(group: THREE.Group) {
    for (const child of [...group.children]) {
      group.remove(child);
      ((child as THREE.Mesh).material as THREE.Material).dispose();
    }
  }
}
