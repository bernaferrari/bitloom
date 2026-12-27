/**
 * The Workshop on the 2D canvas: the ordinary dotted board, with one track per lane drawn under the wires.
 * The tracks are static per layout and never interactive; the live parts are the values and each lane's result.
 */
import { memo, useEffect, useRef } from "react";
import { G } from "../model/types";
import type { Scene } from "./scene";
import { tx, type Locale } from "../i18n";
import { hubLive } from "../game/hubLive";
import type { Sig } from "../render/PartBody";
import { useStore } from "../state/store";
import { onDelivery } from "./flowEvents";
import { DELIVERY, DIE, SUPPLY, TOO_BIG, wide } from "./hubText";

export interface HubLayout {
  lanes: { lane: number; y0: number; y1: number }[];
  /** Columns in grid units: inputs, then the open board between them, then the goals. */
  x: { in0: number; in1: number; out0: number; out1: number };
  /** Where the column names sit: above everything, a shared clock included. */
  top: number;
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
  if (!ins.length || !outs.length) return null;
  const lanes = new Map<number, { lane: number; y0: number; y1: number }>();
  for (const p of [...ins, ...outs]) {
    const m = p.part.id.match(/^hub_[io](\d+)_/);
    if (!m) continue;
    const lane = Number(m[1]);
    const l = lanes.get(lane) ?? { lane, y0: Infinity, y1: -Infinity };
    l.y0 = Math.min(l.y0, p.y0 - 1.5);
    l.y1 = Math.max(l.y1, p.y1 + 1.5);
    lanes.set(lane, l);
  }
  // Every lane reaches down to just above the next one, and the last is as tall as the first.
  const sorted = [...lanes.values()].sort((a, b) => a.y0 - b.y0);
  for (let i = 0; i < sorted.length - 1; i++) sorted[i]!.y1 = Math.max(sorted[i]!.y1, sorted[i + 1]!.y0 - 1);
  const [first, last] = [sorted[0], sorted.at(-1)];
  if (first && last) last.y1 = Math.max(last.y1, last.y0 + first.y1 - first.y0);
  const span = (ps: typeof ins) => [Math.min(...ps.map((p) => p.x0)), Math.max(...ps.map((p) => p.x1))] as const;
  const [i0, i1] = span(ins);
  const [o0, o1] = span(outs);
  return { lanes: sorted, x: { in0: i0 - 4, in1: i1 + 1.5, out0: o0 - 1.5, out1: o1 + 6 }, top: Math.min(...ins.map((p) => p.y0), ...sorted.map((l) => l.y0)) };
}

/** Shared paint for the Workshop. The floor itself is the same dotted board as every other circuit. */
export function FloorDefs() {
  return (
    <defs>
      <pattern id="cv-hazard-red" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width={7} height={14} fill="var(--sig-err)" />
      </pattern>
    </defs>
  );
}

/** A lane's result, at the end of its track: working, or giving wrong answers. */
function LaneMark({ lane, x, y }: { lane: number; x: number; y: number }) {
  const status = useStore(hubLive, (s) => s.status[lane]);
  const good = status === "ok";
  if (!good && status !== "bad" && status !== "big") return null;
  return (
    <g transform={`translate(${x} ${y})`} className={`cv-lane-mark ${good ? "ok" : "bad"}`}>
      <circle r={7} />
      <path d={good ? "M-3 .2 L-1 2.4 L3.2 -2.2" : "M-2.4 -2.4 L2.4 2.4 M2.4 -2.4 L-2.4 2.4"} />
    </g>
  );
}

/**
 * One track per lane: its inputs at the left end, open board in the middle, its goal at the right end.
 * A delivery briefly lights the goal end of the lane it arrived on.
 */
export const LaneTracks = memo(function LaneTracks({ layout, symbol, locale }: { layout: HubLayout; symbol?: string; locale: Locale }) {
  const ref = useRef<SVGGElement>(null);
  useEffect(() => {
    const reduced = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
    const last = new Map<string, number>();
    return onDelivery((d) => {
      const lane = d.part.match(/^hub_o(\d+)_/)?.[1];
      const now = performance.now();
      if (!lane || reduced?.matches || now - (last.get(lane) ?? -1e9) < 240) return;
      last.set(lane, now);
      ref.current?.querySelector<SVGPathElement>(`[data-lane-goal="${lane}"]`)?.animate([{ opacity: 0.22 }, { opacity: 0 }], { duration: 420, easing: "ease-out" });
    });
  }, []);
  const { in0, in1, out0, out1 } = layout.x;
  const [X, A, B, E] = [in0 * G, in1 * G, out0 * G, out1 * G];
  const top = layout.top * G - 11;
  return (
    <g ref={ref} pointerEvents="none">
      <text x={X + 2} y={top} className="cv-col-name">{tx(SUPPLY, locale)}</text>
      <text x={B} y={top} className="cv-col-name">{tx(DELIVERY, locale)}</text>
      {symbol && symbol.length <= 7 && <text x={E - 2} y={top} textAnchor="end" className="cv-col-goal">{symbol}</text>}
      {layout.lanes.map((l) => {
        const Y = l.y0 * G;
        const H = (l.y1 - l.y0) * G;
        const goal = `M${B} ${Y} H${E - 10} A10 10 0 0 1 ${E} ${Y + 10} V${Y + H - 10} A10 10 0 0 1 ${E - 10} ${Y + H} H${B} Z`;
        return (
          <g key={l.lane}>
            <rect x={X} y={Y} width={E - X} height={H} rx={10} className="cv-lane-track" />
            <rect x={A} y={Y} width={B - A} height={H} className="cv-lane-board" />
            <rect x={A} y={Y} width={B - A} height={H} fill="url(#grid-dots)" />
            <path d={goal} data-lane-goal={l.lane} className="cv-lane-flash" />
            <path d={`M${A} ${Y} V${Y + H} M${B} ${Y} V${Y + H}`} className="cv-lane-edge" />
            <rect x={X} y={Y} width={E - X} height={H} rx={10} className="cv-lane-outline" />
            <LaneMark lane={l.lane} x={E - 14} y={Y + H / 2} />
          </g>
        );
      })}
    </g>
  );
});

/**
 * A lane's input or goal. The Workshop drives it, so it is a reading, not a switch to flip:
 * one round value at the pin, in the wire's own colour.
 */
export function HubTerminal({ value, bits, w, h, output }: { value: Sig | undefined; bits: number; w: number; h: number; output: boolean }) {
  const W = w * G;
  const H = h * G;
  const known = !!value && !value.u && !value.z;
  const text = known ? String(value.v >>> 0) : output ? "–" : "0";
  const width = Math.min(W, Math.max(20, text.length * 7 + 12));
  const x = output ? 0 : W - width;
  return (
    <g className="cv-terminal" data-state={!known ? "none" : bits > 1 ? "bus" : value.v ? "high" : "low"}>
      <rect x={x} y={H / 2 - 10} width={width} height={20} rx={10} />
      <text x={x + width / 2} y={H / 2 + 0.5} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
}

/** Each lane's die: a flat panel you build on. */
export const DiePlatforms = memo(function DiePlatforms({ rects, locale }: { rects: { x: number; y: number; w: number; h: number; lane: number; fits: boolean }[]; locale: Locale }) {
  if (!rects.length) return null;
  return (
    <g className="" pointerEvents="none">
      {rects.map((r) => {
        const X = r.x * G;
        const Y = r.y * G;
        const W = r.w * G;
        const H = r.h * G;
        const label = `${tx(DIE, locale)} ${r.lane + 1} · ${r.w}×${r.h}${r.fits ? "" : ` · ${tx(TOO_BIG, locale)}`}`;
        const tabW = wide(label) * 4.7 + 14;
        return (
          <g key={r.lane} className={r.fits ? "cv-die" : "cv-die over"}>
            <rect x={X} y={Y} width={W} height={H} rx={8} className="cv-die-plate" />
            {!r.fits && <rect x={X} y={Y} width={W} height={H} rx={8} fill="url(#cv-hazard-red)" opacity={0.08} />}
            <g transform={`translate(${X + 12} ${Y - 9})`} className="cv-die-tab">
              <rect x={0} y={0} width={tabW} height={13} rx={4} />
              <text x={7} y={6.8} dominantBaseline="central">
                {label}
              </text>
            </g>
          </g>
        );
      })}
    </g>
  );
});
