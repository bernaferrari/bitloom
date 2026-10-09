/**
 * Workshop background art for the 2D canvas: a top-down factory floor seen from the same world as the 3D view.
 *
 *   floor plates → lane strips → die platforms → hub buildings (supply on the left, delivery on the right)
 *
 * Everything here is static per layout (memoised on the hub terminals and dies), never interactive, and lives in
 * the background SVG under the wire canvas. Live feedback (delivery flashes) is done with WAAPI on existing nodes.
 */
import { memo, useEffect, useRef } from "react";
import { G } from "../model/types";
import type { Scene } from "./scene";
import { onDelivery } from "./flowEvents";

export interface Slot {
  id: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export interface Building {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  slots: Slot[];
}

export interface HubLayout {
  supply: Building | null;
  delivery: Building | null;
  lanes: { lane: number; y0: number; y1: number }[];
  /** Floor between the buildings (grid units). */
  x0: number;
  x1: number;
}

const isIn = (id: string) => id.startsWith("hub_i") || id === "hub_clk";
const isOut = (id: string) => id.startsWith("hub_o");

/** A string that only changes when the hub terminals move (so the layout is not rebuilt on every drag). */
export function hubKey(scene: Scene) {
  let k = "";
  for (const p of scene.parts) if (p.part.id.startsWith("hub_")) k += `${p.part.id}@${p.x0},${p.y0},${p.x1},${p.y1};`;
  return k;
}

export function hubLayout(scene: Scene): HubLayout | null {
  const ins = scene.parts.filter((p) => isIn(p.part.id));
  const outs = scene.parts.filter((p) => isOut(p.part.id));
  if (!ins.length && !outs.length) return null;
  const build = (ps: typeof ins, padL: number, padR: number): Building | null => {
    if (!ps.length) return null;
    let x0 = Infinity,
      x1 = -Infinity,
      y0 = Infinity,
      y1 = -Infinity;
    for (const b of ps) {
      x0 = Math.min(x0, b.x0);
      x1 = Math.max(x1, b.x1);
      y0 = Math.min(y0, b.y0);
      y1 = Math.max(y1, b.y1);
    }
    return { x0: x0 - padL, x1: x1 + padR, y0: y0 - 4.5, y1: y1 + 2, slots: ps.map((p) => ({ id: p.part.id, x0: p.x0, y0: p.y0, x1: p.x1, y1: p.y1 })) };
  };
  const supply = build(ins, 5.5, 2.5);
  const delivery = build(outs, 2.5, 6);
  const lanes = new Map<number, { lane: number; y0: number; y1: number }>();
  for (const p of [...ins, ...outs]) {
    const m = p.part.id.match(/^hub_[io](\d+)_/);
    if (!m) continue;
    const lane = Number(m[1]);
    const l = lanes.get(lane) ?? { lane, y0: Infinity, y1: -Infinity };
    l.y0 = Math.min(l.y0, p.y0 - 1);
    l.y1 = Math.max(l.y1, p.y1 + 1);
    lanes.set(lane, l);
  }
  // Lanes span the whole floor between the buildings, reaching down to the next lane.
  const sorted = [...lanes.values()].sort((a, b) => a.y0 - b.y0);
  for (let i = 0; i < sorted.length - 1; i++) sorted[i]!.y1 = Math.max(sorted[i]!.y1, sorted[i + 1]!.y0 - 1);
  return { supply, delivery, lanes: sorted, x0: supply ? supply.x1 : (delivery?.x0 ?? 0) - 40, x1: delivery ? delivery.x0 : (supply?.x1 ?? 0) + 40 };
}

const tiles = new Map<number, string>();

/** Floor plate tile (P world px square) as a CSS url(): drawn once, then the browser tiles a cached image. */
function floorTile(P: number) {
  let t = tiles.get(P);
  if (!t) {
    const k = P / 32;
    const svg =
      `<svg xmlns='http://www.w3.org/2000/svg' width='${P}' height='${P}' viewBox='0 0 ${P} ${P}'>` +
      `<rect width='${P}' height='${P}' fill='#0b0f16'/>` +
      `<rect x='${k}' y='${k}' width='${P - 2 * k}' height='${P - 2 * k}' rx='${k * 1.6}' fill='#11161f'/>` +
      `<path d='M${k * 2.5} ${k * 1.7} H${P - k * 2.5}' stroke='#ffffff' stroke-opacity='0.04' stroke-width='${k * 0.7}'/>` +
      `<circle cx='${k * 3}' cy='${k * 3}' r='${k * 0.7}' fill='#1b2230'/><circle cx='${P - k * 3}' cy='${P - k * 3}' r='${k * 0.7}' fill='#1b2230'/>` +
      `</svg>`;
    t = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    tiles.set(P, t);
  }
  return t;
}

/** CSS background for the floor plates, aligned to the world grid for the current camera. */
export function floorStyle(cam: { x: number; y: number; zoom: number }): React.CSSProperties {
  const P = cam.zoom < 0.5 ? G * 16 : G * 4;
  const s = P * cam.zoom;
  return {
    backgroundColor: "#0a0d13",
    backgroundImage: floorTile(P),
    backgroundSize: `${s}px ${s}px`,
    backgroundPosition: `${-cam.x * cam.zoom}px ${-cam.y * cam.zoom}px`,
  };
}

/** Shared patterns and gradients for the workshop floor art (plus the usual placement dots). */
export function FloorDefs({ zoom }: { zoom: number }) {
  const step = G * 2;
  return (
    <defs>
      <pattern id="cv-dots" width={step} height={step} patternUnits="userSpaceOnUse">
        <circle cx={0} cy={0} r={Math.max(0.6, 1 / zoom)} fill="var(--grid-dot)" />
      </pattern>
      <pattern id="cv-die-plate" width={G * 2} height={G * 2} patternUnits="userSpaceOnUse">
        <rect width={G * 2} height={G * 2} fill="#171d29" />
        <path d={`M0 0.5 H${G * 2} M0.5 0 V${G * 2}`} stroke="#1f2636" strokeWidth={1} />
      </pattern>
      <pattern id="cv-hazard" width={12} height={12} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width={12} height={12} fill="#141414" />
        <rect width={6} height={12} fill="#f5b524" />
      </pattern>
      <pattern id="cv-hazard-red" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width={7} height={14} fill="#ff5a5f" />
      </pattern>
      <pattern id="cv-vent" width={6} height={10} patternUnits="userSpaceOnUse">
        <rect width={6} height={10} fill="rgba(0,0,0,0)" />
        <rect x={1} width={2.4} height={10} fill="rgba(0,0,0,0.38)" />
      </pattern>
      <linearGradient id="cv-bld-in" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#24476e" />
        <stop offset="1" stopColor="#152a45" />
      </linearGradient>
      <linearGradient id="cv-bld-out" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1c5a47" />
        <stop offset="1" stopColor="#113529" />
      </linearGradient>
      <linearGradient id="cv-die-top" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="white" stopOpacity="0.05" />
        <stop offset="1" stopColor="black" stopOpacity="0.12" />
      </linearGradient>
      <radialGradient id="cv-port-in">
        <stop offset="0" stopColor="#7dd3fc" stopOpacity="0.55" />
        <stop offset="1" stopColor="#7dd3fc" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="cv-port-out">
        <stop offset="0" stopColor="#6ee7b7" stopOpacity="0.55" />
        <stop offset="1" stopColor="#6ee7b7" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

/** Painted lane strips on the floor between the buildings. */
export const LaneStrips = memo(function LaneStrips({ layout }: { layout: HubLayout }) {
  const { lanes, x0, x1 } = layout;
  if (!lanes.length) return null;
  const X0 = x0 * G;
  const W = (x1 - x0) * G;
  return (
    <g className="cv-lanes" pointerEvents="none">
      {lanes.map((l, i) => {
        const Y = l.y0 * G;
        const H = (l.y1 - l.y0) * G;
        return (
          <g key={l.lane} className={i % 2 ? "cv-lane odd" : "cv-lane"}>
            <rect x={X0} y={Y} width={W} height={H} className="cv-lane-bed" />
            <path d={`M${X0} ${Y} H${X0 + W} M${X0} ${Y + H} H${X0 + W}`} className="cv-lane-edge" />
            <text x={X0 + 14} y={Y + H / 2} className="cv-lane-num" dominantBaseline="central">
              {l.lane + 1}
            </text>
            {[0.82, 0.88, 0.94].map((k) => (
              <path key={k} d={`M${X0 + W * k - 3} ${Y + H / 2 - 6} l6 6 l-6 6`} className="cv-lane-arrow" />
            ))}
          </g>
        );
      })}
    </g>
  );
});

/** Dies as raised platforms with rails (Shapez-style space platforms). */
export const DiePlatforms = memo(function DiePlatforms({ rects }: { rects: { x: number; y: number; w: number; h: number; lane: number; fits: boolean }[] }) {
  if (!rects.length) return null;
  const D = 7;
  return (
    <g className="cv-dies" pointerEvents="none">
      {rects.map((r) => {
        const X = r.x * G;
        const Y = r.y * G;
        const W = r.w * G;
        const H = r.h * G;
        const label = `DIE ${r.lane + 1} · ${r.w}×${r.h}`;
        const tabW = label.length * 5.6 + (r.fits ? 14 : 34);
        return (
          <g key={r.lane} className={r.fits ? "cv-die" : "cv-die over"}>
            <rect x={X + 6} y={Y + D + 6} width={W} height={H} rx={12} className="cv-die-shadow" />
            <rect x={X} y={Y + D} width={W} height={H} rx={10} className="cv-die-side" />
            <rect x={X + 12} y={Y + H + 1.5} width={W - 24} height={D - 3} fill="url(#cv-vent)" />
            <rect x={X} y={Y} width={W} height={H} rx={10} fill="url(#cv-die-plate)" />
            <rect x={X} y={Y} width={W} height={H} rx={10} fill="url(#cv-die-top)" />
            {!r.fits && <rect x={X} y={Y} width={W} height={H} rx={10} fill="url(#cv-hazard-red)" opacity={0.08} />}
            <rect x={X + 2} y={Y + 2} width={W - 4} height={H - 4} rx={8} className="cv-die-rail" />
            <rect x={X + 2} y={Y + 2} width={W - 4} height={H - 4} rx={8} className="cv-die-ties" />
            {[
              [X + 7, Y + 7],
              [X + W - 7, Y + 7],
              [X + 7, Y + H - 7],
              [X + W - 7, Y + H - 7],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r={1.8} className="cv-bolt" />
            ))}
            <g transform={`translate(${X + 12} ${Y - 9})`} className="cv-die-tab">
              <rect x={0} y={0} width={tabW} height={13} rx={4} />
              <text x={7} y={6.8} dominantBaseline="central">
                {r.fits ? "" : "⚠ "}
                {label}
                {r.fits ? "" : " · TOO BIG"}
              </text>
            </g>
          </g>
        );
      })}
    </g>
  );
});

const DEPTH = 14;

function BuildingView({ b, role, symbol }: { b: Building; role: "in" | "out"; symbol?: string }) {
  const X = b.x0 * G;
  const Y = b.y0 * G;
  const W = (b.x1 - b.x0) * G;
  const H = (b.y1 - b.y0) * G;
  const supply = role === "in";
  const dockX = supply ? X + W - 5 : X + 1;
  return (
    <g className={`cv-bld cv-bld-${role}`} data-bld={role}>
      <rect x={X - 10} y={Y + 2} width={W + 24} height={H + DEPTH + 18} rx={26} className="cv-bld-shadow2" />
      <rect x={X + 7} y={Y + DEPTH + 7} width={W} height={H} rx={16} className="cv-bld-shadow" />
      <rect x={X} y={Y + DEPTH} width={W} height={H} rx={14} className="cv-bld-front" />
      <rect x={X + 16} y={Y + H + 3} width={W - 32} height={DEPTH - 6} fill="url(#cv-vent)" />
      <rect x={X} y={Y} width={W} height={H} rx={14} fill={`url(#cv-bld-${role})`} className="cv-bld-top" />
      <rect x={X + 1} y={Y + 1} width={W - 2} height={H - 2} rx={13} className="cv-bld-rim" />
      {/* loading dock along the edge facing the floor */}
      <rect x={dockX} y={Y + 34} width={4} height={H - 46} rx={1.5} fill="url(#cv-hazard)" opacity={0.55} />
      {/* header sign */}
      <g className="cv-bld-sign">
        <rect x={X + 7} y={Y + 7} width={W - 14} height={22} rx={7} />
        <path
          d={supply ? `M${X + 18} ${Y + 22} v-8 l5 -3.5 l5 3.5 v8 z M${X + 23} ${Y + 14} v6` : `M${X + 18} ${Y + 14} l5 3.5 l5 -3.5 M${X + 18} ${Y + 14} v8 h10 v-8`}
          className="cv-bld-icon"
        />
        <text x={X + 34} y={Y + 18.5} dominantBaseline="central">
          {supply ? "SUPPLY" : "DELIVERY"}
        </text>
      </g>
      {b.slots.map((s) => {
        const sx = s.x0 * G - 4;
        const sy = s.y0 * G - 3.5;
        const sw = (s.x1 - s.x0) * G + 8;
        const sh = (s.y1 - s.y0) * G + 7;
        const px = supply ? sx + sw : sx;
        return (
          <g key={s.id} className="cv-slot" data-slot={s.id}>
            <circle cx={px} cy={sy + sh / 2} r={14} fill={`url(#cv-port-${role})`} className="cv-slot-glow" />
            <rect x={sx} y={sy} width={sw} height={sh} rx={7} className="cv-slot-well" />
            <rect x={supply ? px - 2 : px - 1} y={sy + 4} width={3} height={sh - 8} rx={1.5} className="cv-slot-port" />
          </g>
        );
      })}
      {[
        [X + 7, Y + H - 7],
        [X + W - 7, Y + H - 7],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={2} className="cv-bolt" />
      ))}
      <rect x={X} y={Y} width={W} height={H} rx={14} className="cv-bld-flash" />
      {!supply && symbol && (
        <g className="cv-order" transform={`translate(${X + W / 2} ${Y - 10})`}>
          <path d={`M-5 9 v9 M5 9 v9`} className="cv-order-post" />
          <rect x={-(symbol.length * 7.5 + 34) / 2} y={-21} width={symbol.length * 7.5 + 34} height={31} rx={8} />
          <text x={0} y={-13.5} textAnchor="middle" dominantBaseline="central" className="cv-order-k">
            ORDER
          </text>
          <text x={0} y={0.5} textAnchor="middle" dominantBaseline="central" className="cv-order-sym">
            {symbol}
          </text>
        </g>
      )}
    </g>
  );
}

/** Supply and delivery buildings. Delivery events flash the receiving slot and the building roof. */
export const HubBuildings = memo(function HubBuildings({ layout, symbol }: { layout: HubLayout; symbol?: string }) {
  const ref = useRef<SVGGElement>(null);
  useEffect(() => {
    const reduced = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
    const last = new Map<string, number>();
    return onDelivery((d) => {
      if (reduced?.matches) return;
      const root = ref.current;
      if (!root) return;
      const now = performance.now();
      if (now - (last.get(d.part) ?? -1e9) < 140) return;
      last.set(d.part, now);
      const color = d.width > 1 ? "#5ac8fa" : d.value ? "#34f5a0" : "#a3abbe";
      root.querySelector<SVGGElement>(`[data-slot="${CSS.escape(d.part)}"] .cv-slot-glow`)?.animate(
        [
          { transform: "scale(1.9)", opacity: 1 },
          { transform: "scale(1)", opacity: 0.6 },
        ],
        { duration: 520, easing: "cubic-bezier(.2,.9,.2,1)" },
      );
      root.querySelector<SVGGElement>(`[data-slot="${CSS.escape(d.part)}"] .cv-slot-well`)?.animate([{ stroke: color, strokeWidth: "2.5px" }, {}], { duration: 420, easing: "ease-out" });
      if (now - (last.get("__bld") ?? -1e9) > 520) {
        last.set("__bld", now);
        root.querySelector<SVGRectElement>(`[data-bld="out"] .cv-bld-flash`)?.animate([{ opacity: 0.13 }, { opacity: 0 }], { duration: 420, easing: "ease-out" });
      }
    });
  }, []);
  return (
    <g ref={ref} pointerEvents="none">
      {layout.supply && <BuildingView b={layout.supply} role="in" />}
      {layout.delivery && <BuildingView b={layout.delivery} role="out" symbol={symbol} />}
    </g>
  );
});
