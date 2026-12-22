import * as THREE from "three";
// One clock-ring rule for 2D and 3D lives in sim/physics.ts.
import { pulseShape, type PinSpot } from "../sim/physics";
import { PAL } from "./tokens3d";
import { STAGE } from "./theme3d";

export interface PhysicsRect {
  id: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

const HEAT = new THREE.Color(PAL.heat);
/** The clock ring is the accent (one shared edge); the loose plug is "unknown" amber. Both follow the theme. */
const PULSE = new THREE.Color(PAL.accent);
const PLUG = new THREE.Color(PAL.x);

let softTexture: THREE.DataTexture | null = null;
/** A soft round blob, built from data so it also exists in tests. */
function soft() {
  if (softTexture) return softTexture;
  const n = 64;
  const data = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const d = Math.hypot(x + 0.5 - n / 2, y + 0.5 - n / 2) / (n / 2);
    const i = (y * n + x) * 4;
    data[i] = data[i + 1] = data[i + 2] = 255;
    data[i + 3] = Math.round(255 * (d >= 1 ? 0 : (1 - d) ** 1.5));
  }
  softTexture = new THREE.DataTexture(data, n, n, THREE.RGBAFormat);
  softTexture.magFilter = THREE.LinearFilter;
  softTexture.needsUpdate = true;
  return softTexture;
}

let starTexture: THREE.DataTexture | null = null;
/** A six-ray starburst for sparks; readable on light paper without additive glow. */
function star() {
  if (starTexture) return starTexture;
  const n = 64;
  const data = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const dx = x + 0.5 - n / 2, dy = y + 0.5 - n / 2;
    const d = Math.hypot(dx, dy) / (n / 2);
    const rays = Math.abs(Math.cos(3 * Math.atan2(dy, dx))) ** 8;
    const core = d < 0.22 ? 1 : 0;
    const a = d >= 1 ? 0 : Math.max(core, rays * (1 - d));
    const i = (y * n + x) * 4;
    data[i] = 255;
    data[i + 1] = Math.round(110 + 70 * (1 - d));
    data[i + 2] = Math.round(40 * (1 - d));
    data[i + 3] = Math.round(255 * Math.min(1, a * 1.4));
  }
  starTexture = new THREE.DataTexture(data, n, n, THREE.RGBAFormat);
  starTexture.magFilter = THREE.LinearFilter;
  starTexture.needsUpdate = true;
  return starTexture;
}

/**
 * Circuit physics in 3D, the same laws as the 2D board: busy parts warm the paper under them, every
 * clocked part rings on the same clock edge, fighting drivers spark, and unconnected inputs have an
 * unplugged cable lying next to them. Everything sits on the board; nothing travels along wires.
 */
export class PhysicsOverlay3D {
  readonly group = new THREE.Group();
  private readonly heatGroup = new THREE.Group();
  private readonly pulseGroup = new THREE.Group();
  private readonly sparkGroup = new THREE.Group();
  private readonly plugGroup = new THREE.Group();
  private readonly plane = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  private readonly ring = new THREE.RingGeometry(0.47, 0.5, 48).rotateX(-Math.PI / 2);
  private readonly stub = new THREE.BoxGeometry(1, 1, 1);
  private readonly plugMaterial = new THREE.MeshStandardMaterial({ color: PLUG, roughness: 0.5 });
  private readonly stubMaterial = new THREE.MeshStandardMaterial({ color: PAL.low, roughness: 0.6 });
  private heatMeshes = new Map<string, THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>>();
  private pulses: { mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>; t0: number; size: number; life: number; peak: number }[] = [];
  private lastEdge = -Infinity;

  constructor(private readonly scale: number, private readonly floorY: () => number) {
    this.group.add(this.heatGroup, this.pulseGroup, this.sparkGroup, this.plugGroup);
    this.group.renderOrder = 2;
  }

  /** Pick up the current theme's colours (call after readTheme3D changed them). */
  retheme() {
    HEAT.set(PAL.heat);
    PULSE.set(PAL.accent);
    PLUG.set(PAL.x);
    this.plugMaterial.color.set(PLUG);
    this.stubMaterial.color.set(PAL.low);
    // On the night bench heat is light on a dark board, so it adds instead of painting over.
    const blending = STAGE.name === "dark" ? THREE.AdditiveBlending : THREE.NormalBlending;
    for (const mesh of this.heatMeshes.values()) {
      mesh.material.blending = blending;
      mesh.material.color.copy(HEAT);
      mesh.material.needsUpdate = true;
    }
  }

  /** Warm glow under each busy part; heat is 0…1. */
  setHeat(rects: readonly PhysicsRect[], heat: ReadonlyMap<string, number>) {
    const byId = new Map(rects.map((r) => [r.id, r]));
    for (const [id, mesh] of this.heatMeshes) if (!heat.has(id) || !byId.has(id)) {
      this.heatGroup.remove(mesh);
      mesh.material.dispose();
      this.heatMeshes.delete(id);
    }
    for (const [id, h] of heat) {
      const r = byId.get(id);
      if (!r) continue;
      let mesh = this.heatMeshes.get(id);
      if (!mesh) {
        mesh = new THREE.Mesh(this.plane, new THREE.MeshBasicMaterial({
          map: soft(), color: HEAT, transparent: true, depthWrite: false, toneMapped: false,
          blending: STAGE.name === "dark" ? THREE.AdditiveBlending : THREE.NormalBlending,
        }));
        mesh.userData.noShadow = true;
        this.heatGroup.add(mesh);
        this.heatMeshes.set(id, mesh);
      }
      const w = (r.x1 - r.x0) * this.scale, d = (r.y1 - r.y0) * this.scale;
      mesh.scale.set(w * 1.8, 1, d * 1.8);
      mesh.position.set(((r.x0 + r.x1) / 2) * this.scale, this.floorY() + 0.004, ((r.y0 + r.y1) / 2) * this.scale);
      // Additive on the night bench, so it needs less to read as the same warmth.
      mesh.material.opacity = Math.min(0.7, h * 0.8) * (STAGE.name === "dark" ? 0.6 : 1);
    }
  }

  /**
   * One clock edge: a ring grows from under every clocked part at the same instant. A fast clock
   * rings just as often, but each ring is shorter and fainter, so rings never pile up into a thick
   * band (32 Hz used to stack about fifteen 480 ms rings on top of each other).
   */
  pulse(rects: readonly PhysicsRect[], ids: ReadonlySet<string>, now: number) {
    const { life, peak } = pulseShape(now - this.lastEdge);
    this.lastEdge = now;
    for (const r of rects) {
      if (!ids.has(r.id)) continue;
      const mesh = new THREE.Mesh(this.ring, new THREE.MeshBasicMaterial({ color: PULSE, transparent: true, depthWrite: false, toneMapped: false }));
      mesh.userData.noShadow = true;
      const size = Math.max(r.x1 - r.x0, r.y1 - r.y0) * this.scale * 1.15;
      mesh.position.set(((r.x0 + r.x1) / 2) * this.scale, this.floorY() + 0.006, ((r.y0 + r.y1) / 2) * this.scale);
      this.pulseGroup.add(mesh);
      this.pulses.push({ mesh, t0: now, size, life, peak });
    }
  }

  /** Where two drivers disagree right now. */
  setSparks(spots: readonly PinSpot[]) {
    for (const child of [...this.sparkGroup.children]) {
      this.sparkGroup.remove(child);
      ((child as THREE.Sprite).material as THREE.Material).dispose();
    }
    for (const spot of spots) {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: star(), transparent: true, depthWrite: false, depthTest: false, toneMapped: false }));
      sprite.raycast = () => {};
      // Above the part bodies, so the crackle is seen from any angle.
      sprite.position.set(spot.pos.x * this.scale, this.floorY() + 0.17, spot.pos.y * this.scale);
      sprite.scale.set(0.26, 0.26, 1);
      this.sparkGroup.add(sprite);
    }
  }

  /** Unconnected inputs: a short cable lying on the board, ending in an unplugged plug. */
  setPlugs(spots: readonly PinSpot[]) {
    for (const child of [...this.plugGroup.children]) this.plugGroup.remove(child);
    for (const spot of spots) {
      const angle = Math.atan2(-spot.dir.y, spot.dir.x);
      const holder = new THREE.Group();
      holder.position.set(spot.pos.x * this.scale, this.floorY(), spot.pos.y * this.scale);
      holder.rotation.y = angle;
      const cable = new THREE.Mesh(this.stub, this.stubMaterial);
      cable.scale.set(0.07, 0.008, 0.012);
      cable.position.set(0.035, 0.006, 0);
      const plug = new THREE.Mesh(this.stub, this.plugMaterial);
      plug.scale.set(0.03, 0.018, 0.024);
      plug.position.set(0.084, 0.009, 0.006);
      plug.rotation.y = 0.35;
      plug.castShadow = true;
      holder.add(cable, plug);
      this.plugGroup.add(holder);
    }
  }

  clearPulses() {
    this.pulseGroup.clear();
    for (const pulse of this.pulses) pulse.mesh.material.dispose();
    this.pulses = [];
    this.lastEdge = -Infinity;
  }

  /** Advance pulses and sparks; returns true while something is still moving. */
  frame(now: number, reduced: boolean): boolean {
    for (let i = this.pulses.length - 1; i >= 0; i--) {
      const p = this.pulses[i]!;
      const k = (now - p.t0) / p.life;
      if (k >= 1 || reduced) {
        this.pulseGroup.remove(p.mesh);
        p.mesh.material.dispose();
        this.pulses.splice(i, 1);
        continue;
      }
      const s = p.size * (1 + 0.25 * (1 - (1 - k) ** 3));
      p.mesh.scale.set(s, 1, s);
      p.mesh.material.opacity = p.peak * (1 - k);
    }
    if (!reduced) {
      const flicker = 0.55 + 0.45 * Math.abs(Math.sin(now / 37));
      for (const child of this.sparkGroup.children) {
        const sprite = child as THREE.Sprite;
        (sprite.material as THREE.SpriteMaterial).opacity = flicker;
        (sprite.material as THREE.SpriteMaterial).rotation = Math.floor(now / 70) * 0.7;
      }
    }
    return this.pulses.length > 0 || (!reduced && this.sparkGroup.children.length > 0);
  }

  dispose() {
    this.setSparks([]);
    this.setPlugs([]);
    this.setHeat([], new Map());
    this.clearPulses();
    this.plane.dispose();
    this.ring.dispose();
    this.stub.dispose();
    this.plugMaterial.dispose();
    this.stubMaterial.dispose();
  }
}
