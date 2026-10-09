import { memo } from "react";
import { G, type Part, type Rot } from "../model/types";
import type { PinSpec } from "../model/library";
import { mask } from "../model/library";

export interface Sig {
  v: number;
  u: number;
  w: number;
}

export interface BodyProps {
  part: Part;
  props: Part["props"];
  w: number;
  h: number;
  pins: PinSpec[];
  sig: Record<string, Sig>;
  /** Value of an input part's internal state (switch, number, button). */
  input?: number;
  chip?: { name: string; color: string; glyph?: string };
  sigKey: string;
  /** For friendly gate words. */
  locale?: string;
  /** Framebuffer for screen parts. */
  fb?: Uint8Array;
  fbVer?: number;
  selected?: boolean;
  preview?: boolean;
  /** Close-up zoom: boxes and chips show a live legend next to their pins. */
  detail?: boolean;
  /** Workshop look: chunky coloured "machines" instead of schematic symbols. */
  factory?: boolean;
  /** Mid zoom (text would be illegible): machines drop text, sheen and halos. */
  lite?: boolean;
}

export const HIGH = "var(--sig-high)";
export const LOW = "var(--sig-low)";

export function sigColor(s: Sig | undefined) {
  if (!s) return "var(--sig-none)";
  if (s.u === mask(s.w)) return "var(--sig-x)";
  if (s.w > 1) return "var(--sig-bus)";
  return s.v ? HIGH : LOW;
}

export function formatValue(v: number, u: number, w: number, fmt = "dec") {
  if (u) {
    if (u === mask(w)) return "X";
    return "?";
  }
  switch (fmt) {
    case "hex":
      return "0x" + v.toString(16).toUpperCase().padStart(Math.ceil(w / 4), "0");
    case "bin":
      return v.toString(2).padStart(w, "0");
    case "signed":
      return String(w < 32 && v & (1 << (w - 1)) ? v - 2 ** w : v | 0);
    default:
      return String(v);
  }
}

/* ---------- Gate outlines (local px, unrotated) ---------- */

function andPath(W: number, H: number) {
  const r = H / 2;
  return `M0 0 H${W - r} A${r} ${r} 0 0 1 ${W - r} ${H} H0 Z`;
}

function orPath(W: number, H: number, inset = 0) {
  return `M${inset} 0 C${W * 0.45} 0 ${W * 0.8} ${H * 0.12} ${W} ${H / 2} C${W * 0.8} ${H * 0.88} ${W * 0.45} ${H} ${inset} ${H} Q${inset + W * 0.24} ${H / 2} ${inset} 0 Z`;
}

const GATE_SHAPES = new Set(["and", "nand", "or", "nor", "xor", "xnor", "not", "buf"]);

/** Each gate family has its own colour, so a circuit reads at a glance. */
export const GATE_HUE: Record<string, string> = {
  and: "#60a5fa",
  nand: "#a78bfa",
  or: "#34d399",
  nor: "#2dd4bf",
  xor: "#fbbf24",
  xnor: "#fb923c",
  not: "#f472b6",
  buf: "#94a3b8",
};

/** Friendly words shown under the standard name: kids learn "AND = both" without being told. */
const FRIENDLY: Record<string, Record<string, string>> = {
  en: { and: "both", nand: "not both", or: "either", nor: "neither", xor: "different", xnor: "same", not: "flip", buf: "pass" },
  pt: { and: "ambos", nand: "não ambos", or: "algum", nor: "nenhum", xor: "diferentes", xnor: "iguais", not: "inverte", buf: "passa" },
  fr: { and: "les deux", nand: "pas les deux", or: "l’un ou l’autre", nor: "aucun", xor: "différents", xnor: "pareils", not: "inverse", buf: "passe" },
};
export const friendlyName = (kind: string, locale: string) => (FRIENDLY[locale] ?? FRIENDLY.en)![kind] ?? "";

function hexA(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

const isHex = (c: string | undefined): c is string => !!c && /^#[0-9a-f]{6}$/i.test(c);

/** Linear mix of two #rrggbb colours (t = 0 → a, t = 1 → b). */
export function mixHex(a: string, b: string, t: number) {
  if (!isHex(a)) a = "#94a3b8";
  if (!isHex(b)) b = "#000000";
  const x = parseInt(a.slice(1), 16);
  const y = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t);
  return `#${((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1)}`;
}

/* ---------- Factory ("machine") look for the workshop ---------- */

/** Height of the fake 2.5D extrusion under a machine, in world px. */
export const MACHINE_DEPTH = 4;

/** Corner radius of a machine's footprint, or null when the part has no block footprint. */
export function machineRound(kind: string, W: number, H: number): number | null {
  if (GATE_SHAPES.has(kind)) return Math.min(7, Math.min(W, H) * 0.24);
  switch (kind) {
    case "led":
    case "switch":
      return Math.min(W, H) / 2;
    case "const":
    case "split":
    case "merge":
    case "mux":
    case "demux":
      return null;
    case "button":
      return 5;
    case "screen":
      return 6;
    default:
      return 4;
  }
}

/**
 * Drop shadow + darker side face drawn under a machine (outside its rotation, so the "depth" always points down
 * the screen). The body's top face covers everything but a MACHINE_DEPTH strip at the bottom.
 */
export const MachineBase = memo(function MachineBase({ W, H, round, hue }: { W: number; H: number; round: number; hue: string }) {
  const side = mixHex(hue, "#05070b", 0.62);
  return (
    <g className="cv-mbase" pointerEvents="none">
      <rect x={2} y={MACHINE_DEPTH + 3} width={W} height={H} rx={round} fill="rgba(0,0,0,0.42)" />
      <rect x={0} y={MACHINE_DEPTH} width={W} height={H} rx={round} fill={side} stroke="rgba(0,0,0,0.35)" strokeWidth={0.8} />
    </g>
  );
});

/** Gate silhouette used as the machine's icon (local box x, y, w, h). The icon carries the meaning, not the colour. */
function GateIcon({ kind, x, y, w, h, fill, ink }: { kind: string; x: number; y: number; w: number; h: number; fill: string; ink: string }) {
  const bubble = kind === "nand" || kind === "nor" || kind === "xnor" || kind === "not";
  const r = Math.max(1.4, h * 0.13);
  const bw = bubble ? w - r * 2 - 0.6 : w;
  let d: string;
  if (kind === "and" || kind === "nand") d = andPath(bw, h);
  else if (kind === "or" || kind === "nor") d = orPath(bw, h);
  else if (kind === "xor" || kind === "xnor") d = orPath(bw, h, w * 0.14);
  else d = `M0 0 L${bw} ${h / 2} L0 ${h} Z`;
  return (
    <g transform={`translate(${x} ${y})`} className="cv-gicon">
      <path d={d} fill={fill} stroke={ink} strokeWidth={0.9} strokeLinejoin="round" />
      {(kind === "xor" || kind === "xnor") && <path d={`M${-w * 0.02} 0 Q${w * 0.2} ${h / 2} ${-w * 0.02} ${h}`} fill="none" stroke={fill} strokeWidth={1.3} strokeLinecap="round" />}
      {bubble && <circle cx={w - r} cy={h / 2} r={r} fill={fill} stroke={ink} strokeWidth={0.9} />}
    </g>
  );
}

/** Status lamp: lit = bright filled with a halo; off = dark empty socket (readable without colour). */
function Lamp({ x, y, on, lite }: { x: number; y: number; on: boolean; lite?: boolean }) {
  return on ? (
    <g pointerEvents="none">
      {!lite && <circle cx={x} cy={y} r={6} fill="url(#cv-lamp)" />}
      <circle cx={x} cy={y} r={2.3} fill="var(--sig-high)" stroke="#eafff5" strokeWidth={0.7} />
    </g>
  ) : (
    <circle cx={x} cy={y} r={2.1} fill="#07090e" stroke="rgba(255,255,255,0.28)" strokeWidth={0.7} pointerEvents="none" />
  );
}

function MachineGate({ kind, W, H, on, selected, rot, bits, locale, lite }: { kind: string; W: number; H: number; on: boolean; selected?: boolean; rot: Rot; bits: number; locale: string; lite?: boolean }) {
  const hue = GATE_HUE[kind] ?? "#94a3b8";
  const r = machineRound(kind, W, H)!;
  const top = mixHex(hue, "#0d1119", on ? 0.12 : 0.42);
  const rim = mixHex(hue, "#000000", 0.45);
  const tiny = W < 40 || !!lite;
  const iw = tiny ? Math.min(W * 0.5, lite && W >= 40 ? 26 : 15) : Math.min(W * 0.5, 24);
  const ih = tiny ? Math.min(H * 0.5, lite && W >= 40 ? 17 : 10) : Math.min(H * 0.36, 15);
  const iy = tiny ? (H - ih) / 2 : 5;
  const cx = W / 2;
  const name = `${kind.toUpperCase()}${bits > 1 ? `·${bits}` : ""}`;
  return (
    <g className={`cv-mach${on ? " on" : ""}`}>
      {on && !lite && <rect x={-2.5} y={-2.5} width={W + 5} height={H + 5} rx={r + 2.5} fill="none" stroke={hue} strokeOpacity={0.4} strokeWidth={2.5} className="cv-mach-glow" />}
      <rect x={0} y={0} width={W} height={H} rx={r} fill={top} stroke={selected ? "var(--accent-2)" : on && lite ? "#eafff5" : rim} strokeWidth={selected ? 1.6 : 1} />
      {!lite && <rect x={0} y={0} width={W} height={H} rx={r} fill="url(#cv-mach-sheen)" pointerEvents="none" />}
      {!lite && <rect x={r * 0.7} y={0.9} width={W - r * 1.4} height={0.9} rx={0.45} fill="#fff" opacity={0.22} pointerEvents="none" />}
      <GateIcon kind={kind} x={tiny ? (W - iw) / 2 - 1 : cx - iw / 2} y={iy} w={iw} h={ih} fill={on ? "#ffffff" : "rgba(255,255,255,0.9)"} ink={rim} />
      {!tiny && !lite && (
        <Upright rot={rot} cx={cx} cy={H * 0.72}>
          <text x={cx} y={H - 13.5} className="cv-mach-name" textAnchor="middle" dominantBaseline="central">
            {name}
          </text>
          <text x={cx} y={H - 6.5} className="cv-mach-word" textAnchor="middle" dominantBaseline="central">
            {friendlyName(kind, locale)}
          </text>
        </Upright>
      )}
      <Lamp x={W - (W < 40 ? 3.6 : 5)} y={W < 40 ? 3.6 : 5} on={on} lite={lite} />
    </g>
  );
}

function GateBody({ kind, W, H, color, selected, on }: { kind: string; W: number; H: number; color: string; selected?: boolean; on: boolean }) {
  const bubble = kind === "nand" || kind === "nor" || kind === "xnor" || kind === "not";
  const bw = bubble ? W - 7 : W;
  const hue = GATE_HUE[kind] ?? "#94a3b8";
  const stroke = selected ? "var(--accent)" : hue;
  let d: string;
  if (kind === "and" || kind === "nand") d = andPath(bw, H);
  else if (kind === "or" || kind === "nor") d = orPath(bw, H);
  else if (kind === "xor" || kind === "xnor") d = orPath(bw, H, 5);
  else d = `M2 ${H / 2 - Math.min(H / 2, 9)} L${bw} ${H / 2} L2 ${H / 2 + Math.min(H / 2, 9)} Z`;
  return (
    <g style={on ? { filter: `drop-shadow(0 0 5px ${hexA(hue, 0.55)})` } : undefined}>
      <path d={d} className="gate-body" fill="var(--part-bg)" stroke="none" />
      <path d={d} fill={hexA(hue, on ? 0.3 : 0.13)} stroke={stroke} strokeWidth={selected ? 1.7 : 1.4} strokeLinejoin="round" style={{ transition: "fill 140ms" }} />
      <path d={d} fill="url(#gate-sheen)" pointerEvents="none" />
      {(kind === "xor" || kind === "xnor") && <path d={`M0 0 Q${W * 0.24} ${H / 2} 0 ${H}`} fill="none" stroke={stroke} strokeWidth={1.4} />}
      {bubble && <circle cx={W - 3.5} cy={H / 2} r={3} fill="var(--part-bg)" stroke={color === LOW ? hue : color} strokeWidth={1.4} />}
    </g>
  );
}

function Segments({ on, color, x, y, s }: { on: boolean[]; color: string; x: number; y: number; s: number }) {
  // classic 7-seg geometry in a 10×18 box
  const segs = [
    "M2 1 L8 1 L7 2.2 L3 2.2 Z",
    "M8.6 1.6 L8.6 8.4 L7.4 7.6 L7.4 2.6 Z",
    "M8.6 9.6 L8.6 16.4 L7.4 15.4 L7.4 10.4 Z",
    "M2 17 L8 17 L7 15.8 L3 15.8 Z",
    "M1.4 9.6 L1.4 16.4 L2.6 15.4 L2.6 10.4 Z",
    "M1.4 1.6 L1.4 8.4 L2.6 7.6 L2.6 2.6 Z",
    "M2 9 L3 8.3 L7 8.3 L8 9 L7 9.7 L3 9.7 Z",
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) skewX(-6)`}>
      {segs.map((d, i) => (
        <path
          key={i}
          d={d}
          fill={on[i] ? color : "var(--seg-off)"}
          style={on[i] ? { filter: `drop-shadow(0 0 1.5px ${color})` } : undefined}
        />
      ))}
    </g>
  );
}

const HEX_SEGS = [0x7e, 0x30, 0x6d, 0x79, 0x33, 0x5b, 0x5f, 0x70, 0x7f, 0x7b, 0x77, 0x1f, 0x4e, 0x3d, 0x4f, 0x47];

function hexSegments(v: number) {
  const bits = HEX_SEGS[v & 15]!;
  return [6, 5, 4, 3, 2, 1, 0].map((i) => ((bits >> i) & 1) === 1);
}

function Upright({ rot, cx, cy, children }: { rot: Rot; cx: number; cy: number; children: React.ReactNode }) {
  return <g transform={`rotate(${-rot * 90} ${cx} ${cy})`}>{children}</g>;
}

function PinLabels({ pins, W, H, rot }: { pins: PinSpec[]; W: number; H: number; rot: Rot }) {
  return (
    <>
      {pins
        .filter((p) => p.label || p.clock)
        .map((p) => {
          const x = p.side === "l" ? 4 : p.side === "r" ? W - 4 : p.at * G;
          const y = p.side === "t" ? 7 : p.side === "b" ? H - 5 : p.at * G;
          if (p.clock && p.side === "l")
            return <path key={p.id} d={`M0 ${y - 3.5} L5 ${y} L0 ${y + 3.5}`} fill="none" stroke="var(--text-3)" strokeWidth={1} />;
          const anchor = p.side === "l" ? "start" : p.side === "r" ? "end" : "middle";
          return (
            <Upright key={p.id} rot={rot} cx={x} cy={y}>
              <text x={x} y={y} className="pin-label" textAnchor={anchor} dominantBaseline="central">
                {p.label}
              </text>
            </Upright>
          );
        })}
    </>
  );
}

/** Close-up legend: live value next to each labelled pin (hex for buses, a lit dot for bits). */
function PinLegend({ pins, sig, W, rot }: { pins: PinSpec[]; sig: Record<string, Sig>; W: number; rot: Rot }) {
  return (
    <g className="cv-legend" pointerEvents="none">
      {pins.map((p) => {
        const s = sig[p.id];
        if (!s || (p.side !== "l" && p.side !== "r")) return null;
        const y = p.at * G;
        const left = p.side === "l";
        if (s.w === 1) {
          const on = !s.u && s.v === 1;
          return <circle key={p.id} cx={left ? 2.2 : W - 2.2} cy={y + 5} r={1.1} fill={on ? "var(--sig-high)" : s.u ? "var(--sig-x)" : "var(--sig-low)"} />;
        }
        const x = left ? 4 : W - 4;
        return (
          <Upright key={p.id} rot={rot} cx={x} cy={y + 6}>
            <text x={x} y={y + 6} className="cv-legend-val" textAnchor={left ? "start" : "end"} dominantBaseline="central" fill={s.u ? "var(--sig-x)" : "var(--sig-bus)"}>
              {formatValue(s.v, s.u, s.w, "hex")}
            </text>
          </Upright>
        );
      })}
    </g>
  );
}

function BoxBody({ W, H, selected, accent, factory, children }: { W: number; H: number; selected?: boolean; accent?: string; factory?: boolean; children?: React.ReactNode }) {
  if (factory) {
    const hue = isHex(accent) ? accent : "#64748b";
    return (
      <g className="cv-mbox">
        <rect x={0} y={0} width={W} height={H} rx={4} fill={mixHex(hue, "#121722", 0.78)} stroke={selected ? "var(--accent-2)" : mixHex(hue, "#000000", 0.45)} strokeWidth={selected ? 1.6 : 1} />
        <rect x={0} y={0} width={W} height={H} rx={4} fill="url(#cv-mach-sheen)" pointerEvents="none" />
        <path d={`M0.5 4.5 a4 4 0 0 1 4 -4 h${W - 9} a4 4 0 0 1 4 4 v1.5 h${-(W - 1)} z`} fill={hue} opacity={0.95} />
        <rect x={3} y={1.2} width={W - 6} height={0.8} rx={0.4} fill="#fff" opacity={0.3} />
        {children}
      </g>
    );
  }
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} rx={4} fill="var(--part-bg)" stroke={selected ? "var(--accent)" : "var(--part-stroke)"} strokeWidth={selected ? 1.6 : 1.2} />
      <rect x={0} y={0} width={W} height={H} rx={4} fill="url(#gate-sheen)" pointerEvents="none" />
      {accent && <rect x={0.6} y={0.6} width={W - 1.2} height={4} rx={2} fill={accent} opacity={0.9} />}
      {children}
    </g>
  );
}

function PartBodyImpl(p: BodyProps) {
  const { part, props, w, h, pins, sig, selected } = p;
  const W = w * G;
  const H = h * G;
  const rot = part.rot;
  const cx = W / 2;
  const cy = H / 2;
  const out = sig.o ?? sig.q;
  const outColor = sigColor(out);

  if (GATE_SHAPES.has(part.kind)) {
    const bits = Number(props.bits ?? 1);
    if (p.factory) return <MachineGate kind={part.kind} W={W} H={H} on={!!out && !out.u && out.v !== 0} selected={selected} rot={rot} bits={bits} locale={p.locale ?? "en"} lite={p.lite} />;
    return (
      <g>
        {pins
          .filter((x) => x.dir === "in")
          .map((x) => (
            <line key={x.id} x1={0} y1={x.at * G} x2={part.kind === "not" || part.kind === "buf" ? 3 : 12} y2={x.at * G} stroke={sigColor(sig[x.id])} strokeWidth={bits > 1 ? 2.6 : 1.4} />
          ))}
        <GateBody kind={part.kind} W={W} H={H} color={outColor} selected={selected} on={!!out && !out.u && out.v !== 0} />
        {part.kind !== "not" && part.kind !== "buf" ? (
          <Upright rot={rot} cx={W * 0.42} cy={cy}>
            <text x={W * 0.42} y={cy - (H > 30 ? 4 : 3)} className="gate-name" textAnchor="middle" dominantBaseline="central" fill={GATE_HUE[part.kind]}>
              {part.kind.toUpperCase()}
              {bits > 1 ? `·${bits}` : ""}
            </text>
            <text x={W * 0.42} y={cy + (H > 30 ? 5 : 4)} className="gate-friendly" textAnchor="middle" dominantBaseline="central">
              {friendlyName(part.kind, p.locale ?? "en")}
            </text>
          </Upright>
        ) : (
          <Upright rot={rot} cx={W * 0.36} cy={cy}>
            <text x={W * 0.36} y={cy + 0.5} className="gate-friendly tiny" textAnchor="middle" dominantBaseline="central" fill={GATE_HUE[part.kind]}>
              {part.kind === "not" ? "¬" : "▷"}
            </text>
          </Upright>
        )}
      </g>
    );
  }

  switch (part.kind) {
    case "switch": {
      const on = (p.input ?? 0) === 1;
      return (
        <g className="interactive">
          <rect x={0} y={0} width={W} height={H} rx={H / 2} fill={on ? "var(--switch-on-bg)" : "var(--part-bg)"} stroke={selected ? "var(--accent)" : on ? "var(--sig-high)" : "var(--part-stroke)"} strokeWidth={selected ? 1.6 : 1.2} />
          <g style={{ transform: `translateX(${on ? W - H : 0}px)`, transition: "transform 160ms cubic-bezier(.3,1.4,.5,1)" }}>
            <circle cx={H / 2} cy={H / 2} r={H / 2 - 3} fill={on ? "var(--sig-high)" : "var(--knob)"} style={on ? { filter: "drop-shadow(0 0 4px var(--sig-high))" } : undefined} />
          </g>
          <text x={on ? 7 : W - 7} y={cy + 0.5} className="switch-text" textAnchor={on ? "start" : "end"} dominantBaseline="central" fill={on ? "var(--sig-high)" : "var(--text-3)"}>
            {on ? "1" : "0"}
          </text>
        </g>
      );
    }
    case "button": {
      const on = (p.input ?? 0) === 1;
      return (
        <g className="interactive">
          <rect x={0} y={0} width={W} height={H} rx={5} fill="var(--part-bg)" stroke={selected ? "var(--accent)" : "var(--part-stroke)"} strokeWidth={selected ? 1.6 : 1.2} />
          <rect x={4} y={on ? 4 : 2.5} width={W - 8} height={H - 6.5} rx={4} fill={on ? "var(--sig-high)" : "var(--btn-cap)"} style={{ transition: "all 80ms" }} />
        </g>
      );
    }
    case "number": {
      const v = p.input ?? 0;
      const bits = Number(props.bits ?? 4);
      return (
        <BoxBody W={W} H={H} selected={selected} factory={p.factory} accent={p.factory ? IO_HUE[part.kind] : undefined}>
          <text x={8} y={cy + 0.5} className="mono-value" dominantBaseline="central" fill="var(--sig-bus)">
            {formatValue(v, 0, bits, bits > 4 ? "hex" : "dec")}
          </text>
          <path d={`M${W - 12} ${cy - 2} l3 -3 l3 3`} stroke="var(--text-3)" fill="none" strokeWidth={1.2} className="num-up" />
          <path d={`M${W - 12} ${cy + 2} l3 3 l3 -3`} stroke="var(--text-3)" fill="none" strokeWidth={1.2} className="num-down" />
        </BoxBody>
      );
    }
    case "clock": {
      const on = out?.v === 1;
      return (
        <g className={`cv-clock${on ? " on" : ""}`}>
          <BoxBody W={W} H={H} selected={selected} factory={p.factory} accent={p.factory ? IO_HUE[part.kind] : undefined}>
            {on && <rect x={0.75} y={0.75} width={W - 1.5} height={H - 1.5} rx={3.5} fill="var(--switch-on-bg)" stroke="var(--sig-high)" strokeWidth={0.8} className="cv-clock-glow" />}
            <path d={`M6 ${cy + 4} h4 v-8 h5 v8 h5 v-8 h4`} fill="none" stroke={on ? "var(--sig-high)" : "var(--text-2)"} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" style={on ? { filter: "drop-shadow(0 0 2px var(--sig-high))" } : undefined} />
            <circle cx={W - 5} cy={5} r={1.8} fill={on ? "var(--sig-high)" : "var(--seg-off)"} className="cv-clock-dot" />
          </BoxBody>
        </g>
      );
    }
    case "const": {
      const bits = Number(props.bits ?? 1);
      const val = Number(props.value ?? 1) & mask(bits);
      return (
        <g>
          <rect x={1} y={2} width={W - 2} height={H - 4} rx={(H - 4) / 2} fill="var(--part-bg)" stroke={selected ? "var(--accent)" : "var(--part-stroke)"} />
          <text x={cx} y={cy + 0.5} textAnchor="middle" dominantBaseline="central" className="mono-small" fill={bits === 1 ? (val ? "var(--sig-high)" : "var(--text-2)") : "var(--sig-bus)"}>
            {bits > 4 ? val.toString(16).toUpperCase() : val}
          </text>
        </g>
      );
    }
    case "led": {
      const s = sig.i;
      const on = s && !s.u && s.v === 1;
      const col = String(props.color ?? "#34f5a0");
      const x = s && s.u;
      return (
        <g>
          {on && <circle cx={cx} cy={cy} r={W * 0.9} fill={col} opacity={0.18} style={{ filter: "blur(6px)" }} />}
          <circle cx={cx} cy={cy} r={W / 2 - 0.5} fill={on ? col : "var(--led-off)"} stroke={selected ? "var(--accent)" : on ? col : x ? "var(--sig-x)" : "var(--part-stroke)"} strokeWidth={selected ? 1.6 : 1.2} style={{ transition: "fill 90ms" }} />
          <circle cx={cx - 2.5} cy={cy - 2.5} r={2.6} fill="white" opacity={on ? 0.75 : 0.12} />
        </g>
      );
    }
    case "probe": {
      const s = sig.i;
      const bits = Number(props.bits ?? 4);
      const text = s ? formatValue(s.v, s.u, bits, String(props.format ?? "dec")) : "—";
      return (
        <g>
          <rect x={0} y={0} width={W} height={H} rx={4} fill="var(--lcd-bg)" stroke={selected ? "var(--accent)" : "var(--part-stroke)"} strokeWidth={selected ? 1.6 : 1.2} />
          <Upright rot={rot} cx={cx} cy={cy}>
            <text x={cx} y={cy + 0.5} textAnchor="middle" dominantBaseline="central" className="mono-value" fill={s?.u ? "var(--sig-x)" : "var(--lcd-ink)"}>
              {text}
            </text>
          </Upright>
        </g>
      );
    }
    case "screen": {
      const n = 1 << Number(props.res ?? 4);
      const rgb = props.color !== "mono";
      const inset = 4;
      const area = Math.min(W, H) - inset * 2 - 6;
      const px = area / n;
      const ox = W - area - inset - 1;
      const oy = (H - area) / 2;
      const cells: React.ReactNode[] = [];
      if (p.fb) {
        for (let i = 0; i < n * n; i++) {
          const c = p.fb[i]!;
          if (!c) continue;
          cells.push(<rect key={i} x={ox + (i % n) * px} y={oy + Math.floor(i / n) * px} width={px + 0.15} height={px + 0.15} fill={rgb ? RGB[c & 7] : "var(--sig-high)"} />);
        }
      }
      return (
        <g>
          <rect x={0} y={0} width={W} height={H} rx={6} fill="var(--part-bg)" stroke={selected ? "var(--accent)" : "var(--part-stroke)"} strokeWidth={selected ? 1.6 : 1.2} />
          <rect x={ox - 1} y={oy - 1} width={area + 2} height={area + 2} rx={2} fill="#050608" />
          <g style={{ filter: "drop-shadow(0 0 2px rgba(255,255,255,0.35))" }}>{cells}</g>
          <PinLabels pins={pins} W={W} H={H} rot={rot} />
        </g>
      );
    }
    case "seg7": {
      const col = String(props.color ?? "#ff5a5f");
      const on = "abcdefg".split("").map((c) => sig[c]?.v === 1 && !sig[c]?.u);
      return (
        <BoxBody W={W} H={H} selected={selected} factory={p.factory} accent={p.factory ? IO_HUE[part.kind] : undefined}>
          <rect x={10} y={6} width={W - 16} height={H - 12} rx={3} fill="var(--lcd-bg)" />
          <Segments on={on} color={col} x={13} y={11} s={(H - 22) / 18} />
          <PinLabels pins={pins} W={W} H={H} rot={rot} />
        </BoxBody>
      );
    }
    case "hex": {
      const col = String(props.color ?? "#ffb547");
      const s = sig.i;
      const on = s && !s.u ? hexSegments(s.v) : Array(7).fill(false);
      return (
        <BoxBody W={W} H={H} selected={selected} factory={p.factory} accent={p.factory ? IO_HUE[part.kind] : undefined}>
          <rect x={5} y={5} width={W - 10} height={H - 10} rx={3} fill="var(--lcd-bg)" />
          <Segments on={on} color={col} x={13} y={10} s={(H - 20) / 18} />
        </BoxBody>
      );
    }
    case "split":
    case "merge": {
      const isSplit = part.kind === "split";
      const busX = isSplit ? 3 : W - 3;
      return (
        <g>
          <rect x={busX - 2.5} y={G * 0.5} width={5} height={H - G} rx={2.5} fill="var(--sig-bus)" opacity={0.85} stroke={selected ? "var(--accent)" : "none"} />
          {pins
            .filter((x) => x.width === 1)
            .map((x) => (
              <g key={x.id}>
                <line x1={isSplit ? busX : 0} x2={isSplit ? W : busX} y1={x.at * G} y2={x.at * G} stroke={sigColor(sig[x.id])} strokeWidth={1.3} />
                <Upright rot={rot} cx={isSplit ? W - 3 : 3} cy={x.at * G - 4}>
                  <text x={isSplit ? W - 2 : 2} y={x.at * G - 3.5} className="pin-label tiny" textAnchor={isSplit ? "end" : "start"}>
                    {x.label}
                  </text>
                </Upright>
              </g>
            ))}
          <line x1={isSplit ? 0 : busX} x2={isSplit ? busX : W} y1={G} y2={G} stroke="var(--sig-bus)" strokeWidth={2.6} />
        </g>
      );
    }
    case "mux":
    case "demux": {
      const inset = 9;
      const d = part.kind === "mux" ? `M0 0 L${W} ${inset} L${W} ${H - inset} L0 ${H} Z` : `M0 ${inset} L${W} 0 L${W} ${H} L0 ${H - inset} Z`;
      return (
        <g>
          <path d={d} fill="var(--part-bg)" stroke={selected ? "var(--accent)" : "var(--part-stroke)"} strokeWidth={selected ? 1.6 : 1.2} strokeLinejoin="round" />
          <path d={d} fill="url(#gate-sheen)" />
          <PinLabels pins={pins} W={W} H={H} rot={rot} />
        </g>
      );
    }
    default: {
      const isChip = part.kind === "chip";
      const title = isChip ? (p.chip?.glyph || p.chip?.name || "CHIP") : TITLES[part.kind] ?? part.kind.toUpperCase();
      const accent = isChip ? p.chip?.color : CAT_ACCENT[part.kind];
      const showVal = part.kind === "reg" || part.kind === "counter";
      const isBit = part.kind === "dff";
      const stored = showVal && out ? formatValue(out.v, out.u, out.w, out.w > 4 ? "hex" : "dec") : null;
      const lcdW = Math.min(W - 16, 34);
      return (
        <BoxBody W={W} H={H} selected={selected} accent={accent ?? (p.factory ? "#64748b" : undefined)} factory={p.factory}>
          {isChip && (
            <>
              <circle cx={7} cy={10} r={1.8} fill="var(--text-3)" opacity={0.6} />
              {accent && <rect x={W - 9} y={H - 9} width={5} height={5} rx={1.2} fill={accent} opacity={0.35} />}
            </>
          )}
          <Upright rot={rot} cx={cx} cy={cy}>
            <text x={cx} y={stored ? cy - 6 : cy} textAnchor="middle" dominantBaseline="central" className="part-title">
              {title}
            </text>
            {stored !== null && (
              <g className="cv-stored">
                <rect x={cx - lcdW / 2} y={cy + 1} width={lcdW} height={12} rx={3} fill="var(--lcd-bg)" stroke="rgba(90,200,250,0.25)" strokeWidth={0.8} />
                <text x={cx} y={cy + 7.3} textAnchor="middle" dominantBaseline="central" className="mono-small" fill={out?.u ? "var(--sig-x)" : "var(--sig-bus)"}>
                  {stored}
                </text>
              </g>
            )}
          </Upright>
          {isBit && sig.q && <circle cx={W - 9} cy={G} r={2.2} fill={sig.q.v && !sig.q.u ? "var(--sig-high)" : "var(--seg-off)"} className="cv-qdot" />}
          <PinLabels pins={pins} W={W} H={H} rot={rot} />
          {p.detail && <PinLegend pins={pins} sig={sig} W={W} rot={rot} />}
        </BoxBody>
      );
    }
  }
}

export const RGB = ["#05060a", "#3b82f6", "#22c55e", "#22d3ee", "#ef4444", "#d946ef", "#facc15", "#f8fafc"];

const TITLES: Record<string, string> = {
  decoder: "DEC",
  add: "+",
  cmp: "CMP",
  dff: "D FF",
  reg: "REG",
  counter: "CTR",
  ram: "RAM",
  rom: "ROM",
};

const CAT_ACCENT: Record<string, string> = {
  dff: "#60a5fa",
  reg: "#60a5fa",
  counter: "#60a5fa",
  ram: "#818cf8",
  rom: "#818cf8",
  add: "#f59e0b",
  cmp: "#f59e0b",
  decoder: "#2dd4bf",
};

export const PartBody = memo(
  PartBodyImpl,
  (a, b) =>
    a.part === b.part &&
    a.sigKey === b.sigKey &&
    a.selected === b.selected &&
    a.input === b.input &&
    a.fbVer === b.fbVer &&
    a.locale === b.locale &&
    a.detail === b.detail &&
    a.factory === b.factory &&
    a.lite === b.lite &&
    a.w === b.w &&
    a.h === b.h &&
    a.chip?.name === b.chip?.name &&
    a.chip?.color === b.chip?.color &&
    a.chip?.glyph === b.chip?.glyph,
);

export function rotTransform(rot: Rot, w: number, h: number) {
  const W = w * G;
  const H = h * G;
  switch (rot) {
    case 1:
      return `translate(${H} 0) rotate(90)`;
    case 2:
      return `translate(${W} ${H}) rotate(180)`;
    case 3:
      return `translate(0 ${W}) rotate(270)`;
    default:
      return "";
  }
}

/** Shared SVG defs (gradients, glow filters). Render once per SVG root. */
export function SvgDefs() {
  return (
    <defs>
      <linearGradient id="gate-sheen" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="white" stopOpacity="0.07" />
        <stop offset="0.5" stopColor="white" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="cv-mach-sheen" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="white" stopOpacity="0.16" />
        <stop offset="0.45" stopColor="white" stopOpacity="0.03" />
        <stop offset="1" stopColor="black" stopOpacity="0.14" />
      </linearGradient>
      <radialGradient id="cv-lamp">
        <stop offset="0" stopColor="#34f5a0" stopOpacity="0.75" />
        <stop offset="1" stopColor="#34f5a0" stopOpacity="0" />
      </radialGradient>
      <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="2.2" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  );
}

const IO_HUE: Record<string, string> = {
  switch: "#34d399",
  button: "#34d399",
  number: "#5ac8fa",
  clock: "#a3e635",
  const: "#94a3b8",
  probe: "#5ac8fa",
  seg7: "#ff5a5f",
  hex: "#ffb547",
  screen: "#c084fc",
  split: "#5ac8fa",
  merge: "#5ac8fa",
  mux: "#c084fc",
  demux: "#c084fc",
};

/** The one colour that identifies a part at a glance (used by the zoomed-out block view). */
export function partHue(kind: string, props: Part["props"], chipColor?: string): string {
  if (kind === "chip") return chipColor ?? "#7c5cff";
  if (kind === "led") return String(props.color ?? "#34f5a0");
  return GATE_HUE[kind] ?? CAT_ACCENT[kind] ?? IO_HUE[kind] ?? "#94a3b8";
}

export interface LodProps {
  kind: string;
  /** Body size in px (already rotated). */
  W: number;
  H: number;
  hue: string;
  /** Output (or LED input) is 1 — the block lights up. */
  lit: boolean;
  selected: boolean;
  /** Text drawn when the block is big enough on screen (chip glyph). */
  glyph?: string;
  showGlyph: boolean;
  /** Workshop: chunky block with a side face. */
  factory?: boolean;
}

/** Zoomed-out part: a coloured rounded block, no text or pins (except a chip glyph when it still reads). */
export const PartLod = memo(function PartLod({ kind, W, H, hue, lit, selected, glyph, showGlyph, factory }: LodProps) {
  const round = kind === "led" ? Math.min(W, H) / 2 : kind === "switch" ? H / 2 : 4;
  if (factory) {
    const h = isHex(hue) ? hue : "#94a3b8";
    return (
      <g className="cv-lod-body">
        <rect x={0.5} y={6} width={W - 1} height={H - 1} rx={round} fill={mixHex(h, "#05070b", 0.65)} />
        <rect x={0.5} y={0.5} width={W - 1} height={H - 1} rx={round} fill={lit ? mixHex(h, "#ffffff", 0.15) : mixHex(h, "#0d1119", 0.45)} stroke={selected ? "var(--accent-2)" : lit ? "#eafff5" : "none"} strokeWidth={selected ? 5 : 2.5} />
        {showGlyph && glyph && (
          <text x={W / 2} y={H / 2} textAnchor="middle" dominantBaseline="central" className="cv-lod-glyph" style={{ fontSize: Math.min(H * 0.45, (W / Math.max(2, glyph.length)) * 1.3) }}>
            {glyph}
          </text>
        )}
      </g>
    );
  }
  return (
    <g className="cv-lod-body">
      <rect x={0.5} y={0.5} width={W - 1} height={H - 1} rx={round} fill={hexA(hue.startsWith("#") && hue.length === 7 ? hue : "#94a3b8", lit ? 0.85 : 0.28)} stroke={selected ? "var(--accent)" : hue} strokeWidth={selected ? 4 : 2} />
      {showGlyph && glyph && (
        <text x={W / 2} y={H / 2} textAnchor="middle" dominantBaseline="central" className="cv-lod-glyph" style={{ fontSize: Math.min(H * 0.45, (W / Math.max(2, glyph.length)) * 1.3) }}>
          {glyph}
        </text>
      )}
    </g>
  );
});
