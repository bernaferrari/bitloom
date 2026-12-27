import * as THREE from "three";
import { G } from "../model/types";
import { S, extrude, roundedRectShape } from "./three-util";
import { isHubIn, isHubOut, type Rect, type TerminalBox } from "./workshopLayout";
import type { Hub3D, OrderSign } from "./workshop3d";
import { PAL } from "./tokens3d";
import { mixHex } from "../render/PartBody";
import { tx, type Locale } from "../i18n";
import { DELIVERY, SUPPLY, wide } from "../canvas/hubText";

/*
 * The Workshop as the 2D canvas draws it (src/canvas/FactoryFloor.tsx): one track per lane, with its
 * inputs at the left end, open board in the middle and its goal at the right end. In 3D the two ends
 * are low steps the terminals stand on; the board between them is the floor.
 */

/** Height of a lane's ends (world units): enough to read as a step, never a wall. */
export const ROOF_H = 0.09;
const PX = S / G;

export interface FlatHubLayout {
  lanes: { lane: number; y0: number; y1: number }[];
  /** Columns in grid units: inputs, then the open board between them, then the goals. */
  x: { in0: number; in1: number; out0: number; out1: number };
  bounds: Rect;
}

/** Same rules as FactoryFloor.hubLayout (grid units). */
export function flatHubLayout(terms: TerminalBox[]): FlatHubLayout | null {
  const ins = terms.filter((t) => isHubIn(t.id));
  const outs = terms.filter((t) => isHubOut(t.id));
  if (!ins.length || !outs.length) return null;
  const lanes = new Map<number, { lane: number; y0: number; y1: number }>();
  for (const p of [...ins, ...outs]) {
    const m = /^hub_[io](\d+)_/.exec(p.id);
    if (!m) continue;
    const lane = Number(m[1]);
    const l = lanes.get(lane) ?? { lane, y0: Infinity, y1: -Infinity };
    l.y0 = Math.min(l.y0, p.y - 1.5);
    l.y1 = Math.max(l.y1, p.y + p.h + 1.5);
    lanes.set(lane, l);
  }
  const sorted = [...lanes.values()].sort((a, b) => a.y0 - b.y0);
  if (!sorted.length) return null;
  for (let i = 0; i < sorted.length - 1; i++) sorted[i]!.y1 = Math.max(sorted[i]!.y1, sorted[i + 1]!.y0 - 1);
  const first = sorted[0]!;
  const last = sorted.at(-1)!;
  last.y1 = Math.max(last.y1, last.y0 + first.y1 - first.y0);
  const x = {
    in0: Math.min(...ins.map((p) => p.x)) - 4,
    in1: Math.max(...ins.map((p) => p.x + p.w)) + 1.5,
    out0: Math.min(...outs.map((p) => p.x)) - 1.5,
    out1: Math.max(...outs.map((p) => p.x + p.w)) + 6,
  };
  const top = Math.min(first.y0, ...ins.map((p) => p.y)) - 3;
  return { lanes: sorted, x, bounds: { x: x.in0, y: top, w: x.out1 - x.in0, h: last.y1 - top } };
}

/** Height of the ground at a grid point: a lane's two ends are raised, everything else is floor. */
export function roofHeight(l: FlatHubLayout | null, gx: number, gy: number): number {
  if (!l || !((gx > l.x.in0 && gx < l.x.in1 - 1e-6) || (gx > l.x.out0 + 1e-6 && gx < l.x.out1))) return 0;
  return l.lanes.some((lane) => gy > lane.y0 && gy < lane.y1) ? ROOF_H : 0;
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

/** A flat label lying on the floor, left- or right-aligned at a 2D px point. */
function floorText(text: string, font: string, ink: string) {
  const w = wide(text) * 9 + 8;
  return { w, h: 16, tex: canvasTex(w, 16, (ctx) => {
    ctx.font = font;
    ctx.fillStyle = ink;
    ctx.textBaseline = "middle";
    ctx.fillText(text, 2, 8.5);
  }) };
}

export function buildFlatHub(layout: FlatHubLayout, lite: boolean, locale: Locale): Hub3D {
  const group = new THREE.Group();
  const owned: { dispose(): void }[] = [];
  const own = <T extends { dispose(): void }>(x: T) => (owned.push(x), x);
  const plane = own(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2));
  const { in0, in1, out0, out1 } = layout.x;
  const label = (t: ReturnType<typeof floorText>, x: number, right = false) => {
    const m = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ map: t.tex, transparent: true, depthWrite: false }));
    m.scale.set(t.w * PX, 1, t.h * PX);
    m.position.set((x * G + (right ? -t.w / 2 : t.w / 2)) * PX, 0.002, (layout.bounds.y + 1.6) * S);
    m.renderOrder = 1;
    group.add(m);
    return m;
  };
  const drop = (m: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>) => {
    group.remove(m);
    m.material.map?.dispose();
    m.material.dispose();
  };
  const names = [label(floorText(tx(SUPPLY, locale), "500 10px Inter, sans-serif", PAL.text2), in0), label(floorText(tx(DELIVERY, locale), "500 10px Inter, sans-serif", PAL.text2), out0)];

  // The board between the ends: a thin rounded sheet a shade lighter than the floor, with a hairline edge.
  const edge = own(new THREE.MeshBasicMaterial({ color: mixHex(PAL.partBg, PAL.partStroke, 0.22), toneMapped: false }));
  const board = own(new THREE.MeshBasicMaterial({ color: mixHex(PAL.partBg, PAL.canvas, 0.6), toneMapped: false }));
  const step = own(new THREE.MeshStandardMaterial({ color: PAL.partBg, roughness: 0.8, metalness: 0 }));
  const goals = new Map<number, { flash: THREE.MeshBasicMaterial; mark: THREE.MeshBasicMaterial; pulse: number }>();
  const block = (x0: number, x1: number, y0: number, h: number, height: number, mat: THREE.Material, base: number, r = 8) => {
    const m = new THREE.Mesh(own(extrude(roundedRectShape((x1 - x0) * S, h * S, r * PX), height, 0.006)), mat);
    m.position.set(x0 * S, base, y0 * S);
    group.add(m);
    return m;
  };
  for (const l of layout.lanes) {
    const h = l.y1 - l.y0;
    block(in0 - 0.12, out1 + 0.12, l.y0 - 0.12, h + 0.24, 0.0004, edge, 0.0002, 9);
    block(in0, out1, l.y0, h, 0.0004, board, 0.0008);
    for (const [x0, x1] of [[in0, in1], [out0, out1]] as const) {
      const m = block(x0, x1, l.y0, h, ROOF_H - 0.014, step, 0.004);
      m.castShadow = !lite;
      m.receiveShadow = true;
    }
    // The goal end lights on a delivery; the disc at its tip says whether the lane is right.
    const flash = own(new THREE.MeshBasicMaterial({ color: PAL.high, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
    const lit = new THREE.Mesh(plane, flash);
    lit.scale.set((out1 - out0) * S - 0.04, 1, h * S - 0.04);
    lit.position.set(((out0 + out1) / 2) * S, ROOF_H + 0.002, (l.y0 + h / 2) * S);
    lit.renderOrder = 2;
    const mark = own(new THREE.MeshBasicMaterial({ color: PAL.high, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
    const disc = new THREE.Mesh(own(new THREE.CircleGeometry(6 * PX, 24).rotateX(-Math.PI / 2)), mark);
    disc.position.set((out1 - 1.4) * S, ROOF_H + 0.003, (l.y0 + h / 2) * S);
    disc.renderOrder = 3;
    group.add(lit, disc);
    goals.set(l.lane, { flash, mark, pulse: 0 });
  }

  let symbol: ReturnType<typeof label> | null = null;
  let symbolKey = "";
  return {
    group,
    deliveryCenter: new THREE.Vector3(((out0 + out1) / 2) * S, ROOF_H, (layout.bounds.y + layout.bounds.h / 2) * S),
    pulse(lane) {
      for (const [id, g] of goals) if (lane === null || id === lane) g.pulse = 1;
    },
    emit() {},
    setOrder(o: OrderSign | null) {
      const key = o && o.symbol.length <= 7 ? o.symbol : "";
      if (key === symbolKey) return;
      symbolKey = key;
      if (symbol) drop(symbol);
      symbol = key ? label(floorText(key, '600 11px "JetBrains Mono", ui-monospace, monospace', PAL.text), out1, true) : null;
    },
    setLaneStatus(status) {
      for (const [lane, g] of goals) {
        const s = status[lane];
        g.mark.color.set(s === "ok" ? PAL.high : PAL.err);
        g.mark.opacity = s === "ok" || s === "bad" || s === "big" ? 1 : 0;
      }
    },
    update(_now, dt) {
      for (const g of goals.values()) {
        g.pulse *= Math.exp(-dt * 5);
        g.flash.opacity = g.pulse * 0.2;
      }
    },
    dispose() {
      if (symbol) drop(symbol);
      for (const n of names) drop(n);
      for (const o of owned) o.dispose();
    },
  };
}
