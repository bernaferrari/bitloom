import * as THREE from "three";
import type { Circuit, Part, Project, Wire } from "../model/types";
import { partBounds, placedPins, routeWire } from "../model/geometry";
import { LIBRARY } from "../model/library";
import { type Building, type HubLayout, type Rect, type TerminalBox } from "./workshopLayout";
import { S, extrude, labelTexture, roundedRectShape } from "./three-util";

/**
 * The workshop's hub, rendered as Shapez-style buildings: a supply hall on the left that "emits"
 * items into its terminals, a delivery hall on the right with a glowing order beacon, floor lanes
 * between them, die plates (space platforms) and the blueprint ghost as a hologram.
 */

const SUPPLY = "#38bdf8";
const DELIVERY = "#34d399";
/** Delivery slot colours per lane status (hub sim): delivering, warming up, wrong, too big. */
const LANE_TINT: Record<string, string> = { ok: "#34f5a0", warm: "#fbbf24", bad: "#ff5a6a", big: "#c084fc", idle: "#3b6b5c" };
const LANE_TINTS = ["#60a5fa", "#a78bfa", "#34d399", "#fbbf24", "#f472b6", "#2dd4bf", "#fb923c", "#94a3b8"];
const HALL_H = 0.38;

export interface OrderSign {
  symbol: string;
  title: string;
  delivered: number;
  amount: number;
}

export interface Hub3D {
  group: THREE.Group;
  /** A delivery just landed: pulse the delivery hall (and the lane's port). */
  pulse(lane: number | null): void;
  /** A new item left the supply hall on this lane. */
  emit(lane: number | null): void;
  setOrder(o: OrderSign | null): void;
  /** Tint each delivery slot by how its lane is doing (ok / warm / bad / big / idle). */
  setLaneStatus(status: string[]): void;
  update(now: number, dt: number): void;
  /** World positions of each building (for the camera / effects). */
  deliveryCenter: THREE.Vector3 | null;
  dispose(): void;
}

const R = (r: Rect) => ({ x: r.x * S, z: r.y * S, w: r.w * S, d: r.h * S });

export function buildHub3D(layout: HubLayout, terms: TerminalBox[], lite: boolean): Hub3D {
  const group = new THREE.Group();
  const owned: { dispose(): void }[] = [];
  const own = <T extends { dispose(): void }>(x: T) => (owned.push(x), x);
  const steel = own(new THREE.MeshStandardMaterial({ color: 0x1e2536, roughness: 0.55, metalness: 0.45 }));
  const roof = own(new THREE.MeshStandardMaterial({ color: 0x2a3348, roughness: 0.4, metalness: 0.35 }));
  const dockMat = own(new THREE.MeshStandardMaterial({ color: 0x161c29, roughness: 0.7, metalness: 0.3 }));
  const dark = own(new THREE.MeshStandardMaterial({ color: 0x0a0d14, roughness: 0.6, metalness: 0.4 }));
  const fans: THREE.Object3D[] = [];
  const pulses = { supply: 0, delivery: 0 };
  let supplyBand: THREE.MeshStandardMaterial | null = null;
  let deliveryBand: THREE.MeshStandardMaterial | null = null;
  const ports = new Map<string, THREE.MeshStandardMaterial>(); // `${side}${lane}` → material
  const portPulse = new Map<string, number>();

  const building = (b: Building, side: "supply" | "delivery") => {
    const accent = side === "supply" ? SUPPLY : DELIVERY;
    const hall = R(b.hall);
    const dock = R(b.dock);
    // loading dock under the terminals
    const dockMesh = new THREE.Mesh(own(extrude(roundedRectShape(dock.w, dock.d, 0.08), 0.018, 0.006)), dockMat);
    dockMesh.position.set(dock.x, -0.004, dock.z);
    dockMesh.receiveShadow = true;
    group.add(dockMesh);
    // hazard-free accent lip on the dock's factory-facing edge
    const lipMat = own(new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.35, roughness: 0.4 }));
    const lip = new THREE.Mesh(own(new THREE.BoxGeometry(0.018, 0.012, dock.d - 0.06)), lipMat);
    lip.position.set(side === "supply" ? dock.x + dock.w - 0.012 : dock.x + 0.012, 0.012, dock.z + dock.d / 2);
    group.add(lip);
    // the hall
    const body = new THREE.Mesh(own(extrude(roundedRectShape(hall.w, hall.d, 0.07), HALL_H, 0.02)), steel);
    body.position.set(hall.x, 0, hall.z);
    body.castShadow = body.receiveShadow = true;
    group.add(body);
    const cap = new THREE.Mesh(own(extrude(roundedRectShape(hall.w - 0.12, hall.d - 0.12, 0.05), 0.02, 0.008)), roof);
    cap.position.set(hall.x + 0.06, HALL_H + 0.01, hall.z + 0.06);
    cap.castShadow = cap.receiveShadow = true;
    group.add(cap);
    const bandMat = own(new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.55, roughness: 0.35 }));
    const band = new THREE.Mesh(own(new THREE.BoxGeometry(hall.w + 0.05, 0.026, hall.d + 0.05)), bandMat);
    band.position.set(hall.x + hall.w / 2, HALL_H - 0.08, hall.z + hall.d / 2);
    group.add(band);
    if (side === "supply") supplyBand = bandMat;
    else deliveryBand = bandMat;
    // roof sign
    const signW = Math.min(hall.d * 0.8, 1.6);
    const sign = new THREE.Mesh(
      own(new THREE.PlaneGeometry(signW, Math.min(hall.w * 0.45, signW / 4))),
      own(new THREE.MeshBasicMaterial({ map: labelTexture(side === "supply" ? "SUPPLY" : "DELIVERY", { color: accent, font: "800 70px Inter, sans-serif", w: 512, h: 128 }), transparent: true, depthWrite: false })),
    );
    sign.rotation.set(-Math.PI / 2, 0, side === "supply" ? Math.PI / 2 : -Math.PI / 2);
    sign.position.set(hall.x + hall.w * (side === "supply" ? 0.3 : 0.7), HALL_H + 0.045, hall.z + hall.d / 2);
    group.add(sign);
    // roof fans: the building is alive
    const nFans = Math.max(1, Math.min(4, Math.floor(hall.d / 1.1)));
    const housingGeo = own(new THREE.CylinderGeometry(0.11, 0.12, 0.05, 24));
    const bladeGeo = own(new THREE.BoxGeometry(0.19, 0.008, 0.035));
    for (let i = 0; i < nFans; i++) {
      const z = hall.z + (hall.d / (nFans + 1)) * (i + 1);
      const x = hall.x + hall.w * (side === "supply" ? 0.72 : 0.28);
      const housing = new THREE.Mesh(housingGeo, dark);
      housing.position.set(x, HALL_H + 0.045, z);
      housing.castShadow = true;
      group.add(housing);
      const fan = new THREE.Group();
      fan.position.set(x, HALL_H + 0.074, z);
      for (let k = 0; k < 3; k++) {
        const blade = new THREE.Mesh(bladeGeo, roof);
        blade.rotation.y = (k * Math.PI) / 3;
        fan.add(blade);
      }
      fan.userData.speed = 1.2 + i * 0.37;
      fans.push(fan);
      group.add(fan);
    }
    // ports: one lit slot in the hall wall per terminal
    const faceX = side === "supply" ? hall.x + hall.w : hall.x;
    const slotGeo = own(new THREE.BoxGeometry(0.03, 0.09, 0.13));
    const doorGeo = own(new THREE.BoxGeometry(0.02, 0.12, 0.17));
    for (const t of terms) {
      if (!b.terminals.includes(t.id)) continue;
      const lane = /^hub_[io](\d+)_/.exec(t.id)?.[1] ?? "c";
      const key = `${side}${lane}`;
      let mat = ports.get(key);
      if (!mat) {
        mat = own(new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.5 }));
        ports.set(key, mat);
      }
      const z = (t.y + t.h / 2) * S;
      const door = new THREE.Mesh(doorGeo, dark);
      door.position.set(faceX + (side === "supply" ? 0.006 : -0.006), 0.06, z);
      const slot = new THREE.Mesh(slotGeo, mat);
      slot.position.set(faceX + (side === "supply" ? 0.012 : -0.012), 0.055, z);
      group.add(door, slot);
    }
  };

  if (layout.supply) building(layout.supply, "supply");
  if (layout.delivery) building(layout.delivery, "delivery");

  // floor lanes between the docks
  const laneGeo = own(new THREE.PlaneGeometry(1, 1));
  const edgeGeo = own(new THREE.BoxGeometry(1, 0.004, 0.012));
  for (const l of layout.lanes) {
    if (l.w <= 0) continue;
    const r = R(l);
    const tint = LANE_TINTS[l.lane % LANE_TINTS.length]!;
    const plate = new THREE.Mesh(laneGeo, own(new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity: l.lane % 2 ? 0.035 : 0.055, depthWrite: false })));
    plate.rotation.x = -Math.PI / 2;
    plate.scale.set(r.w, r.d, 1);
    plate.position.set(r.x + r.w / 2, 0.0008, r.z + r.d / 2);
    plate.renderOrder = -1;
    group.add(plate);
    const em = own(new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity: 0.22 }));
    for (const z of [r.z + 0.01, r.z + r.d - 0.01]) {
      const e = new THREE.Mesh(edgeGeo, em);
      e.scale.x = r.w;
      e.position.set(r.x + r.w / 2, 0.0015, z);
      group.add(e);
    }
    const num = new THREE.Mesh(
      own(new THREE.PlaneGeometry(0.5, 0.25)),
      own(new THREE.MeshBasicMaterial({ map: labelTexture(`LANE ${l.lane + 1}`, { color: tint, font: "800 60px Inter, sans-serif" }), transparent: true, opacity: 0.55, depthWrite: false })),
    );
    num.rotation.x = -Math.PI / 2;
    num.position.set(r.x + 0.4, 0.003, r.z + Math.min(0.2, r.d / 2));
    group.add(num);
  }

  // order beacon on the delivery hall
  let beaconTex: THREE.CanvasTexture | null = null;
  let beaconSprite: THREE.Sprite | null = null;
  let beam: THREE.Mesh | null = null;
  let halo: THREE.Mesh | null = null;
  let haloMat: THREE.MeshStandardMaterial | null = null;
  let beamMat: THREE.MeshBasicMaterial | null = null;
  let deliveryCenter: THREE.Vector3 | null = null;
  if (layout.beacon && layout.delivery) {
    const bx = layout.beacon.x * S;
    const bz = layout.beacon.y * S;
    deliveryCenter = new THREE.Vector3(bx, HALL_H, bz);
    const pillar = new THREE.Mesh(own(new THREE.CylinderGeometry(0.03, 0.045, 0.7, 16)), steel);
    pillar.position.set(bx, HALL_H + 0.35, bz);
    pillar.castShadow = true;
    group.add(pillar);
    haloMat = own(new THREE.MeshStandardMaterial({ color: DELIVERY, emissive: DELIVERY, emissiveIntensity: 1.2 }));
    halo = new THREE.Mesh(own(new THREE.TorusGeometry(0.16, 0.014, 10, 48)), haloMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.set(bx, HALL_H + 0.06, bz);
    group.add(halo);
    beamMat = own(new THREE.MeshBasicMaterial({ color: DELIVERY, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false }));
    beam = new THREE.Mesh(own(new THREE.CylinderGeometry(0.05, 0.12, 3, 24, 1, true)), beamMat);
    beam.position.set(bx, HALL_H + 1.5, bz);
    if (!lite) group.add(beam);
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 288;
    beaconTex = own(new THREE.CanvasTexture(c));
    beaconTex.colorSpace = THREE.SRGBColorSpace;
    beaconSprite = new THREE.Sprite(own(new THREE.SpriteMaterial({ map: beaconTex, transparent: true, depthWrite: false })));
    beaconSprite.scale.set(1.25, 0.7, 1);
    beaconSprite.position.set(bx, HALL_H + 1.05, bz);
    beaconSprite.renderOrder = 10;
    group.add(beaconSprite);
  }

  let lastSign = "";
  const setOrder = (o: OrderSign | null) => {
    if (!beaconTex || !beaconSprite) return;
    const key = JSON.stringify(o);
    if (key === lastSign) return;
    lastSign = key;
    const c = beaconTex.image as HTMLCanvasElement;
    const x = c.getContext("2d")!;
    x.clearRect(0, 0, c.width, c.height);
    x.fillStyle = "rgba(8,12,18,0.9)";
    x.strokeStyle = DELIVERY;
    x.lineWidth = 5;
    x.beginPath();
    x.roundRect(6, 6, c.width - 12, c.height - 12, 28);
    x.fill();
    x.stroke();
    x.textAlign = "center";
    x.textBaseline = "middle";
    if (!o) {
      x.fillStyle = "#a3abbe";
      x.font = "700 54px Inter, sans-serif";
      x.fillText("HUB", c.width / 2, c.height / 2);
    } else {
      x.fillStyle = "#e8fff4";
      x.font = "800 92px Inter, sans-serif";
      x.fillText(o.symbol, c.width / 2, 104, c.width - 60);
      x.fillStyle = "#86efac";
      x.font = "600 34px Inter, sans-serif";
      x.fillText(o.title, c.width / 2, 172, c.width - 60);
      const pct = Math.max(0, Math.min(1, o.delivered / Math.max(1, o.amount)));
      x.fillStyle = "rgba(255,255,255,0.1)";
      x.beginPath();
      x.roundRect(40, 212, c.width - 80, 22, 11);
      x.fill();
      x.fillStyle = DELIVERY;
      x.beginPath();
      x.roundRect(40, 212, Math.max(22, (c.width - 80) * pct), 22, 11);
      x.fill();
      x.fillStyle = "#cbd5e1";
      x.font = "600 26px Inter, sans-serif";
      x.fillText(`${o.delivered} / ${o.amount}`, c.width / 2, 256);
    }
    beaconTex.needsUpdate = true;
  };
  setOrder(null);

  let t = 0;
  const update = (_now: number, dt: number) => {
    t += dt;
    for (const f of fans) f.rotation.y += dt * (f.userData.speed as number) * (4 + pulses.supply * 6);
    pulses.supply *= Math.exp(-dt * 3);
    pulses.delivery *= Math.exp(-dt * 2.6);
    if (supplyBand) supplyBand.emissiveIntensity = 0.55 + pulses.supply * 1.2;
    if (deliveryBand) deliveryBand.emissiveIntensity = 0.55 + pulses.delivery * 2.4;
    if (haloMat && halo) {
      haloMat.emissiveIntensity = 1.2 + pulses.delivery * 3;
      const s = 1 + pulses.delivery * 0.5 + Math.sin(t * 2) * 0.04;
      halo.scale.set(s, s, s);
    }
    if (beamMat) beamMat.opacity = 0.06 + 0.02 * Math.sin(t * 1.7) + pulses.delivery * 0.16;
    if (beaconSprite) beaconSprite.position.y = HALL_H + 1.05 + Math.sin(t * 1.3) * 0.025;
    for (const [key, mat] of ports) {
      const p = (portPulse.get(key) ?? 0) * Math.exp(-dt * 4);
      portPulse.set(key, p);
      mat.emissiveIntensity = 0.5 + p * 3;
    }
  };

  return {
    group,
    deliveryCenter,
    pulse(lane) {
      pulses.delivery = Math.min(1.5, pulses.delivery + 0.7);
      if (lane !== null) portPulse.set(`delivery${lane}`, 1);
    },
    emit(lane) {
      pulses.supply = Math.min(1, pulses.supply + 0.15);
      if (lane !== null) portPulse.set(`supply${lane}`, Math.min(1, (portPulse.get(`supply${lane}`) ?? 0) + 0.6));
    },
    setOrder,
    setLaneStatus(status) {
      status.forEach((st, lane) => {
        const mat = ports.get(`delivery${lane}`);
        if (!mat) return;
        const c = LANE_TINT[st] ?? DELIVERY;
        mat.color.set(c);
        mat.emissive.set(c);
      });
    },
    update,
    dispose() {
      for (const o of owned) o.dispose();
    },
  };
}

/* ---------- Dies (space platforms) ---------- */

export interface DieRect {
  x: number;
  y: number;
  w: number;
  h: number;
  lane: number;
  fits: boolean;
}

export function buildDies3D(rects: DieRect[]) {
  const group = new THREE.Group();
  const owned: { dispose(): void }[] = [];
  const own = <T extends { dispose(): void }>(x: T) => (owned.push(x), x);
  const plateOk = own(new THREE.MeshStandardMaterial({ color: 0x1a1810, roughness: 0.55, metalness: 0.5 }));
  const plateBad = own(new THREE.MeshStandardMaterial({ color: 0x241012, roughness: 0.55, metalness: 0.4 }));
  const gold = own(new THREE.MeshStandardMaterial({ color: 0xe7c066, emissive: 0xb8860b, emissiveIntensity: 0.45, roughness: 0.25, metalness: 1 }));
  const red = own(new THREE.MeshStandardMaterial({ color: 0xff5a5f, emissive: 0xff3b3f, emissiveIntensity: 0.9, roughness: 0.35, metalness: 0.3 }));
  const unit = own(new THREE.BoxGeometry(1, 1, 1));
  const bolt = own(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 16));
  for (const r of rects) {
    const x = r.x * S;
    const z = r.y * S;
    const w = r.w * S;
    const d = r.h * S;
    const plate = new THREE.Mesh(unit, r.fits ? plateOk : plateBad);
    plate.scale.set(w, 0.006, d);
    plate.position.set(x + w / 2, -0.001, z + d / 2);
    plate.receiveShadow = true;
    group.add(plate);
    const rail = r.fits ? gold : red;
    const t = 0.022;
    const h = 0.028;
    for (const [px, pz, sx, sz] of [
      [x + w / 2, z, w + t, t],
      [x + w / 2, z + d, w + t, t],
      [x, z + d / 2, t, d],
      [x + w, z + d / 2, t, d],
    ] as const) {
      const e = new THREE.Mesh(unit, rail);
      e.scale.set(sx, h, sz);
      e.position.set(px, h / 2, pz);
      e.castShadow = true;
      group.add(e);
    }
    for (const [px, pz] of [
      [x, z],
      [x + w, z],
      [x, z + d],
      [x + w, z + d],
    ] as const) {
      const b = new THREE.Mesh(bolt, rail);
      b.position.set(px, 0.03, pz);
      group.add(b);
    }
    const label = new THREE.Mesh(
      own(new THREE.PlaneGeometry(0.9, 0.18)),
      own(
        new THREE.MeshBasicMaterial({
          map: labelTexture(`DIE ${r.lane + 1} · ${r.w}×${r.h}${r.fits ? "" : " · TOO BIG"}`, { color: r.fits ? "#e7c066" : "#ff7a7d", font: "700 44px JetBrains Mono, monospace", w: 640, h: 128 }),
          transparent: true,
          depthWrite: false,
        }),
      ),
    );
    label.rotation.x = -Math.PI / 2;
    label.position.set(x + 0.45, 0.004, z - 0.12);
    group.add(label);
  }
  let t = 0;
  return {
    group,
    update(dt: number) {
      t += dt;
      red.emissiveIntensity = 0.6 + 0.5 * (0.5 + 0.5 * Math.sin(t * 4));
    },
    dispose() {
      for (const o of owned) o.dispose();
    },
  };
}

/* ---------- Blueprint ghost (hologram) ---------- */

export function buildGhost3D(ghostParts: Part[], ghostWires: Wire[], circuit: Circuit | undefined, project: Project) {
  const group = new THREE.Group();
  const owned: { dispose(): void }[] = [];
  const own = <T extends { dispose(): void }>(x: T) => (owned.push(x), x);
  const fill = own(new THREE.MeshBasicMaterial({ color: 0x5ad1ff, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending }));
  const edge = own(new THREE.LineBasicMaterial({ color: 0x8fe3ff, transparent: true, opacity: 0.8 }));
  const wireMat = own(new THREE.LineDashedMaterial({ color: 0x5ad1ff, transparent: true, opacity: 0.75, dashSize: 0.06, gapSize: 0.04 }));
  const all = new Map<string, Part>([...(circuit?.parts ?? []), ...ghostParts].map((p) => [p.id, p]));
  const parts = ghostParts.slice(0, 600);
  for (const part of parts) {
    let b: { x: number; y: number; w: number; h: number };
    try {
      b = partBounds(part, project);
    } catch {
      continue;
    }
    const w = b.w * S;
    const d = b.h * S;
    const hgt = 0.11;
    const box = new THREE.Mesh(own(extrude(roundedRectShape(w, d, 0.03), hgt, 0)), fill);
    box.position.set(b.x * S, 0, b.y * S);
    group.add(box);
    const lines = new THREE.LineSegments(own(new THREE.EdgesGeometry(own(new THREE.BoxGeometry(w, hgt, d)))), edge);
    lines.position.set(b.x * S + w / 2, hgt / 2, b.y * S + d / 2);
    group.add(lines);
    const name = part.kind === "chip" ? project.circuits[String(part.props.circuit)]?.glyph || project.circuits[String(part.props.circuit)]?.name || "CHIP" : (LIBRARY[part.kind]?.name ?? part.kind).toUpperCase();
    const s = Math.min(w, d);
    const label = new THREE.Mesh(own(new THREE.PlaneGeometry(s * 0.9, s * 0.45)), own(new THREE.MeshBasicMaterial({ map: labelTexture(part.kind.length <= 4 ? part.kind.toUpperCase() : name, { color: "#bdf0ff" }), transparent: true, depthWrite: false })));
    label.rotation.x = -Math.PI / 2;
    label.position.set(b.x * S + w / 2, hgt + 0.004, b.y * S + d / 2);
    group.add(label);
  }
  for (const wire of ghostWires.slice(0, 1500)) {
    const pa = all.get(wire.from.part);
    const pb = all.get(wire.to.part);
    if (!pa || !pb) continue;
    let a, bb;
    try {
      a = placedPins(pa, project).find((p) => p.spec.id === wire.from.pin);
      bb = placedPins(pb, project).find((p) => p.spec.id === wire.to.pin);
    } catch {
      continue;
    }
    if (!a || !bb) continue;
    const pts = routeWire(a.pos, a.dir, bb.pos, bb.dir).map((q) => new THREE.Vector3(q.x * S, 0.035, q.y * S));
    const line = new THREE.Line(own(new THREE.BufferGeometry().setFromPoints(pts)), wireMat);
    line.computeLineDistances();
    group.add(line);
  }
  let t = 0;
  return {
    group,
    update(dt: number) {
      t += dt;
      const k = 0.5 + 0.5 * Math.sin(t * 2.4);
      fill.opacity = 0.1 + 0.1 * k;
      edge.opacity = 0.55 + 0.35 * k;
      wireMat.opacity = 0.5 + 0.35 * k;
      group.position.y = 0.012 + Math.sin(t * 1.6) * 0.008;
    },
    dispose() {
      for (const o of owned) o.dispose();
    },
  };
}
