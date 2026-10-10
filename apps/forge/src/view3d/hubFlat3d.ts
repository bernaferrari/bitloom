import * as THREE from "three";
import { G } from "../model/types";
import { S, extrude, roundedRectShape } from "./three-util";
import { isHubIn, isHubOut, type Rect, type TerminalBox } from "./workshopLayout";
import type { Hub3D, OrderSign } from "./workshop3d";
import { softTexture } from "./fx3d";

/*
 * The workshop hub exactly as the 2D canvas draws it (src/canvas/FactoryFloor.tsx): a supply building
 * around the input terminals, a delivery building around the outputs, painted lane strips between
 * them and a small ORDER sign. In 3D the buildings are blocks with the 2D roof drawn on top; their
 * terminals stand on the roof and belts drop down the front wall to the floor.
 */

/** Building height (world units). Seen from the 2D-matching top-down camera it shows a front band. */
export const ROOF_H = 0.35;
const PX = S / G;

export interface FlatSlot {
  id: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
export interface FlatBuilding {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  slots: FlatSlot[];
}
export interface FlatHubLayout {
  supply: FlatBuilding | null;
  delivery: FlatBuilding | null;
  lanes: { lane: number; y0: number; y1: number }[];
  x0: number;
  x1: number;
  bounds: Rect | null;
}

/** Same rules as FactoryFloor.hubLayout (grid units). */
export function flatHubLayout(terms: TerminalBox[]): FlatHubLayout {
  const box = (t: TerminalBox) => ({ id: t.id, x0: t.x, y0: t.y, x1: t.x + t.w, y1: t.y + t.h });
  const ins = terms.filter((t) => isHubIn(t.id)).map(box);
  const outs = terms.filter((t) => isHubOut(t.id)).map(box);
  const build = (ps: FlatSlot[], padL: number, padR: number): FlatBuilding | null => {
    if (!ps.length) return null;
    const x0 = Math.min(...ps.map((p) => p.x0));
    const x1 = Math.max(...ps.map((p) => p.x1));
    const y0 = Math.min(...ps.map((p) => p.y0));
    const y1 = Math.max(...ps.map((p) => p.y1));
    return { x0: x0 - padL, x1: x1 + padR, y0: y0 - 4.5, y1: y1 + 2, slots: ps };
  };
  const supply = build(ins, 5.5, 2.5);
  const delivery = build(outs, 2.5, 6);
  const lanes = new Map<number, { lane: number; y0: number; y1: number }>();
  for (const p of [...ins, ...outs]) {
    const m = /^hub_[io](\d+)_/.exec(p.id);
    if (!m) continue;
    const lane = Number(m[1]);
    const l = lanes.get(lane) ?? { lane, y0: Infinity, y1: -Infinity };
    l.y0 = Math.min(l.y0, p.y0 - 1);
    l.y1 = Math.max(l.y1, p.y1 + 1);
    lanes.set(lane, l);
  }
  const sorted = [...lanes.values()].sort((a, b) => a.y0 - b.y0);
  for (let i = 0; i < sorted.length - 1; i++) sorted[i]!.y1 = Math.max(sorted[i]!.y1, sorted[i + 1]!.y0 - 1);
  const x0 = supply ? supply.x1 : (delivery?.x0 ?? 0) - 40;
  const x1 = delivery ? delivery.x0 : (supply?.x1 ?? 0) + 40;
  const rs = [supply, delivery].filter((b): b is FlatBuilding => !!b);
  let bounds: Rect | null = null;
  if (rs.length || sorted.length) {
    const bx0 = Math.min(...rs.map((b) => b.x0), x0);
    const bx1 = Math.max(...rs.map((b) => b.x1), x1);
    const by0 = Math.min(...rs.map((b) => b.y0 - 3), ...sorted.map((l) => l.y0));
    const by1 = Math.max(...rs.map((b) => b.y1 + 2), ...sorted.map((l) => l.y1));
    bounds = { x: bx0, y: by0, w: bx1 - bx0, h: by1 - by0 };
  }
  return { supply, delivery, lanes: sorted, x0, x1, bounds };
}

/** Height of the ground at a grid point: building roofs are raised, everything else is floor. */
export function roofHeight(l: FlatHubLayout | null, gx: number, gy: number): number {
  if (!l) return 0;
  for (const b of [l.supply, l.delivery]) if (b && gx > b.x0 + 1e-6 && gx < b.x1 - 1e-6 && gy > b.y0 + 1e-6 && gy < b.y1 - 1e-6) return ROOF_H;
  return 0;
}

/* ---------- Drawing (2D px, same recipes as FactoryFloor) ---------- */

function canvasTex(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const k = Math.max(1, Math.min(4, 2048 / Math.max(w, h)));
  const c = document.createElement("canvas");
  c.width = Math.ceil(w * k);
  c.height = Math.ceil(h * k);
  const ctx = c.getContext("2d")!;
  ctx.scale(c.width / w, c.height / h);
  draw(ctx);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function roofTexture(b: FlatBuilding, supply: boolean) {
  const X = b.x0 * G;
  const Y = b.y0 * G;
  const W = (b.x1 - b.x0) * G;
  const H = (b.y1 - b.y0) * G;
  return canvasTex(W, H, (ctx) => {
    const path = new Path2D();
    path.roundRect(0, 0, W, H, 14);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, supply ? "#24476e" : "#1c5a47");
    g.addColorStop(1, supply ? "#152a45" : "#113529");
    ctx.fillStyle = g;
    ctx.fill(path);
    ctx.strokeStyle = "rgba(0,0,0,0.55)";
    ctx.lineWidth = 1.5;
    ctx.stroke(path);
    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    ctx.lineWidth = 1;
    const rim = new Path2D();
    rim.roundRect(1, 1, W - 2, H - 2, 13);
    ctx.stroke(rim);
    // header sign
    const sign = new Path2D();
    sign.roundRect(7, 7, W - 14, 22, 7);
    ctx.fillStyle = "rgba(4,8,14,0.55)";
    ctx.fill(sign);
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.stroke(sign);
    const ink = supply ? "#7dd3fc" : "#6ee7b7";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.5;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.stroke(new Path2D(supply ? `M18 22 v-8 l5 -3.5 l5 3.5 v8 z M23 14 v6` : `M18 14 l5 3.5 l5 -3.5 M18 14 v8 h10 v-8`));
    ctx.font = "900 10.5px Inter, sans-serif";
    (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = "1.68px";
    ctx.fillStyle = ink;
    ctx.textBaseline = "middle";
    ctx.fillText(supply ? "SUPPLY" : "DELIVERY", 34, 18.5);
    // slot wells and ports
    for (const s of b.slots) {
      const sx = s.x0 * G - 4 - X;
      const sy = s.y0 * G - 3.5 - Y;
      const sw = (s.x1 - s.x0) * G + 8;
      const sh = (s.y1 - s.y0) * G + 7;
      const px = supply ? sx + sw : sx;
      const well = new Path2D();
      well.roundRect(sx, sy, sw, sh, 7);
      ctx.fillStyle = "rgba(3,6,11,0.62)";
      ctx.fill(well);
      ctx.strokeStyle = "rgba(255,255,255,0.07)";
      ctx.lineWidth = 1;
      ctx.stroke(well);
      ctx.fillStyle = ink;
      const port = new Path2D();
      port.roundRect(supply ? px - 2 : px - 1, sy + 4, 3, sh - 8, 1.5);
      ctx.fill(port);
    }
    for (const [cx, cy] of [
      [7, H - 7],
      [W - 7, H - 7],
    ]) {
      ctx.beginPath();
      ctx.arc(cx!, cy!, 2, 0, Math.PI * 2);
      ctx.fillStyle = "#2b3346";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.lineWidth = 0.6;
      ctx.stroke();
    }
  });
}

function laneTexture(l: FlatHubLayout) {
  const X0 = l.x0 * G;
  const W = (l.x1 - l.x0) * G;
  const Y0 = Math.min(...l.lanes.map((x) => x.y0)) * G;
  const Y1 = Math.max(...l.lanes.map((x) => x.y1)) * G;
  const tex = canvasTex(W, Y1 - Y0 + 2, (ctx) => {
    ctx.translate(0, 1);
    l.lanes.forEach((ln, i) => {
      const y = ln.y0 * G - Y0;
      const h = (ln.y1 - ln.y0) * G;
      ctx.fillStyle = i % 2 ? "rgba(125,211,252,0.012)" : "rgba(125,211,252,0.028)";
      ctx.fillRect(0, y, W, h);
      ctx.strokeStyle = "rgba(245,181,36,0.16)";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([14, 10]);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.moveTo(0, y + h);
      ctx.lineTo(W, y + h);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = "900 30px Inter, sans-serif";
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      ctx.textBaseline = "middle";
      ctx.fillText(String(ln.lane + 1), 14, y + h / 2);
    });
  });
  return { tex, x: X0, y: Y0 - 1, w: W, h: Y1 - Y0 + 2 };
}

function orderTexture(symbol: string) {
  const w = symbol.length * 7.5 + 34;
  return {
    w,
    tex: canvasTex(w + 4, 33, (ctx) => {
      const r = new Path2D();
      r.roundRect(2, 1, w, 31, 8);
      ctx.fillStyle = "#0d1f19";
      ctx.fill(r);
      ctx.strokeStyle = "#6ee7b7";
      ctx.lineWidth = 1.5;
      ctx.stroke(r);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "800 5.5px Inter, sans-serif";
      (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = "1.32px";
      ctx.fillStyle = "rgba(110,231,183,0.7)";
      ctx.fillText("ORDER", w / 2 + 2, 8.5);
      (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = "0px";
      ctx.font = '800 12px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = "#eafff5";
      ctx.fillText(symbol, w / 2 + 2, 22);
    }),
  };
}

const PORT_TINT: Record<string, string> = { ok: "#34f5a0", warm: "#fbbf24", bad: "#ff5a6a", big: "#c084fc", idle: "#6ee7b7" };

export function buildFlatHub(layout: FlatHubLayout, lite: boolean): Hub3D {
  const group = new THREE.Group();
  const owned: { dispose(): void }[] = [];
  const own = <T extends { dispose(): void }>(x: T) => (owned.push(x), x);
  const flatPlane = own(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2));
  const glows = new Map<string, { mat: THREE.MeshBasicMaterial; pulse: number; base: THREE.Color }>();
  let flashMat: THREE.MeshBasicMaterial | null = null;
  let flash = 0;

  const building = (b: FlatBuilding, supply: boolean) => {
    const W = (b.x1 - b.x0) * G * PX;
    const H = (b.y1 - b.y0) * G * PX;
    const X = b.x0 * S;
    const Z = b.y0 * S;
    // the block: dark front/sides (2D .cv-bld-front), lit by the sun
    const front = own(new THREE.MeshStandardMaterial({ color: supply ? 0x10203a : 0x0b2a22, roughness: 0.7, metalness: 0.2 }));
    const block = new THREE.Mesh(own(extrude(roundedRectShape(W, H, 14 * PX), ROOF_H - 0.02, 0.01)), front);
    block.position.set(X, 0.01, Z);
    block.castShadow = !lite;
    block.receiveShadow = true;
    group.add(block);
    // the roof: the 2D building drawing
    const roof = new THREE.Mesh(flatPlane, own(new THREE.MeshBasicMaterial({ map: own(roofTexture(b, supply)), transparent: true, depthWrite: false })));
    roof.scale.set(W, 1, H);
    roof.position.set(X + W / 2, ROOF_H + 0.0015, Z + H / 2);
    roof.renderOrder = 1;
    group.add(roof);
    if (!supply) {
      flashMat = own(new THREE.MeshBasicMaterial({ color: 0x6ee7b7, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
      const fl = new THREE.Mesh(flatPlane, flashMat);
      fl.scale.set(W, 1, H);
      fl.position.set(X + W / 2, ROOF_H + 0.002, Z + H / 2);
      fl.renderOrder = 2;
      group.add(fl);
    }
    // port glows (pulse on deliveries / emits)
    const ink = new THREE.Color(supply ? "#7dd3fc" : "#6ee7b7");
    for (const s of b.slots) {
      const sx = s.x0 * G - 4;
      const sw = (s.x1 - s.x0) * G + 8;
      const sy = s.y0 * G - 3.5;
      const sh = (s.y1 - s.y0) * G + 7;
      const px = supply ? sx + sw : sx;
      const mat = own(new THREE.MeshBasicMaterial({ map: softTexture(), color: ink.clone().multiplyScalar(0.33), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      const g = new THREE.Mesh(flatPlane, mat);
      g.scale.set(28 * PX, 1, 28 * PX);
      g.position.set(px * PX, ROOF_H + 0.0025, (sy + sh / 2) * PX);
      g.renderOrder = 2;
      group.add(g);
      glows.set(s.id, { mat, pulse: 0, base: ink.clone() });
    }
  };
  if (layout.supply) building(layout.supply, true);
  if (layout.delivery) building(layout.delivery, false);
  if (layout.lanes.length) {
    const l = laneTexture(layout);
    own(l.tex);
    const m = new THREE.Mesh(flatPlane, own(new THREE.MeshBasicMaterial({ map: l.tex, transparent: true, depthWrite: false })));
    m.scale.set(l.w * PX, 1, l.h * PX);
    m.position.set((l.x + l.w / 2) * PX, 0.0008, (l.y + l.h / 2) * PX);
    m.renderOrder = 1;
    group.add(m);
  }

  // the small ORDER sign above the delivery building (a billboard: reads like 2D from above)
  let sign: THREE.Sprite | null = null;
  let signKey = "";
  const setOrder = (o: OrderSign | null) => {
    const key = o ? o.symbol : "";
    if (key === signKey) return;
    signKey = key;
    if (sign) {
      group.remove(sign);
      sign.material.map?.dispose();
      sign.material.dispose();
      sign = null;
    }
    const b = layout.delivery;
    if (!o || !b) return;
    const t = orderTexture(o.symbol);
    sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: t.tex, transparent: true, depthWrite: false }));
    sign.scale.set((t.w + 4) * PX, 33 * PX, 1);
    sign.center.set(0.5, 0);
    sign.position.set(((b.x0 + b.x1) / 2) * S, ROOF_H, b.y0 * S - 20 * PX);
    sign.renderOrder = 10;
    group.add(sign);
  };

  const pulseSlot = (lane: number | null, prefix: string) => {
    for (const [id, g] of glows) if (id.startsWith(prefix) && (lane === null || id.startsWith(`${prefix}${lane}_`))) g.pulse = 1;
  };

  return {
    group,
    deliveryCenter: layout.delivery ? new THREE.Vector3(((layout.delivery.x0 + layout.delivery.x1) / 2) * S, ROOF_H, ((layout.delivery.y0 + layout.delivery.y1) / 2) * S) : null,
    pulse(lane) {
      pulseSlot(lane, "hub_o");
      flash = Math.min(1, flash + 0.6);
    },
    emit(lane) {
      pulseSlot(lane, "hub_i");
    },
    setOrder,
    setLaneStatus(status) {
      for (const [id, g] of glows) {
        const m = /^hub_o(\d+)_/.exec(id);
        if (!m) continue;
        g.base.set(PORT_TINT[status[Number(m[1])] ?? "idle"] ?? "#6ee7b7");
      }
    },
    update(_now, dt) {
      flash *= Math.exp(-dt * 5);
      if (flashMat) flashMat.opacity = flash * 0.13;
      for (const g of glows.values()) {
        g.pulse *= Math.exp(-dt * 4);
        g.mat.color.copy(g.base).multiplyScalar(0.33 + g.pulse * 0.9);
      }
    },
    dispose() {
      if (sign) {
        sign.material.map?.dispose();
        sign.material.dispose();
      }
      for (const o of owned) o.dispose();
    },
  };
}
