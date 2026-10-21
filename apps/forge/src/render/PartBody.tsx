import { busAppearance } from "./busAppearance";
import { layoutLength } from "../layoutStyle";
import type { CSSProperties } from "react";
import { memo } from "react";
import { G, type Part, type Rot } from "../model/types";
import type { PinSpec } from "../model/library";
import { mask } from "../model/library";
import { chipCaption, chipCaptionIsSymbol } from "./chipCaption";
import { drivenInputDisplay, numberStepperBounds } from "./inputControls";
import { lightAppearance } from "./lightAppearance";
import { rotateSide } from "../model/geometry";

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
  /** Connected chip boundaries display their parent net instead of a manual control. */
  inputDriven?: boolean;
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

/*
 * Palette (see DESIGN.md): four logic families. The inverted gate shares its family's colour —
 * the bubble tells NAND from AND, exactly like a textbook. Blocks get three more families.
 */
export const GATE_HUE: Record<string, string> = {
  and: "#7aa2f7",
  nand: "#7aa2f7",
  or: "#bb9af7",
  nor: "#bb9af7",
  xor: "#e0af68",
  xnor: "#e0af68",
  not: "#f7768e",
  buf: "#a9b1d6",
};

/** Friendly words ("AND = both") live in hover cards and the hotbar, so kids learn the formal name. */
const FRIENDLY: Record<string, Record<string, string>> = {
  en: { and: "both", nand: "not both", or: "either", nor: "neither", xor: "different", xnor: "same", not: "flip", buf: "pass" },
  pt: { and: "ambos", nand: "não ambos", or: "algum", nor: "nenhum", xor: "diferentes", xnor: "iguais", not: "inverte", buf: "passa" },
  fr: { and: "les deux", nand: "pas les deux", or: "l’un ou l’autre", nor: "aucun", xor: "différents", xnor: "pareils", not: "inverse", buf: "passe" },
  hi: { and: "दोनों", nand: "दोनों नहीं", or: "कोई एक", nor: "कोई नहीं", xor: "अलग", xnor: "एक जैसे", not: "उलटो", buf: "जाने दो" },
  "zh-TW": { and: "都是", nand: "不都是", or: "任一", nor: "都不是", xor: "不同", xnor: "相同", not: "反轉", buf: "通過" },
  "zh-CN": { and: "都是", nand: "不都是", or: "任一", nor: "都不是", xor: "不同", xnor: "相同", not: "取反", buf: "直通" },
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

/* ---------- Workshop: parts sit on the die like tiles ---------- */

/** How far the soft tile shadow drops, in world px. */
export const MACHINE_DEPTH = 2.5;
/** Opaque body colour for the workshop floor (the floor must not show through a part). */
const TILE = "#171c28";

/** Workshop footprint shadow. Every part now draws its own thickness (see Token), so there is none. */
export function machineRound(_kind: string, _W: number, _H: number): number | null {
  return null;
}

/** One soft shadow under a workshop tile — depth without a second outline. */
export const MachineBase = memo(function MachineBase({ W, H, round }: { W: number; H: number; round: number; hue?: string }) {
  return <rect x={0.5} y={MACHINE_DEPTH} width={W - 1} height={H} rx={round} fill="var(--forge-paint-depth)" pointerEvents="none" />;
});

/* ---------- Tokens: every part is a physical piece with a little thickness ---------- */

/** Thickness of a part, in world px. The side band always points down the screen. */
export const DEPTH = 3;

/** Local offset that points "down the screen" for a part drawn inside its rotation. */
function depthOffset(rot: Rot, d: number): [number, number] {
  return ([[0, d], [d, 0], [0, -d], [-d, 0]] as const)[rot] as [number, number];
}

/** Rounded-rectangle path (local px). */
export function rr(x: number, y: number, w: number, h: number, r: number) {
  r = Math.min(r, w / 2, h / 2);
  return `M${x + r} ${y} H${x + w - r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h - r} A${r} ${r} 0 0 1 ${x + w - r} ${y + h} H${x + r} A${r} ${r} 0 0 1 ${x} ${y + h - r} V${y + r} A${r} ${r} 0 0 1 ${x + r} ${y} Z`;
}

export const circ = (cx: number, cy: number, r: number) => `M${cx - r} ${cy} A${r} ${r} 0 1 0 ${cx + r} ${cy} A${r} ${r} 0 1 0 ${cx - r} ${cy} Z`;

/** Contact shadow + side band under a shape — the "thickness" of a piece. */
function Depth({ d, rot, side = "#0a0d14" }: { d: string; rot: Rot; side?: string }) {
  const [ox, oy] = depthOffset(rot, DEPTH);
  return (
    <g pointerEvents="none">
      <path d={d} transform={`translate(${ox * 1.9} ${oy * 1.9})`} fill="var(--forge-paint-shadow)" />
      <path d={d} transform={`translate(${ox} ${oy})`} fill={side} />
    </g>
  );
}

/**
 * A piece in its family colour: thickness, a tinted top face, an outline, and a thin highlight
 * along the top edge only (light comes from above the screen, whatever the rotation).
 */
function Token({ d, hue, rot, on = false, selected, factory, quiet = false }: { d: string; hue: string; rot: Rot; on?: boolean; selected?: boolean; factory?: boolean; quiet?: boolean }) {
  const top = mixHex(hue, factory ? "#11151f" : "#151a26", on ? 0.5 : quiet ? .84 : .74);
  return (
    <>
      <Depth d={d} rot={rot} side={mixHex(hue, "#05070b", 0.66)} />
      <path d={d} fill={top} stroke={selected ? "var(--accent-2)" : mixHex(hue, "#0b0e15", quiet ? .5 : .15)} strokeWidth={selected ? 1.8 : quiet ? .7 : 1.1} strokeLinejoin="round" className="forge-layout-transition-fill-120ms"  />
      <path d={d} fill="none" stroke={`url(#token-rim-${rot})`} strokeWidth={1} opacity={quiet ? .35 : 1} pointerEvents="none" />
    </>
  );
}

export function gateGeom(kind: string, W: number, H: number) {
  const bubble = kind === "nand" || kind === "nor" || kind === "xnor" || kind === "not";
  const r = 3;
  const bw = bubble ? W - r * 2 - 1 : W;
  let d: string;
  if (kind === "and" || kind === "nand") d = andPath(bw, H);
  else if (kind === "or" || kind === "nor") d = orPath(bw, H);
  else if (kind === "xor" || kind === "xnor") d = orPath(bw, H, 5);
  else {
    const t = Math.min(H / 2, 9);
    d = `M2 ${H / 2 - t} L${bw} ${H / 2} L2 ${H / 2 + t} Z`;
  }
  return { d, bw, bubble, r };
}

/**
 * A gate: the standard shape in its family colour, one short name, nothing else.
 * Its output wire carries the lit state; the body only warms slightly when the output is 1.
 */
function GateBody({ kind, W, H, selected, on, factory, bits, rot }: { kind: string; W: number; H: number; selected?: boolean; on: boolean; factory?: boolean; bits: number; rot: Rot }) {
  const hue = GATE_HUE[kind] ?? "#a9b1d6";
  const { d, bw, bubble, r } = gateGeom(kind, W, H);
  const stroke = selected ? "var(--accent-2)" : hue;
  const named = kind !== "not" && kind !== "buf" && W >= 30;
  const tx = kind === "xor" || kind === "xnor" ? bw * 0.47 : bw * 0.42;
  const xorBack = `M0 0 Q${W * 0.24} ${H / 2} 0 ${H}`;
  return (
    <g className={`gate${on ? " on" : ""}`}>
      {(kind === "xor" || kind === "xnor") && (
        <>
          <Depth d={`${xorBack} L-1.6 ${H} Q${W * 0.24 - 1.6} ${H / 2} -1.6 0 Z`} rot={rot} side={mixHex(hue, "#05070b", 0.66)} />
          <path d={xorBack} fill="none" stroke={stroke} strokeWidth={1.6} strokeLinecap="round" />
        </>
      )}
      <Token d={d} hue={hue} rot={rot} on={on} selected={selected} factory={factory} />
      {bubble && <Token d={circ(bw + r + 0.5, H / 2, r)} hue={hue} rot={rot} on={on} selected={selected} factory={factory} />}
      {named && (
        <Upright rot={rot} cx={tx} cy={H / 2}>
          <text x={tx} y={H / 2 + 0.5} className="gate-name" textAnchor="middle" dominantBaseline="central" fill={mixHex(hue, "#ffffff", on ? 0.55 : 0.2)}>
            {kind.toUpperCase()}
            {bits > 1 ? <tspan className="gate-bits">{bits}</tspan> : null}
          </text>
        </Upright>
      )}
    </g>
  );
}

/** Classic 7-segment geometry in a 10×18 box (a…g), shared with the 3D view. */
export const SEG_PATHS = [
  "M2 1 L8 1 L7 2.2 L3 2.2 Z",
  "M8.6 1.6 L8.6 8.4 L7.4 7.6 L7.4 2.6 Z",
  "M8.6 9.6 L8.6 16.4 L7.4 15.4 L7.4 10.4 Z",
  "M2 17 L8 17 L7 15.8 L3 15.8 Z",
  "M1.4 9.6 L1.4 16.4 L2.6 15.4 L2.6 10.4 Z",
  "M1.4 1.6 L1.4 8.4 L2.6 7.6 L2.6 2.6 Z",
  "M2 9 L3 8.3 L7 8.3 L8 9 L7 9.7 L3 9.7 Z",
];

function Segments({ on, color, x, y, s }: { on: boolean[]; color: string; x: number; y: number; s: number }) {
  const segs = SEG_PATHS;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) skewX(-6)`}>
      {segs.map((d, i) => (
        <path
          key={i}
          d={d}
          fill={on[i] ? color : "var(--seg-off)"}
          className={`${((true) && (on[i])) && (`drop-shadow(0 0 1.5px ${color})`) != null ? " forge-layout-filter" : ''}`} style={on[i] ? ({ "--forge-layout-filter": `drop-shadow(0 0 1.5px ${color})` } as CSSProperties) : undefined}
        />
      ))}
    </g>
  );
}

const HEX_SEGS = [0x7e, 0x30, 0x6d, 0x79, 0x33, 0x5b, 0x5f, 0x70, 0x7f, 0x7b, 0x77, 0x1f, 0x4e, 0x3d, 0x4f, 0x47];

export function hexSegments(v: number) {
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
          const side = rotateSide(p.side, rot);
          const anchor = side === "l" ? "start" : side === "r" ? "end" : "middle";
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

/** A block (adder, register, chip…): a calm rounded tile outlined in its family colour. */
/** A block (adder, register, chip, display…): a rounded piece outlined in its family colour. */
function BoxBody({ W, H, selected, accent, factory, rot, children }: { W: number; H: number; selected?: boolean; accent?: string; factory?: boolean; rot: Rot; children?: React.ReactNode }) {
  const hue = isHex(accent) ? accent : "#5b6478";
  return (
    <g>
      <Token d={rr(0, 0, W, H, 5)} hue={hue} rot={rot} selected={selected} factory={factory} quiet />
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

  if (p.inputDriven && ["switch", "button", "number"].includes(part.kind)) {
    const display = drivenInputDisplay(out, part.kind === "number" ? Number(props.bits ?? 4) : 1);
    const radius = part.kind === "switch" ? H / 2 : 5;
    return <g data-driven-input={display.binary}>
      <Depth d={rr(0, 0, W, H, radius)} rot={rot} />
      <rect x={0} y={0} width={W} height={H} rx={radius} fill="var(--lcd-bg)" stroke={selected ? "var(--accent)" : "var(--part-stroke)"} strokeWidth={selected ? 1.6 : 1.2} />
      <Upright rot={rot} cx={cx} cy={cy}><text x={cx} y={cy + 0.5} textAnchor="middle" dominantBaseline="central" className="mono-value" fill={display.tone === "unknown" ? "var(--sig-x)" : display.tone === "high" ? "var(--sig-high)" : display.tone === "bus" ? "var(--sig-bus)" : "var(--text-2)"}>{display.text}</text></Upright>
    </g>;
  }

  if (GATE_SHAPES.has(part.kind)) {
    const bits = Number(props.bits ?? 1);
    const on = !!out && !out.u && out.v !== 0;
    return (
      <g>
        {pins
          .filter((x) => x.dir === "in")
          .map((x) => (
            <line key={x.id} x1={0} y1={x.at * G} x2={part.kind === "not" || part.kind === "buf" ? 3 : 12} y2={x.at * G} stroke={sigColor(sig[x.id])} strokeWidth={bits > 1 ? 2.6 : 1.4} />
          ))}
        <GateBody kind={part.kind} W={W} H={H} selected={selected} on={on} factory={p.factory} bits={bits} rot={rot} />
      </g>
    );
  }

  switch (part.kind) {
    case "switch": {
      const on = (p.input ?? 0) === 1;
      return (
        <g className="interactive">
          <Depth d={rr(0, 0, W, H, H / 2)} rot={rot} />
          <rect x={0} y={0} width={W} height={H} rx={H / 2} fill={on ? "var(--switch-on-bg)" : "var(--part-bg)"} stroke={selected ? "var(--accent)" : on ? "var(--sig-high)" : "var(--part-stroke)"} strokeWidth={selected ? 1.6 : 1.2} />
          <g className={`forge-layout-transition-transform-160ms-cubic-bezier-3-1-4-5-1${(true) && (`translateX(${on ? W - H : 0}px)`) != null ? " forge-layout-transform" : ''}`} style={({ "--forge-layout-transform": `translateX(${on ? W - H : 0}px)` } as CSSProperties)}>
            <circle cx={H / 2} cy={H / 2} r={H / 2 - 3} fill={on ? "var(--sig-high)" : "var(--knob)"} className={`${(true) && (on) ? " forge-layout-filter-drop-shadow-0-0-4px-var-sig-high" : ''}`}  />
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
          <Depth d={rr(0, 0, W, H, 5)} rot={rot} />
          <rect x={0} y={0} width={W} height={H} rx={5} fill="var(--part-bg)" stroke={selected ? "var(--accent)" : "var(--part-stroke)"} strokeWidth={selected ? 1.6 : 1.2} />
          <rect x={4} y={on ? 4 : 2.5} width={W - 8} height={H - 6.5} rx={4} fill={on ? "var(--sig-high)" : "var(--btn-cap)"} className="forge-layout-transition-fill-80ms"  />
        </g>
      );
    }
    case "number": {
      const v = p.input ?? 0;
      const bits = Number(props.bits ?? 4);
      const stepper = numberStepperBounds(W, H);
      return (
        <BoxBody W={W} H={H} selected={selected} factory={p.factory} rot={rot}>
          <text x={8} y={cy + 0.5} className="mono-value" dominantBaseline="central" fill="var(--sig-bus)">
            {formatValue(v, 0, bits, bits > 4 ? "hex" : "dec")}
          </text>
          <g>
            <rect x={stepper.x} y={stepper.y} width={stepper.width} height={stepper.height} rx={3} fill="var(--btn-cap)" />
            <path d={`M${stepper.x} ${cy} h${stepper.width}`} stroke="var(--part-stroke)" strokeWidth={0.6} />
            <rect className="num-up cs-number-step-zone" data-number-step="1" x={stepper.x} y={stepper.y} width={stepper.width} height={cy - stepper.y} />
            <rect className="num-down cs-number-step-zone" data-number-step="-1" x={stepper.x} y={cy} width={stepper.width} height={cy - stepper.y} />
            <path d={`M${stepper.x + stepper.width / 2 - 3} ${cy - 2} l3 -3 l3 3`} stroke="var(--text-2)" fill="none" strokeWidth={1.2} pointerEvents="none" />
            <path d={`M${stepper.x + stepper.width / 2 - 3} ${cy + 2} l3 3 l3 -3`} stroke="var(--text-2)" fill="none" strokeWidth={1.2} pointerEvents="none" />
          </g>
        </BoxBody>
      );
    }
    case "clock": {
      const on = out?.v === 1;
      return (
        <g className={`cv-clock${on ? " on" : ""}`}>
          <BoxBody W={W} H={H} selected={selected} factory={p.factory} rot={rot}>
            <path d={`M6 ${cy + 4} h4 v-8 h5 v8 h5 v-8 h4`} fill="none" stroke={on ? "var(--sig-high)" : "var(--text-2)"} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" className="forge-layout-transition-stroke-120ms"  />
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
      const signal = sig.i ?? (p.preview ? undefined : { v: 0, u: 1 });
      const light = lightAppearance(signal, String(props.color ?? "#34f5a0"));
      const shell = rr(0.6, 0.6, W - 1.2, H - 1.2, Math.min(W, H) * 0.23);
      return (
        <g data-light-state={light.state}>
          <Depth d={shell} rot={rot} />
          <path d={shell} fill={p.factory ? TILE : "var(--part-bg)"} stroke={selected ? "var(--accent-2)" : "var(--part-stroke)"} strokeWidth={selected ? 1.8 : 1.1} />
          <path d={shell} fill="none" stroke={`url(#token-rim-${rot})`} strokeWidth={0.7} opacity={0.65} pointerEvents="none" />
          <rect x={3.5} y={3.5} width={W - 7} height={H - 7} rx={2.5} fill={light.lens} stroke="var(--forge-paint-depth)" strokeWidth={1} className="forge-layout-transition-fill-120ms" />
          <Upright rot={rot} cx={cx} cy={cy}>
            <text x={cx} y={cy + 0.5} textAnchor="middle" dominantBaseline="central" className="mono-small" fill={light.ink}>{light.text}</text>
          </Upright>
        </g>
      );
    }
    case "probe": {
      const s = sig.i;
      const bits = Number(props.bits ?? 4);
      const text = s ? formatValue(s.v, s.u, bits, String(props.format ?? "dec")) : "—";
      return (
        <g>
          <Depth d={rr(0, 0, W, H, 4)} rot={rot} />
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
          <rect x={ox - 1} y={oy - 1} width={area + 2} height={area + 2} rx={2} fill="var(--forge-paint-screen)" />
          <g className="forge-layout-filter-drop-shadow-0-0-2px-rgba-255-255-255-0-35" >{cells}</g>
          <PinLabels pins={pins} W={W} H={H} rot={rot} />
        </g>
      );
    }
    case "seg7": {
      const col = String(props.color ?? "#ff5a5f");
      const on = "abcdefg".split("").map((c) => sig[c]?.v === 1 && !sig[c]?.u);
      return (
        <BoxBody W={W} H={H} selected={selected} factory={p.factory} rot={rot}>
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
        <BoxBody W={W} H={H} selected={selected} factory={p.factory} rot={rot}>
          <rect x={5} y={5} width={W - 10} height={H - 10} rx={3} fill="var(--lcd-bg)" />
          <Segments on={on} color={col} x={13} y={10} s={(H - 20) / 18} />
        </BoxBody>
      );
    }
    case "split":
    case "merge": {
      const isSplit = part.kind === "split";
      const left = 3, right = W - 3;
      return (
        <g data-breakout={part.kind}>
          <rect data-breakout-housing="" x={left} y={4} width={W - 6} height={H - 8} rx={3}
            fill="var(--part-bg)" stroke={selected ? "var(--accent)" : "var(--part-stroke)"} strokeWidth={selected ? 1.4 : .8} />
          {pins.filter(x => /^b\d+$/.test(x.id)).map(x => (
            <g key={x.id}>
              <line data-breakout-socket="" x1={isSplit ? right - 2 : 0} x2={isSplit ? W : left + 2}
                y1={x.at * G} y2={x.at * G} stroke="var(--canvas)" strokeWidth={4} />
              <line x1={isSplit ? right : 0} x2={isSplit ? W : left} y1={x.at * G} y2={x.at * G}
                stroke={sigColor(sig[x.id])} strokeWidth={sig[x.id]?.v === 1 && !sig[x.id]?.u ? 2.3 : 1.8} />
              <Upright rot={rot} cx={W / 2} cy={x.at * G}>
                <text x={W / 2} y={x.at * G} className="pin-label tiny" textAnchor="middle" dominantBaseline="central">{x.label}</text>
              </Upright>
            </g>
          ))}
          <line data-breakout-bus-socket="" x1={isSplit ? 0 : right - 1} x2={isSplit ? left + 1 : W}
            y1={G} y2={G} stroke="var(--canvas)" strokeWidth={6} />
          <line x1={isSplit ? 0 : right} x2={isSplit ? left : W} y1={G} y2={G} stroke="var(--sig-bus)" strokeWidth={busAppearance(Number(props.bits ?? 4)).stroke} />
        </g>
      );
    }
    case "tag-send":
    case "tag-recv": {
      // a flag in its name's colour: tags with the same name share a colour, so pairs are obvious
      const send = part.kind === "tag-send";
      const hue = tagHue(part.label ?? "");
      const tip = H / 2;
      const d = send ? `M3 0 H${W - tip} L${W} ${H / 2} L${W - tip} ${H} H3 Q0 ${H} 0 ${H - 3} V3 Q0 0 3 0 Z` : `M0 0 H${W - 3} Q${W} 0 ${W} 3 V${H - 3} Q${W} ${H} ${W - 3} ${H} H0 L${tip} ${H / 2} Z`;
      return (
        <g>
          <Token d={d} hue={hue} rot={rot} selected={selected} factory={p.factory} />
          <Upright rot={rot} cx={cx} cy={cy}>
            <text x={send ? cx - 2 : cx + 2} y={cy + 0.5} textAnchor="middle" dominantBaseline="central" className="tag-name" fill={mixHex(hue, "#ffffff", 0.35)}>
              {part.label || "?"}
            </text>
          </Upright>
        </g>
      );
    }
    case "mux":
    case "demux": {
      // the textbook trapezoid: wide side faces the many wires
      const inset = Math.min(9, H * 0.2);
      const d = part.kind === "mux" ? `M0 0 L${W} ${inset} L${W} ${H - inset} L0 ${H} Z` : `M0 ${inset} L${W} 0 L${W} ${H} L0 ${H - inset} Z`;
      const hue = BLOCK_HUE[part.kind]!;
      return (
        <g>
          <Token d={d} hue={hue} rot={rot} selected={selected} factory={p.factory} />
          <PinLabels pins={pins} W={W} H={H} rot={rot} />
        </g>
      );
    }
    default: {
      const isChip = part.kind === "chip";
      const title = isChip ? chipCaption(p.chip?.name ?? "CHIP", p.chip?.glyph, W, H, rot, pins) : (TITLES[part.kind] ?? part.kind.toUpperCase());
      const hue = isChip ? p.chip?.color : BLOCK_HUE[part.kind];
      const stored = (part.kind === "reg" || part.kind === "counter") && out ? formatValue(out.v, out.u, out.w, out.w > 4 ? "hex" : "dec") : null;
      const symbol = title !== null && (isChip ? chipCaptionIsSymbol(title) : title.length <= 2);
      return (
        <BoxBody W={W} H={H} selected={selected} accent={hue} factory={p.factory} rot={rot}>
          <Upright rot={rot} cx={cx} cy={cy}>
            {title && <text x={cx} y={stored !== null ? cy - (part.kind === "counter" ? 15 : 5) : cy + 0.5} textAnchor="middle" dominantBaseline="central" className={`${symbol ? "part-symbol" : "part-title"}${stored !== null ? " forge-layout-font-size" : ""}`} style={stored !== null ? ({ "--forge-layout-font-size": layoutLength(Math.min(8.5, (W - 18) / (title.length * .6))) } as CSSProperties) : undefined} fill={isHex(hue) ? hue : undefined} data-chip-caption={isChip ? p.chip?.name : undefined} aria-label={isChip ? p.chip?.name : undefined}>
              {title}
            </text>}
            {stored !== null && (
              <text x={cx} y={cy + (part.kind === "counter" ? -1 : 7)} textAnchor="middle" dominantBaseline="central" className="mono-small forge-layout-font-size" style={({ "--forge-layout-font-size": layoutLength(Math.min(9, (W - 8) / (stored.length * .6))) } as CSSProperties)} fill={out?.u ? "var(--sig-x)" : "var(--text)"}>
                {stored}
              </text>
            )}
          </Upright>
          <PinLabels pins={pins} W={W} H={H} rot={rot} />
        </BoxBody>
      );
    }
  }
}

export const RGB = ["#05060a", "#3b82f6", "#22c55e", "#22d3ee", "#ef4444", "#d946ef", "#facc15", "#f8fafc"];

export const TITLES: Record<string, string> = {
  decoder: "DEC",
  add: "+",
  cmp: "=?",
  dff: "D",
  reg: "REG",
  counter: "Counter",
  ram: "RAM",
  rom: "ROM",
};

/** Tags get a colour from their name, so a Send and its Receives always match. */
const TAG_HUES = ["#7aa2f7", "#e0af68", "#bb9af7", "#73daca", "#f7768e", "#ff9e64", "#7dcfff", "#c3e88d"];
export function tagHue(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TAG_HUES[h % TAG_HUES.length]!;
}

/** Block families: arithmetic (warm), memory (cool), routing (slate). */
export const BLOCK_HUE: Record<string, string> = {
  add: "#ff9e64",
  cmp: "#ff9e64",
  dff: "#7dcfff",
  reg: "#7dcfff",
  counter: "#7dcfff",
  ram: "#7dcfff",
  rom: "#7dcfff",
  decoder: "#9aa5ce",
  mux: "#9aa5ce",
  demux: "#9aa5ce",
  split: "#9aa5ce",
  merge: "#9aa5ce",
};

export const PartBody = memo(
  PartBodyImpl,
  (a, b) =>
    a.part === b.part &&
    a.sigKey === b.sigKey &&
    a.selected === b.selected &&
    a.input === b.input &&
    a.inputDriven === b.inputDriven &&
    a.fbVer === b.fbVer &&
    a.locale === b.locale &&
    a.detail === b.detail &&
    a.factory === b.factory &&
    a.preview === b.preview &&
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
        <stop offset="0" stopColor="var(--forge-paint-white)" stopOpacity="0.07" />
        <stop offset="0.5" stopColor="var(--forge-paint-white)" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="cv-mach-sheen" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="var(--forge-paint-white)" stopOpacity="0.16" />
        <stop offset="0.45" stopColor="var(--forge-paint-white)" stopOpacity="0.03" />
        <stop offset="1" stopColor="var(--forge-paint-black)" stopOpacity="0.14" />
      </linearGradient>
      {(
        [
          [0, 0, 0, 1],
          [0, 0, 1, 0],
          [0, 1, 0, 0],
          [1, 0, 0, 0],
        ] as const
      ).map(([x1, y1, x2, y2], i) => (
        <linearGradient key={i} id={`token-rim-${i}`} x1={x1} y1={y1} x2={x2} y2={y2}>
          <stop offset="0" stopColor="var(--forge-paint-white)" stopOpacity="0.38" />
          <stop offset="0.4" stopColor="var(--forge-paint-white)" stopOpacity="0" />
        </linearGradient>
      ))}
      <radialGradient id="cv-lamp">
        <stop offset="0" stopColor="var(--sig-high)" stopOpacity="0.75" />
        <stop offset="1" stopColor="var(--sig-high)" stopOpacity="0" />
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
  return GATE_HUE[kind] ?? BLOCK_HUE[kind] ?? IO_HUE[kind] ?? "#94a3b8";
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
  const round = kind === "led" ? Math.min(W, H) * 0.23 : kind === "switch" ? H / 2 : 4;
  if (factory) {
    const h = isHex(hue) ? hue : "#94a3b8";
    return (
      <g className="">
        <rect x={0.5} y={6} width={W - 1} height={H - 1} rx={round} fill={mixHex(h, "#05070b", 0.65)} />
        <rect x={0.5} y={0.5} width={W - 1} height={H - 1} rx={round} fill={lit ? mixHex(h, "#ffffff", 0.15) : mixHex(h, "#0d1119", 0.45)} stroke={selected ? "var(--accent-2)" : lit ? "#eafff5" : "none"} strokeWidth={selected ? 5 : 2.5} />
        {showGlyph && glyph && (
          <text x={W / 2} y={H / 2} textAnchor="middle" dominantBaseline="central" className={`cv-lod-glyph${(true) && (Math.min(H * 0.45, (W / Math.max(2, glyph.length)) * 1.3)) != null ? " forge-layout-font-size" : ''}`} style={({ "--forge-layout-font-size": layoutLength(Math.min(H * 0.45, (W / Math.max(2, glyph.length)) * 1.3)) } as CSSProperties)}>
            {glyph}
          </text>
        )}
      </g>
    );
  }
  return (
    <g className="">
      <rect x={0.5} y={0.5} width={W - 1} height={H - 1} rx={round} fill={hexA(hue.startsWith("#") && hue.length === 7 ? hue : "#94a3b8", lit ? 0.85 : 0.28)} stroke={selected ? "var(--accent)" : hue} strokeWidth={selected ? 4 : 2} />
      {showGlyph && glyph && (
        <text x={W / 2} y={H / 2} textAnchor="middle" dominantBaseline="central" className={`cv-lod-glyph${(true) && (Math.min(H * 0.45, (W / Math.max(2, glyph.length)) * 1.3)) != null ? " forge-layout-font-size" : ''}`} style={({ "--forge-layout-font-size": layoutLength(Math.min(H * 0.45, (W / Math.max(2, glyph.length)) * 1.3)) } as CSSProperties)}>
          {glyph}
        </text>
      )}
    </g>
  );
});
