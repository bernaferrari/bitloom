import {boardPackage} from "./boardPackage";
import { screenArea } from "../model/screen";
import { ConstantBank } from "./ConstantBank";
import { ChipDisplay, ChipFace, RegisterBank } from "./ChipFace";
import type { Circuit } from "../model/types";
import { WIRE_STROKE, busAppearance, leadToken } from "./busAppearance";
import { layoutLength } from "../layoutStyle";
import type { CSSProperties } from "react";
import { memo, useContext } from "react";
import { G, type Part, type Project, type Rot } from "../model/types";
import { ownDelayTau, formatPs, TAU_PS } from "../sim/timing";
import type { PinSpec } from "../model/library";
import { LED_DEFAULT, mask, negatedInput } from "../model/library";
import { chipCaption, chipCaptionIsSymbol, packageMark, packagePrint } from "./chipCaption";
import { decodeWord } from "./word";
import { drivenInputDisplay, numberStepperBounds } from "./inputControls";
import { lightAppearance } from "./lightAppearance";
import { rotateSide } from "../model/geometry";
import "./clearBoard.css";
import "./partMotion.css";

import {wordText} from "./wordSignal";
import {iOps,rOps} from "../game/mipsCodes";
import {busFields} from "../model/datapath";
export interface Sig {
  high?:number;highU?:number;z?:number;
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
  chip?: { design?:Circuit["design"]; face?:Circuit["face"]; name: string; color: string; glyph?: string; cost?: string };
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
  if (fmt === "ascii" || fmt === "base64" || fmt === "octal") {
    const word = decodeWord(v, u, w);
    return word.known ? word[fmt] : "X";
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
  const r = Math.min(H / 2, W * 0.6);
  return `M2 0 H${W - r} A${r} ${H / 2} 0 0 1 ${W - r} ${H} H2 Q0 ${H} 0 ${H - 2} V2 Q0 0 2 0 Z`;
}

// Soft corners with horizontal tangents at the shoulders. The nose is
// symmetric about the output pin and touches the wire exactly at W.
function orPath(W: number, H: number, inset = 0) {
  const mid = H / 2;
  const back = inset + 1;
  const shoulder = inset + (W - inset) * 0.46;
  const front = W - (W - inset) * 0.19;
  const tip = (W - front) * 1.5 / (2 * (mid - H * 0.12) - 1.5);
  return [
    `M${back + 1.6} 0`,
    `C${shoulder} 0 ${front} ${H * 0.12} ${W - tip} ${mid - 1.5}`,
    `Q${W + tip} ${mid} ${W - tip} ${mid + 1.5}`,
    `C${front} ${H * 0.88} ${shoulder} ${H} ${back + 1.6} ${H}`,
    `Q${back - 1} ${H} ${back} ${H - 2}`,
    `Q${back + W * 0.21} ${mid} ${back} 2`,
    `Q${back - 1} 0 ${back + 1.6} 0 Z`,
  ].join(" ");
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

/* ---------- Workshop: parts sit on the floor like tiles ---------- */

/** How far the soft tile shadow drops, in world px. */
export const MACHINE_DEPTH = 2.5;

/** Workshop footprint shadow. Every part now draws its own thickness (see Token), so there is none. */
export function machineRound(_kind: string, _W: number, _H: number): number | null {
  return null;
}

/** One soft shadow under a workshop tile — depth without a second outline. */
export const MachineBase = memo(function MachineBase({ W, H, round }: { W: number; H: number; round: number; hue?: string }) {
  return <rect x={0.5} y={MACHINE_DEPTH} width={W - 1} height={H} rx={round} fill="var(--forge-paint-depth)" pointerEvents="none" />;
});

/* ---------- Shared drawing rules: one outline weight, one selection colour ---------- */

/** Thickness of a workshop piece, in world px. The side band always points down the screen. */
export const DEPTH = 3;
/** Every part outline on the board: one hairline-precise weight (DESIGN-SYSTEM.md, Precision: 1.25–1.5 px). */
const STROKE = 1.25;
const outline = (selected?: boolean) => (selected ? "var(--accent)" : "var(--part-stroke)");
const outlineWidth = (selected?: boolean) => (selected ? 1.5 : STROKE);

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

/** Workshop thickness: a soft contact shadow and a light side band under the top face. */
function Depth({ d, rot, side = "#c9c2b1" }: { d: string; rot: Rot; side?: string }) {
  const [ox, oy] = depthOffset(rot, DEPTH);
  return (
    <g pointerEvents="none">
      <path d={d} transform={`translate(${ox * 1.9} ${oy * 1.9})`} fill="var(--forge-paint-shadow)" />
      <path d={d} transform={`translate(${ox} ${oy})`} fill={side} />
    </g>
  );
}

/**
 * A part body. On the board: white, one dark outline (accent when selected), an optional faint tint.
 * In the workshop: the same white piece lifted on a light side band, tinted by its family.
 */
function Token({ d, hue, rot, selected, factory, tint = 0 }: { d: string; hue: string; rot: Rot; on?: boolean; selected?: boolean; factory?: boolean; quiet?: boolean; tint?: number }) {
  const h = isHex(hue) ? hue : "#94a3b8";
  if (!factory)
    return (
      <>
        <path d={d} fill="var(--part-bg)" />
        <path d={d} fill={tint ? (isHex(hue) ? hexA(h, tint) : `color-mix(in srgb, ${hue} ${Math.round(tint * 100)}%, transparent)`) : "none"} stroke={outline(selected)} strokeWidth={outlineWidth(selected)} strokeLinejoin="round" className="cs-outline" />
      </>
    );
  return (
    <>
      <Depth d={d} rot={rot} side={mixHex(h, "#b9b2a2", 0.72)} />
      <path d={d} fill={mixHex(h, "#ffffff", 0.84)} stroke={selected ? "var(--accent)" : "var(--part-stroke)"} strokeWidth={selected ? 2 : STROKE} strokeLinejoin="round" className="forge-layout-transition-fill-120ms" />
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

/** Plain words under blocks, like the gates' "both" / "either": what the block does. */
const BLOCK_WORDS: Record<string, Record<string, string>> = {
  en: { add: "adds", cmp: "compares", dff: "remembers", reg: "stores", counter: "counts", mux: "picks one", demux: "sends to one", decoder: "picks a line", ram: "memory", rom: "lookup table" },
  pt: { add: "soma", cmp: "compara", dff: "lembra", reg: "guarda", counter: "conta", mux: "escolhe um", demux: "envia a um", decoder: "ativa uma linha", ram: "memória", rom: "tabela" },
  fr: { add: "additionne", cmp: "compare", dff: "mémorise", reg: "stocke", counter: "compte", mux: "choisit un", demux: "envoie vers un", decoder: "choisit une ligne", ram: "mémoire", rom: "table" },
  hi: { add: "जोड़ता है", cmp: "तुलना करता है", dff: "याद रखता है", reg: "सहेजता है", counter: "गिनता है", mux: "एक चुनता है", demux: "एक को भेजता है", decoder: "एक लाइन चुनता है", ram: "मेमोरी", rom: "तालिका" },
  "zh-TW": { add: "相加", cmp: "比較", dff: "記住", reg: "儲存", counter: "計數", mux: "選一個", demux: "送往一個", decoder: "選一條線", ram: "記憶體", rom: "查表" },
  "zh-CN": { add: "相加", cmp: "比较", dff: "记住", reg: "存储", counter: "计数", mux: "选一个", demux: "送往一个", decoder: "选一条线", ram: "内存", rom: "查表" },
};
export const blockWord = (kind: string, locale: string) => (BLOCK_WORDS[locale] ?? BLOCK_WORDS.en)![kind] ?? "";
const NO_CIRCUITS: Project = { id: "", name: "", main: "", circuits: {}, updatedAt: 0 };
/** "adds · 46 ps": what a block does and what it costs in time (memory changes on a tick instead). */
function blockCaption(kind: string, locale: string) {
  const word = blockWord(kind, locale);
  const own = ownDelayTau({ id: "", kind, x: 0, y: 0, rot: 0, props: {} }, 1, NO_CIRCUITS);
  const cost = own.role === "block" && own.tau > 0 ? formatPs(own.tau * TAU_PS) : "";
  return [word, cost].filter(Boolean).join(" · ");
}

/** The plain word under a part (or above it when pins leave from its bottom edge). */
function Caption({ text, W, H, rot, above = false }: { text: string; W: number; H: number; rot: Rot; above?: boolean }) {
  if (!text) return null;
  const y = above ? -6.5 : H + 7;
  return (
    <Upright rot={rot} cx={W / 2} cy={y}>
      <text x={W / 2} y={y} className="cs-gate-caption" textAnchor="middle" dominantBaseline="central">
        {text}
      </text>
    </Upright>
  );
}

/**
 * A gate: the standard shape in its family colour, one short name, nothing else.
 * Its output wire carries the lit state; the body only warms slightly when the output is 1.
 */
function GateBody({ kind, W, H, selected, on, factory, bits, rot, locale, preview }: { kind: string; W: number; H: number; selected?: boolean; on: boolean; factory?: boolean; bits: number; rot: Rot; locale?: string; preview?: boolean }) {
  if (!factory) return <ClearGate kind={kind} W={W} H={H} selected={selected} bits={bits} rot={rot} locale={locale} preview={preview} />;
  const hue = GATE_HUE[kind] ?? "#a9b1d6";
  const { d, bw, bubble, r } = gateGeom(kind, W, H);
  const stroke = selected ? "var(--accent)" : "var(--part-stroke)";
  const named = kind !== "not" && kind !== "buf" && W >= 30;
  const tx = kind === "xor" || kind === "xnor" ? bw * 0.47 : bw * 0.42;
  const xorBack = `M0 0 Q${W * 0.24} ${H / 2} 0 ${H}`;
  return (
    <g className={`gate${on ? " on" : ""}`}>
      {(kind === "xor" || kind === "xnor") && (
        <>
          <Depth d={`${xorBack} L-1.6 ${H} Q${W * 0.24 - 1.6} ${H / 2} -1.6 0 Z`} rot={rot} side={mixHex(hue, "#b9b2a2", 0.72)} />
          <path d={xorBack} fill="none" stroke={stroke} strokeWidth={STROKE} strokeLinecap="round" />
        </>
      )}
      <Token d={d} hue={hue} rot={rot} on={on} selected={selected} factory={factory} />
      {bubble && <Token d={circ(bw + r + 0.5, H / 2, r)} hue={hue} rot={rot} on={on} selected={selected} factory={factory} />}
      {named && (
        <Upright rot={rot} cx={tx} cy={H / 2}>
          <text x={tx} y={H / 2 + 0.5} className="gate-name" textAnchor="middle" dominantBaseline="central" fill="var(--gate-ink)">
            {kind.toUpperCase()}
            {bits > 1 ? <tspan className="gate-bits">{bits}</tspan> : null}
          </text>
        </Upright>
      )}
    </g>
  );
}

// The outline is the terminal. Keep the face independent of signal state.
function ClearGate({ kind, W, H, selected, bits, rot, locale, preview }: { kind: string; W: number; H: number; selected?: boolean; bits: number; rot: Rot; locale?: string; preview?: boolean }) {
  const { d, bw, bubble, r } = gateGeom(kind, W, H);
  const stroke = outline(selected);
  const width = outlineWidth(selected);
  const named = kind !== "not" && kind !== "buf" && W >= 30;
  const xor = kind === "xor" || kind === "xnor";
  const tx = kind === "and" || kind === "nand" ? bw * 0.45 : bw * 0.49 + (xor ? 2.5 : 0);
  return (
    <g className="cs-gate" data-symbol={kind} data-short-name={bits === 1 && kind.length <= 3 && bw >= 40 || undefined}>
      {xor && <path d={`M0 1 Q${bw * 0.21} ${H / 2} 0 ${H - 1}`} fill="none" stroke={stroke} strokeWidth={width} strokeLinecap="round" className="cs-outline" />}
      <path d={d} fill="var(--gate-fill)" stroke={stroke} strokeWidth={width} strokeLinejoin="round" className="cs-outline" data-gate-face="" />
      {bubble && <path d={circ(bw + r + 0.5, H / 2, r)} fill="var(--gate-fill)" stroke={stroke} strokeWidth={width} className="cs-outline" />}
      {named && (
        <Upright rot={rot} cx={tx} cy={H / 2}>
          <text x={tx} y={H / 2} className="gate-name" textAnchor="middle" dominantBaseline="central" fill="var(--gate-ink)">
            {kind.toUpperCase()}
            {bits > 1 ? <tspan className="gate-bits">{bits}</tspan> : null}
          </text>
        </Upright>
      )}
      {!preview && <Caption text={friendlyName(kind, locale ?? "en")} W={W} H={H} rot={rot} />}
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

/** Real LED segments on dark glass: lit ones in their colour, dark ones barely visible. */
function Segments({ on, color, x, y, s }: { on: boolean[]; color: string; x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) skewX(-6)`}>
      {SEG_PATHS.map((d, i) => (
        <path
          key={i}
          d={d}
          fill={on[i] ? color : "var(--seg-off)"}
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

/** Pin names written just inside the body edge; a clock input gets the standard triangle instead. */
function PinLabels({ pins, W, H, rot, ink }: { pins: PinSpec[]; W: number; H: number; rot: Rot; ink?: string }) {
  return (
    <>
      {pins
        .filter((p) => p.label || p.clock)
        .map((p) => {
          const x = p.side === "l" ? 4 : p.side === "r" ? W - 4 : p.at * G;
          const y = p.side === "t" ? 7 : p.side === "b" ? H - 6 : p.at * G;
          if (p.clock && p.side === "r")
            return <path key={p.id} d={`M${W} ${y - 4} L${W - 6} ${y} L${W} ${y + 4}`} fill="none" stroke="var(--part-stroke)" strokeWidth={1.2} strokeLinejoin="round" />;
          if (p.clock && p.side === "l")
            return <path key={p.id} d={`M0 ${y - 4} L6 ${y} L0 ${y + 4}`} fill="none" stroke="var(--part-stroke)" strokeWidth={1.2} strokeLinejoin="round" />;
          const side = rotateSide(p.side, rot);
          const anchor = side === "l" ? "start" : side === "r" ? "end" : "middle";
          return (
            <Upright key={p.id} rot={rot} cx={x} cy={y}>
              <text x={x} y={y} className="pin-label" textAnchor={anchor} dominantBaseline="central" fill={ink}>
                {p.label}
              </text>
            </Upright>
          );
        })}
    </>
  );
}

/** A block (adder, register, display…): a white rounded body with one outline. */
function BoxBody({ W, H, selected, accent, factory, rot, tint = 0, children }: { W: number; H: number; selected?: boolean; accent?: string; factory?: boolean; rot: Rot; tint?: number; children?: React.ReactNode }) {
  const hue = isHex(accent) ? accent : "#5b6478";
  return (
    <g>
      <Token d={rr(0, 0, W, H, 4)} hue={hue} rot={rot} selected={selected} factory={factory} tint={tint} />
      {children}
    </g>
  );
}

/**
 * An integrated circuit package: a white body with the orientation notch on its top edge and a
 * pin-1 dot in the chip's own colour. Its pin names are written inside, its name in the middle.
 */
function ChipBody({ W, H, selected, color, factory, rot }: { W: number; H: number; selected?: boolean; color?: string; factory?: boolean; rot: Rot }) {
  const hue = isHex(color) ? color : "#7c5cff";
  const n = Math.min(4, W / 6);
  const notch = `M${W / 2 - n} 0 A${n} ${n} 0 0 0 ${W / 2 + n} 0`;
  return (
    <g data-chip-package="">
      {factory?<Token d={rr(0, 0, W, H, 3)} hue={hue} rot={rot} selected={selected} factory={factory} tint={0.08} />:<g data-chip-skin="">
        <rect width={W} height={H} rx={6} y={1.5} fill={hue}/>
        <rect width={W} height={H} rx={6} fill="var(--panel)" />
        <rect width={W} height={H} rx={6} stroke={selected?"var(--accent)":hue} strokeWidth={1.1} strokeOpacity=".8" fill={hue} fillOpacity=".07"/>
        <path d={"M"+(W/2-8)+" 0h16l-2 3h-12Z"} fill={hue}/>
        <rect x={W/2-11} y={H/2-9} width={22} height={18} rx={5} fill={hue} fillOpacity=".12"/>
      </g>}
      {factory&&<path d={notch} fill="var(--canvas)" stroke={outline(selected)} strokeWidth={outlineWidth(selected)} className="cs-outline" />}
      <circle cx={5.5} cy={4.6} r={1.7} fill={hue} pointerEvents="none" />
    </g>
  );
}

/** A dark display window set into a white bezel (real displays are dark glass). */
function Glass({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return <rect x={x} y={y} width={w} height={h} rx={2.5} fill="var(--lcd-bg)" stroke="var(--lcd-rim)" strokeWidth={1} />;
}

/** Room for an input inversion circle, in schematic px. */
const NEGATE_ROOM = 7;

function PartBodyImpl(p: BodyProps) {
  const { part, props, w, h, pins, sig, selected } = p;
  const W = w * G;
  const H = h * G;
  const rot = part.rot;
  const cx = W / 2;
  const cy = H / 2;
  const out = sig.o ?? sig.q;
  const locale = p.locale ?? "en";

  if (p.inputDriven && ["switch", "button", "number"].includes(part.kind)) {
    // A chip's boundary input fed from outside: no control to touch, just the value it receives, in mono.
    const display = drivenInputDisplay(out, part.kind === "number" ? Number(props.bits ?? 4) : 1);
    return <g data-driven-input={display.binary}>
      <rect x={.5} y={.5} width={W-1} height={H-1} rx={4} fill="var(--panel)" stroke={selected?"var(--accent)":"var(--line-2)"} strokeWidth={1.4}/>
      <path d={"M"+(W-6)+" 5 V"+(H-5)} stroke={sigColor(out)} strokeWidth={2.8} strokeLinecap="round"/>
      <Upright rot={rot} cx={cx} cy={cy}><text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" textLength={display.text.length>6 ? Math.min(display.text.length*7,W-19) : undefined} lengthAdjust="spacingAndGlyphs" className="mono-value" fill={display.tone === "unknown" ? "var(--sig-x-text)" : display.tone === "high" ? "var(--sig-high-text)" : display.tone === "bus" ? "var(--sig-bus)" : "var(--text-3)"}>{display.text}</text></Upright>
    </g>;
  }

  if (GATE_SHAPES.has(part.kind)) {
    const bits = Number(props.bits ?? 1);
    const on = !!out && !out.u && out.v !== 0;
    const stroke = busAppearance(bits).stroke;
    const leadWidth = p.factory ? stroke * (bits <= 1 ? 0.55 : 1) : bits > 1 ? `var(${leadToken(bits)}, ${stroke})` : stroke;
    const leadEnd = part.kind === "not" || part.kind === "buf" ? 3 : Math.min(W / 2 + 2, 22);
    const negated = pins.filter((x) => x.dir === "in" && /^i\d+$/.test(x.id) && negatedInput(props.negate, Number(x.id.slice(1))) && part.kind !== "not" && part.kind !== "buf");
    return (
      <g>
        {pins
          .filter((x) => x.dir === "in")
          .map((x) => (
            <line
              key={x.id}
              x1={-0.5} y1={x.at * G} x2={leadEnd} y2={x.at * G}
              stroke={sigColor(sig[x.id])}
              strokeWidth={leadWidth}
              strokeLinecap="butt"
              className={!p.factory && bits <= 1 ? "cs-wire-stub" : undefined}
            />
          ))}
        {negated.length ? (
          // Negated inputs: the body steps right to make room for an inversion circle on each such input.
          <g transform={`translate(${NEGATE_ROOM} 0)`}>
            <GateBody kind={part.kind} W={W - NEGATE_ROOM} H={H} selected={selected} on={on} factory={p.factory} bits={bits} rot={rot} locale={locale} preview={p.preview} />
          </g>
        ) : (
          <GateBody kind={part.kind} W={W} H={H} selected={selected} on={on} factory={p.factory} bits={bits} rot={rot} locale={locale} preview={p.preview} />
        )}
        {negated.map((x) => (
          <circle key={x.id} data-negated-input={x.id} cx={NEGATE_ROOM / 2 + 0.5} cy={x.at * G} r={NEGATE_ROOM / 2 - 0.5} fill="var(--gate-fill)" stroke={outline(selected)} strokeWidth={outlineWidth(selected)} className="cs-outline" />
        ))}
      </g>
    );
  }

  switch (part.kind) {
    case "switch": {
      // Keep the value on the moving thumb and join the track to its output terminal.
      const on = (p.input ?? 0) === 1;
      const body = { x: 0.75, y: 1, w: W - 5.75, h: H - 2 };
      const block = body.h - 5;
      const travel = body.w - block - 5;
      const vx = body.x + 2.5 + block / 2;
      return (
        <g className="interactive" data-switch-state={on ? "on" : "off"}>
          <path d={`M${body.x + body.w} ${cy}H${W}`} stroke={on ? "var(--sig-high)" : "var(--sig-low)"} strokeWidth={WIRE_STROKE} fill="none" className="cs-wire-stub" />
          {p.factory && <Depth d={rr(body.x, body.y, body.w, body.h, 3)} rot={rot} />}
          <rect x={body.x} y={body.y} width={body.w} height={body.h} rx={3} fill={on ? "var(--switch-on-bg)" : "var(--switch-off-bg)"} stroke={selected ? "var(--accent)" : on ? "var(--btn-rim-on)" : "var(--part-stroke)"} strokeWidth={outlineWidth(selected)} className="cs-switch-track cs-outline" />
          {!p.factory && (
            <rect data-track-finish="" x={body.x + 0.35} y={body.y + 0.35} width={body.w - 0.7} height={body.h - 0.7} rx={body.h / 2} fill="url(#cv-inset) none" pointerEvents="none" />
          )}
          {/* The block travels to its detent in ~90 ms: a real toggle snaps, it does not drift or bounce. */}
          <g className="cs-switch-knob forge-layout-transform" style={({ "--forge-layout-transform": `translateX(${on ? travel : 0}px)` } as CSSProperties)}>
            <rect x={body.x + 2.5} y={body.y + 2.5} width={block} height={block} rx={1.5} fill={on ? "var(--knob-on)" : "var(--knob)"} stroke="var(--knob-rim)" strokeWidth={0.75} />
            <Upright rot={rot} cx={vx} cy={cy}>
              <text x={vx} y={cy + 0.5} className="switch-text" textAnchor="middle" dominantBaseline="central" fill={on ? "var(--sig-high-text)" : "var(--switch-off-ink)"}>
                {on ? "1" : "0"}
              </text>
            </Upright>
          </g>
        </g>
      );
    }
    case "button": {
      // A momentary push key, the same size as a switch: pressed, the cap sinks a hair and fills green.
      const on = (p.input ?? 0) === 1;
      const body = { x: 0.75, y: 1, w: W - 15, h: H - 2.8 };
      const vx = (body.x + body.w + W) / 2 - 0.5;
      return (
        <g className="interactive" data-button-state={on ? "down" : "up"}>
          {p.factory && <Depth d={rr(body.x, body.y, body.w, body.h, 3)} rot={rot} />}
          <rect x={body.x} y={body.y + 0.8} width={body.w} height={body.h} rx={3} fill="var(--btn-skirt)" />
          {/* The cap travels down 0.8 px onto its skirt (60 ms) and springs back up a little slower. */}
          <g className="cs-button-cap">
            <rect x={body.x} y={body.y} width={body.w} height={body.h} rx={3} fill={on ? "var(--sig-high)" : "var(--btn-cap)"} stroke={selected ? "var(--accent)" : on ? "var(--btn-rim-on)" : "var(--part-stroke)"} strokeWidth={outlineWidth(selected)} className="cs-button-cap-face cs-outline" />
            <rect x={body.x + body.w / 2 - 4} y={body.y + body.h / 2 - 0.6} width={8} height={1.2} rx={0.6} fill={on ? "var(--sig-high-ink)" : "var(--btn-rim)"} />
          </g>
          <Upright rot={rot} cx={vx} cy={cy}>
            <text x={vx} y={cy + 0.5} className="switch-text" textAnchor="middle" dominantBaseline="central" fill={on ? "var(--sig-high-text)" : "var(--switch-off-ink)"}>
              {on ? "1" : "0"}
            </text>
          </Upright>
        </g>
      );
    }
    case "number": {
      // A number input: the value in mono on a quiet field, and a rocker split into ▲ (upper half) and ▼
      // (lower half) on the stepper's click zones.
      const v = p.input ?? 0;
      const bits = Number(props.bits ?? 4);
      const stepper = numberStepperBounds(W, H);
      const mx = stepper.x + stepper.width / 2;
      const win = { x: 3.5, y: 3.5, w: stepper.x - 6, h: H - 7 };
      const key = { x: stepper.x + 1, w: stepper.width - 2, h: cy - 4.5 };
      return (
        <BoxBody W={W} H={H} selected={selected} factory={p.factory} rot={rot}>
          <Upright rot={rot} cx={cx} cy={cy}>
            <text textLength={bits>16 ? Math.min((2+Math.ceil(bits/4))*7,win.w-8) : undefined} lengthAdjust="spacingAndGlyphs" x={rot === 2 ? W - win.x - 4 : win.x + win.w - 4} y={cy + 0.5} className="mono-value" textAnchor="end" dominantBaseline="central" fill={bits > 1 ? "var(--sig-bus)" : v ? "var(--sig-high-text)" : "var(--text)"}>
              {bits>32 && sig.o ? wordText(sig.o,bits) : formatValue(v, 0, bits, bits > 4 ? "hex" : "dec")}
            </text>
          </Upright>
          <g>
            <rect x={key.x} y={3.5} width={key.w} height={key.h - 0.5} rx={1.5} fill="var(--btn-cap)" stroke="var(--btn-rim)" strokeWidth={0.6} pointerEvents="none" />
            <rect x={key.x} y={cy + 1.5} width={key.w} height={key.h - 0.5} rx={1.5} fill="var(--btn-cap)" stroke="var(--btn-rim)" strokeWidth={0.6} pointerEvents="none" />
            <rect className="num-up cs-number-step-zone" data-number-step="1" x={stepper.x} y={stepper.y} width={stepper.width} height={cy - stepper.y} />
            <rect className="num-down cs-number-step-zone" data-number-step="-1" x={stepper.x} y={cy} width={stepper.width} height={cy - stepper.y} />
            <path d={`M${mx - 2.5} ${cy - 3.5} l2.5 -2.5 l2.5 2.5`} stroke="var(--text-2)" fill="none" strokeWidth={1.1} strokeLinecap="round" strokeLinejoin="round" pointerEvents="none" />
            <path d={`M${mx - 2.5} ${cy + 3.5} l2.5 2.5 l2.5 -2.5`} stroke="var(--text-2)" fill="none" strokeWidth={1.1} strokeLinecap="round" strokeLinejoin="round" pointerEvents="none" />
          </g>
        </BoxBody>
      );
    }
    case "clock": {
      // A clock: a square wave in a housing; the wave is green while the clock is 1.
      const on = out?.v === 1 && !out.u;
      const x0 = (W - 22) / 2;
      return (
        <g className={`cv-clock${on ? " on" : ""}`} data-clock-state={on ? "high" : "low"}>
          <BoxBody W={W} H={H} selected={selected} factory={p.factory} rot={rot}>
            <path d={`M${x0} ${cy + 3.5} h5 v-7 h6 v7 h6 v-7 h5`} fill="none" stroke={on ? "var(--sig-high)" : "var(--text-2)"} strokeWidth={1.25} strokeLinejoin="round" strokeLinecap="round" className="forge-layout-transition-stroke-120ms" />
          </BoxBody>
        </g>
      );
    }
    case "const": {
      // A constant is the literal at the head of the wire. Keep its whole
      // footprint selectable even when only a single digit is printed.
      const bits = Number(props.bits ?? 1);
      const val = (Number(props.value ?? 1) & mask(bits)) >>> 0;
      if (props.display === "bank")
        return (
          <ConstantBank
            width={W}
            height={H}
            bits={bits}
            value={val}
            field={props.mipsField}
            selected={selected}
          />
        );
      const digits = bits <= 6 ? String(val) : val.toString(16).toUpperCase();
      const short = digits.length <= 2;
      const rows = digits.length > 4 ? [digits.slice(0, -4), digits.slice(-4)] : [digits];
      const horizontal = rot % 2 === 0;
      const x = horizontal ? (rot === 0 ? W - 6 : 6) : cx;
      const anchor = horizontal ? (rot === 0 ? "end" : "start") : "middle";
      return (
        <g data-const-value={val} data-short={short || undefined}>
          <rect
            width={W}
            height={H}
            rx={3}
            fill={selected ? "var(--accent)" : "transparent"}
            fillOpacity={0.08}
            stroke={selected ? "var(--accent)" : "none"}
            strokeWidth={1.3}
          />
          <Upright rot={rot} cx={cx} cy={cy}>
            {rows.map((row, i) => (
              <text
                key={i}
                x={x}
                y={cy + (i - (rows.length - 1) / 2) * 8}
                textAnchor={anchor}
                dominantBaseline="central"
                className="mono-small"
                fill={bits === 1 && val ? "var(--sig-high-text)" : "var(--text)"}
                textLength={row.length > 2 ? 16 : undefined}
                lengthAdjust="spacingAndGlyphs"
              >
                {row}
              </text>
            ))}
          </Upright>
        </g>
      );
    }
    case "led": {
      // A backlit keycap with a matte edge and a dashed rim for an unknown bit.
      const unplugged = !sig.i && !p.preview;
      const signal = sig.i;
      const custom = String(props.color ?? LED_DEFAULT);
      const light = lightAppearance(signal, custom);
      const high = light.state === "high";
      // The lens sits a hair right of centre so the pin's ring never touches it.
      const r = Math.min(H, W) / 2 - 2.5;
      const lx = W / 2 + 1.5;
      const fill = high ? light.lens : light.state === "unknown" ? "var(--bulb-x)" : "var(--bulb-off)";
      const rim = selected ? "var(--accent)" : light.state === "unknown" ? "var(--sig-x)" : high ? "var(--bulb-rim-on)" : `color-mix(in srgb, ${custom} 18%, var(--bulb-rim-off))`;
      return (
        <g data-light-state={unplugged ? "unplugged" : light.state}>
          {p.factory && <Depth d={circ(lx, cy, r)} rot={rot} />}
          {/* A short lead seats the conductor in the lens; the fade is presentation, not electrical timing. */}
          <path data-light-lead="" className="cs-wire-stub" d={`M0 ${cy} H${lx - r + 0.5}`} fill="none" stroke={signal ? sigColor(signal) : "var(--pin-idle)"} strokeWidth={1.8} strokeLinecap="round" />
          <rect x={lx-r-2} y={cy-r-2} width={2*r+4} height={2*r+4} rx={6} fill={custom} opacity={high ? 0.16 : 0} className="cs-bulb-halo" pointerEvents="none" />
          {!p.factory && <rect data-light-bezel="" x={lx-r-1} y={cy-r-.4} width={2*r+2} height={2*r+2.3} rx={5} fill="var(--plate-edge)" stroke="var(--plate-seam)" strokeWidth={0.5} pointerEvents="none" />}
          <rect data-light-lens="" x={lx-r} y={cy-r} width={2*r} height={2*r} rx={4} fill={fill} stroke={rim} strokeWidth={selected ? 1.5 : 1.25} strokeDasharray={light.state === "unknown" && !selected ? "2.4 2" : undefined} className="cs-bulb-lens cs-outline" />
          {!p.factory && (
            <Upright rot={rot} cx={lx} cy={cy}>
              <rect data-lens-finish="" x={lx-r+.5} y={cy-r+.5} width={2*r-1} height={2*r-1} rx={3.5} fill="url(#cv-lens-finish) none" pointerEvents="none" />
              <path data-lens-glint="" d={`M${lx - 5} ${cy - 2.5} q0 -3 3 -3 h5`} fill="none" stroke="var(--forge-paint-white)" strokeLinecap="round" strokeWidth={0.85} pointerEvents="none" />
            </Upright>
          )}
          <Upright rot={rot} cx={lx} cy={cy}>
            <text x={lx} y={cy + 0.5} textAnchor="middle" dominantBaseline="central" className="mono-small" fill={high ? light.ink : light.state === "unknown" ? "var(--sig-x-text)" : "var(--bulb-ink-off)"}>{unplugged ? "" : light.text}</text>
          </Upright>
        </g>
      );
    }
    case "probe": {
      // A probe: the value in mono on a quiet field, coloured like the wire it reads.
      const s = sig.i;
      const bits = Number(props.bits ?? 4);
      const text = s ? bits>32 || s.z ? wordText(s,bits,String(props.format)) : formatValue(s.v, s.u, bits, String(props.format ?? "dec")) : p.preview ? "42" : "—";
      const tone = !s ? "var(--text-3)" : s.u ? "var(--sig-x-text)" : bits > 1 ? "var(--sig-bus)" : s.v ? "var(--sig-high-text)" : "var(--text)";
      return (
        <g data-readout={props.size==="wide" ? "wide" : "compact"}>
          <rect x={.5} y={.5} width={W-1} height={H-1} rx={4} fill="var(--panel)" stroke={selected?"var(--accent)":"var(--line-2)"} strokeWidth={1.4}/>
          <path d={"M6 5 V"+(H-5)} stroke={tone} strokeWidth={2.8} strokeLinecap="round"/>
          <Upright rot={rot} cx={cx} cy={cy}>
            <text x={cx+(rot===2?-3:3)} y={cy} textAnchor="middle" dominantBaseline="central" xmlSpace="preserve" textLength={text.length>5 ? Math.min(text.length*7,W-15) : undefined} lengthAdjust="spacingAndGlyphs" className="mono-value" fill={tone}>
              {text}
            </text>
          </Upright>
        </g>
      );
    }
    case "screen": {
      const n = 1 << Number(props.res ?? 4);
      const rgb = props.color !== "mono";
      const { left: ox, top: oy, size: area } = screenArea(W,H);
      const px = area / n;
      const cells: React.ReactNode[] = [];
      const sample = p.preview && !p.fb ? previewPicture(n) : null;
      if (sample) for (let i = 0; i < n * n; i++) if (sample[i]) cells.push(<rect key={i} x={ox + (i % n) * px} y={oy + Math.floor(i / n) * px} width={px + 0.15} height={px + 0.15} fill={RGB[sample[i]! & 7]} />);
      if (p.fb) {
        for (let i = 0; i < n * n; i++) {
          const c = p.fb[i]!;
          if (!c) continue;
          cells.push(<rect key={i} x={ox + (i % n) * px} y={oy + Math.floor(i / n) * px} width={px + 0.15} height={px + 0.15} fill={rgb ? RGB[c & 7] : "var(--sig-high)"} />);
        }
      }
      return (
        <BoxBody W={W} H={H} selected={selected} factory={p.factory} rot={rot}>
          <Glass x={ox - 2} y={oy - 2} w={area + 4} h={area + 4} />
          <g>{cells}</g>
          <PinLabels pins={pins} W={W} H={H} rot={rot} />
        </BoxBody>
      );
    }
    case "seg7": {
      // A 7-segment module: a..g named in the bezel, red segments on dark glass.
      const col = String(props.color ?? "#ff5a5f");
      // In the parts bar a display shows a sample digit, so it reads as a display and not a dark tile.
      const on = p.preview ? hexSegments(2) : "abcdefg".split("").map((c) => sig[c]?.v === 1 && !sig[c]?.u);
      const gx = 13;
      return (
        <BoxBody W={W} H={H} selected={selected} factory={p.factory} rot={rot}>
          <Glass x={gx} y={5} w={W - gx - 4} h={H - 10} />
          <Segments on={on} color={col} x={gx + (W - gx - 4 - ((H - 22) / 18) * 10) / 2} y={11} s={(H - 22) / 18} />
          <PinLabels pins={pins} W={W} H={H} rot={rot} />
        </BoxBody>
      );
    }
    case "hex": {
      // A hex digit: amber segments on dark glass; the 4-bit input picks the digit.
      const col = String(props.color ?? "#ffb547");
      const s = sig.i;
      const on = p.preview ? hexSegments(0xa) : s && !s.u ? hexSegments(s.v) : Array(7).fill(false);
      const scale = (H - 22) / 18;
      return (
        <BoxBody W={W} H={H} selected={selected} factory={p.factory} rot={rot}>
          <Glass x={5} y={5} w={W - 10} h={H - 10} />
          <Segments on={on} color={col} x={(W - scale * 10) / 2} y={11} s={scale} />
        </BoxBody>
      );
    }
    case "fields": {
      const rows=busFields(props);
      return <g data-bus-fields="">
        <rect width={W} height={H} rx="5" fill="var(--panel)" stroke={selected?"var(--accent)":"var(--line-2)"} strokeWidth="1.5"/>
        <text x="10" y="23" fontWeight="650" fontSize="11" fill="var(--text)">Fields</text>
        <text x={W-10} y="23" textAnchor="end" fontSize="10" fill="var(--text-2)">{String(props.bits)} bits</text>
        {rows.map((f,i)=>{
          const s=sig[f.name], y=40+i*30;
          const op=sig.OP?.u ? undefined : sig.OP?.v;
          const meaning=!props.mips||!s||s.u||op===undefined ? undefined :
            f.name==="OP" ? op===0?"R-type":iOps[op] :
            f.name==="FN" ? op===0?rOps[s.v]:"immediate" :
            (f.name==="RD"||f.name==="SH") && op!==0 ? "immediate" :
            f.name==="SH" ? "shift "+s.v : s.v>=8 && s.v<=15?"$t"+(s.v-8):"$"+s.v;
          const number=s && !s.u&&!s.highU ? wordText(s,f.bits,f.bits<=10?"dec":"hex"):"X";
          return <g key={f.name} transform={"translate(0 "+y+")"}>
            <path d={"M7 "+(i===0?-10:-15)+"H"+(W-7)} stroke="var(--line)"/>
            <text x="10" y="4" fontSize="10" fill="var(--text-2)" fontFamily="monospace">{f.hi===f.lo?f.hi:f.hi+"…"+f.lo}</text>
            <text x="54" y="4" fontSize={Math.min(11,75/f.name.length)} fontWeight="600" fill="var(--text)">{f.name}</text>
            <text data-field-value="" x={W-9} y="4" textAnchor="end" fontSize={meaning||number.length<=9?11:Math.min(10,120/number.length)} fontFamily="monospace" fill="var(--sig-bus)">{s?meaning??number:""}</text>
          </g>
        })}
      </g>
    }
    case "split":
    case "merge": {
      // A bus fan: one blue cable comes in, a spine spreads it, and each bit leaves on its own labelled strand.
      const isSplit = part.kind === "split";
      const bits = pins.filter((x) => /^b\d+$/.test(x.id));
      const cable = busAppearance(Number(props.bits ?? 4)).stroke;
      const spine = isSplit ? 7 : W - 7;
      const top = G;
      const bottom = bits.length ? Math.max(...bits.map((x) => x.at * G)) : G;
      const busEnd = isSplit ? 0 : W;
      return (
        <g data-breakout={part.kind}>
          <rect data-breakout-housing="" x={0} y={top - 6} width={W} height={bottom - top + 12} rx={4} fill="var(--part-bg)" fillOpacity={0.001} stroke={selected ? "var(--accent)" : "none"} strokeWidth={selected ? 1.5 : 0} strokeDasharray={selected ? "3 2" : undefined} />
          <path data-breakout-bus-socket="" d={`M${busEnd} ${G} H${spine}`} stroke="var(--sig-bus)" strokeWidth={cable} strokeLinecap="butt" fill="none" />
          <path d={`M${spine} ${top - cable / 2} V${bottom + 1.5}`} stroke="var(--sig-bus)" strokeWidth={3.2} strokeLinecap="round" fill="none" />
          {bits.map((x) => {
            const y = x.at * G;
            const index = Number(x.id.slice(1));
            const cableSig = isSplit ? sig.i : sig.o;
            const s = sig[x.id] ?? (cableSig ? { v: (cableSig.v >>> index) & 1, u: (cableSig.u >>> index) & 1, w: 1 } : undefined);
            return (
              <g key={x.id}>
                <line data-breakout-socket="" x1={spine} x2={isSplit ? W : 0} y1={y} y2={y} stroke={sigColor(s)} strokeWidth={WIRE_STROKE} className="cs-wire-stub" />
                <Upright rot={rot} cx={(spine + (isSplit ? W : 0)) / 2 + (isSplit ? 1 : -1)} cy={y - 4}>
                  <text x={(spine + (isSplit ? W : 0)) / 2 + (isSplit ? 1 : -1)} y={y - 4} className="pin-label tiny cs-bit-index" textAnchor="middle" dominantBaseline="central">{x.label}</text>
                </Upright>
              </g>
            );
          })}
        </g>
      );
    }
    case "tag-send":
    case "tag-recv": {
      // a flag in its name's colour: tags with the same name share a colour, so pairs are obvious
      const send = part.kind === "tag-send";
      const hue = p.factory ? tagHue(part.label ?? "") : tagToken(part.label ?? "");
      const tip = H / 2;
      const d = send ? `M3 0 H${W - tip} L${W} ${H / 2} L${W - tip} ${H} H3 Q0 ${H} 0 ${H - 3} V3 Q0 0 3 0 Z` : `M0 0 H${W - 3} Q${W} 0 ${W} 3 V${H - 3} Q${W} ${H} ${W - 3} ${H} H0 L${tip} ${H / 2} Z`;
      return (
        <g>
          <Token d={d} hue={hue} rot={rot} selected={selected} factory={p.factory} tint={p.factory ? 0.22 : 0.14} />
          <Upright rot={rot} cx={cx} cy={cy}>
            <text x={send ? cx - 2 : cx + 2} y={cy + 0.5} textAnchor="middle" dominantBaseline="central" className="tag-name" fill="var(--text)">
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
      const controls = pins.filter((x) => x.side === "b");
      // the select pin's name sits just above the slanted bottom edge
      const edge = (x: number) => (part.kind === "mux" ? H - (inset * x) / W : H - inset + (inset * x) / W);
      const body = pins.filter((x) => x.side !== "b");
      return (
        <g>
          <Token d={d} hue={hue} rot={rot} selected={selected} factory={p.factory} />
          <PinLabels pins={body} W={W} H={H} rot={rot} />
          {controls.map(select => select.label && (
            <Upright key={select.id} rot={rot} cx={select.at * G} cy={edge(select.at * G) - 6}>
              <text x={select.at * G} y={edge(select.at * G) - 6} className="pin-label" textAnchor="middle" dominantBaseline="central">{select.label}</text>
            </Upright>
          ))}
          {!p.factory && !p.preview && <Caption text={blockCaption(part.kind, locale)} W={W} H={H} rot={rot} above={controls.length > 0} />}
        </g>
      );
    }
    default: {
      const isChip = part.kind === "chip";
      if(isChip && p.chip?.design){
        const design=p.chip.design;
        const mark=packageMark(design.symbol);
        const marked=!!mark;
        const print = packagePrint(W, H, p.chip.name);
        const die=boardPackage(part.props.circuit,design.symbol,W,H);
        const overview=marked && rot===0 && H>=90 && !p.factory && !p.preview;
        return <BoxBody W={W} H={H} rot={rot} selected={selected} accent={p.chip.color} tint={0.035}>
          {overview && <g data-chip-overview="" aria-label={p.chip.name}>
            {die ? <>
              <g transform={`translate(${die.x} ${die.y}) scale(${die.scale})`}>
                {die.paths.map(({fill,d})=><path key={fill} d={d} fill={fill}/>)}
              </g>
              {pins.map(pin=>{
                const horizontal=pin.side==="l"||pin.side==="r";
                const x=horizontal?(pin.side==="l"?1:W-8):pin.at*G-2;
                const y=horizontal?pin.at*G-2:(pin.side==="t"?1:H-8);
                return <rect key={pin.id} x={x} y={y} width={horizontal?7:4} height={horizontal?4:7} fill="var(--chip-contact)"/>;
              })}
            </> : <path d={mark} transform={`translate(${print.left} ${print.top}) scale(${print.pixel})`} fill={p.chip.color} />}
            <text x={cx} y={die?.baseline??print.baseline} textAnchor="middle" fontSize={print.fontSize} fontWeight={600} fill="var(--text)">{p.chip.name}</text>
          </g>}
          <g data-chip-detail={overview?"":undefined}>
          <Upright rot={rot} cx={cx} cy={cy}>
            {marked && <path d={mark} transform={`translate(${cx-16} ${cy-23}) scale(4)`} fill={p.chip.color} />}
            <text x={cx} y={cy+(marked?23:4)} fill="var(--text)" textAnchor="middle" fontSize="11" fontWeight="650">{p.chip.glyph||p.chip.name.slice(0,10)}</text>
          </Upright>
          <PinLabels pins={pins} W={W} H={H} rot={rot}/>
          </g>
          {pins.map(pin=>{
            const group=design.ports[pin.id]?.group;
            if(!group)return null;
            const x=pin.side==="l"?0:pin.side==="r"?W:pin.at*G;
            const y=pin.side==="t"?0:pin.side==="b"?H:pin.at*G;
            return <g key={pin.id}><title>{group+" · "+pin.label}</title><circle cx={x} cy={y} r="3" fill={p.chip!.color}/></g>
          })}
        </BoxBody>
      }
      if(isChip && p.chip?.face && rot===0 && !p.factory)return <ChipFace instance={part.id} face={p.chip.face} color={isHex(p.chip.color)?p.chip.color:"#5267ea"} name={p.chip.name} w={W} h={H} pins={pins} sig={sig} selected={selected}/>;
      const title = isChip ? chipCaption(p.chip?.name ?? "CHIP", p.chip?.glyph, W, H, rot, pins) : (TITLES[part.kind] ?? part.kind.toUpperCase());
      const hue = isChip ? p.chip?.color : BLOCK_HUE[part.kind];
      const stored = (part.kind === "reg" || part.kind === "counter") && out ? out.w>32 ? wordText(out,out.w) : formatValue(out.v, out.u, out.w, out.w > 4 ? "hex" : "dec") : null;
      const symbol = title !== null && (isChip ? chipCaptionIsSymbol(title) : title.length <= 2);
      const bottomPins = pins.some((x) => x.side === "b");
      // Title and stored word sit in the rows between the pin names, never on top of them.
      const titleY = stored === null ? cy + 0.5 : part.kind === "counter" ? cy - 8 : cy - 6;
      const storedY = part.kind === "counter" ? cy + 2 : cy + 7;
      const fitted = stored === null ? undefined : Math.min(8.5, (W - 24) / Math.max(1, (title?.length ?? 1) * 0.62));
      // Zoomed out (a phone's Fit), the name grows to stay readable, but never past the body.
      const titleRoom = Math.max(4, Math.min((W - 10) / Math.max(1, (title?.length ?? 1) * 0.66), stored === null ? H * 0.5 : H * 0.28));
      const body = (
        <>
          <Upright rot={rot} cx={cx} cy={cy}>
            {title && <text x={cx} y={titleY} textAnchor="middle" dominantBaseline="central" className={`${symbol ? "part-symbol" : "part-title"}${fitted !== undefined ? " forge-layout-font-size" : ""}`} style={{ "--forge-layout-font-size": fitted !== undefined ? layoutLength(fitted) : undefined, "--forge-layout-title-room": layoutLength(titleRoom) } as CSSProperties} fill="var(--text)" data-chip-caption={isChip ? p.chip?.name : undefined} aria-label={isChip ? p.chip?.name : undefined}>
              {title}
            </text>}
            {stored !== null && (
              <text x={cx} y={storedY} textAnchor="middle" dominantBaseline="central" className="mono-small forge-layout-font-size" style={({ "--forge-layout-font-size": layoutLength(Math.min(9, (W - 16) / (stored.length * .62))) } as CSSProperties)} fill={out?.u ? "var(--sig-x-text)" : out && out.w > 1 ? "var(--sig-bus)" : "var(--text)"}>
                {stored}
              </text>
            )}
          </Upright>
          <PinLabels pins={pins} W={W} H={H} rot={rot} />
          {!p.factory && !p.preview && <Caption text={isChip ? (p.chip?.cost ?? "") : blockCaption(part.kind, locale)} W={W} H={H} rot={rot} above={bottomPins} />}
        </>
      );
      if (isChip && !p.factory && !p.preview && rot === 0 && W >= 64 && H >= 40) {
        const name = p.chip?.name.trim() || "Chip";
        const caption = [...name].length <= Math.floor((W-12)/10) ? name : title || "Chip";
        const mark = p.chip?.glyph;
        const art = mark === "ALU" ? "M4 5h7M7.5 1.5v7M14 5h7M4 15l6 6m0-6-6 6m10-2h7m-7-4h7"
          : mark === "RAM" ? "M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18"
          : mark === "PC" ? "M4 12h16m-7-7 7 7-7 7M4 5v14"
          : mark === "RGB" ? "M15 4a6 6 0 1 1-6 0 6 6 0 0 1 6 0M10 11a6 6 0 1 1-6 0 6 6 0 0 1 6 0m10 0a6 6 0 1 1-6 0 6 6 0 0 1 6 0"
          : mark === "SCAN" ? "M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6M3 12h18"
          : "M3 4h18v6H3zM3 14h18v6H3zM7 7h1M7 17h1";
        return <RegisterBank instance={part.id} name={part.label || name} width={W} height={H}><g data-chip-package="">
          <g data-chip-overview="" aria-label={name}>
            <rect width={W} height={H} rx={11} fill="var(--panel)" stroke={selected?"var(--accent)":"var(--line)"} strokeWidth={2.5}/>
            <rect width={W} height={H} rx={11} fill={hue} fillOpacity={0.045}/>
            <g transform={"translate("+cx+" "+(cy-H*.14)+") scale("+Math.min(1.65,H/78)+")"}>
              <rect x="-19" y="-19" width="38" height="38" rx="10" fill={hue} fillOpacity={0.15}/>
              <path transform="translate(-12 -12)" d={art} stroke={hue} fill="none" strokeWidth={2.3} strokeLinecap="round" strokeLinejoin="round"/>
            </g>
            <text x={cx} y={cy+H*.24} textAnchor="middle" dominantBaseline="central" fontSize={Math.min(16,H*.22,(W-10)/(caption.length*.58))} fill="var(--text)" fontWeight="650">{caption}</text>
          </g>
          <g data-chip-detail="">
            <ChipBody W={W} H={H} selected={selected} color={p.chip?.color} factory={p.factory} rot={rot} />
            {body}
          </g>
        </g></RegisterBank>;
      }
      if (isChip)
        return (
          <g>
            <ChipBody W={W} H={H} selected={selected} color={p.chip?.color} factory={p.factory} rot={rot} />
            {body}
          </g>
        );
      return (
        <BoxBody W={W} H={H} selected={selected} accent={hue} factory={p.factory} rot={rot}>
          {part.kind === "reg" && out && rot === 0
            ? <RegisterWord value={out} width={W} height={H}>{body}</RegisterWord>
            : body}
        </BoxBody>
      );
    }
  }
}

// On a focused register sheet the row label already identifies the register.
// Use the center for its live word. Keep the complete pin view when editing.
function RegisterWord({ value, width, height, children }: { value: Sig; width: number; height: number; children: React.ReactNode }) {
  const { pins, registerGroup } = useContext(ChipDisplay);
  if (registerGroup === undefined || !pins) return children;
  const word = value.u ? "X" : String(value.v >>> 0);
  const lines = word.length > 5 ? [word.slice(0, -5), word.slice(-5)] : [word];
  const size = Math.min(24, (width - 12) / (Math.min(5, word.length) * .62));
  return (
    <text data-register-word="" x={width / 2} y={height / 2} textAnchor="middle" dominantBaseline="central"
      fill={value.u ? "var(--sig-x-text)" : "var(--text)"} fontSize={size} fontWeight={600} fontFamily="var(--mono)">
      {lines.map((line, i) => <tspan key={i} x={width / 2} y={height / 2 + (i - (lines.length - 1) / 2) * size * 1.2}>{line}</tspan>)}
    </text>
  );
}

/** An XOR pattern for the generic screen preview. */
function previewPicture(n: number) {
  const out = new Uint8Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) out[y * n + x] = ((x ^ y) % 7) + 1;
  return out;
}

export const RGB = ["#05060a", "#3b82f6", "#22c55e", "#22d3ee", "#ef4444", "#d946ef", "#facc15", "#f8fafc"];

export const TITLES: Record<string, string> = {
  multiply:"×", divide:"÷", encoder:"ENC", shift:"SHIFT", extend:"EXT", concat:"JOIN", tri:"Z", shared:"BUS", "word-op":"ALU",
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

/** On the schematic, a tag's colour is one of the six wire-tag tokens, so it follows the theme. */
const TAG_TOKENS = ["violet", "pink", "teal", "brown", "olive", "black"].map((t) => `var(--tag-${t})`);
export function tagToken(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TAG_TOKENS[h % TAG_TOKENS.length]!;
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
    a.chip?.face === b.chip?.face &&
    a.chip?.name === b.chip?.name &&
    a.chip?.color === b.chip?.color &&
    a.chip?.glyph === b.chip?.glyph &&
    a.chip?.cost === b.chip?.cost,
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
      <linearGradient id="cv-inset" x2="0" y2="1">
        <stop stopColor="var(--gate-ink)" stopOpacity="0.24" />
        <stop offset="0.4" stopColor="var(--gate-ink)" stopOpacity="0.04" />
        <stop offset="1" stopColor="var(--forge-paint-white)" stopOpacity="0.14" />
      </linearGradient>
      <linearGradient id="cv-bezel" x2="0" y2="1">
        <stop stopColor="var(--plate-edge)" />
        <stop offset="0.28" stopColor="var(--gate-fill)" />
        <stop offset="0.8" stopColor="var(--gate-face-edge)" />
        <stop offset="1" stopColor="var(--plate-edge)" />
      </linearGradient>
      <linearGradient id="cv-porcelain" x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="var(--gate-fill)" />
        <stop offset="0.53" stopColor="var(--gate-face-base, var(--gate-fill))" />
        <stop offset="1" stopColor="var(--gate-face-edge, var(--gate-fill))" />
      </linearGradient>
      <radialGradient id="cv-lens-finish" cx="50%" cy="50%" r="50%">
        <stop offset="0.56" stopColor="var(--forge-paint-white)" stopOpacity="0" />
        <stop offset="0.77" stopColor="var(--forge-paint-white)" stopOpacity="0.11" />
        <stop offset="1" stopColor="var(--forge-paint-black)" stopOpacity="0.12" />
      </radialGradient>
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
  if (kind === "led") return String(props.color ?? LED_DEFAULT);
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

/** Zoomed-out part: a white block with one outline, filled when lit (no text or pins, except a chip glyph). */
export const PartLod = memo(function PartLod({ kind, W, H, hue, lit, selected, glyph, showGlyph, factory }: LodProps) {
  const round = kind === "led" ? Math.min(W, H) * 0.23 : kind === "switch" ? 3 : 4;
  const h = isHex(hue) ? hue : "#94a3b8";
  const fill = lit ? (kind === "led" ? h : "var(--sig-high)") : factory ? mixHex(h, "#ffffff", 0.8) : "var(--part-bg)";
  return (
    <g>
      {factory && <rect x={0.5} y={5} width={W - 1} height={H - 1} rx={round} fill={mixHex(h, "#b9b2a2", 0.72)} />}
      <rect x={0.5} y={0.5} width={W - 1} height={H - 1} rx={round} fill={fill} stroke={selected ? "var(--accent)" : "var(--part-stroke)"} strokeWidth={selected ? 4 : 2} />
      {showGlyph && glyph && (
        <text x={W / 2} y={H / 2} textAnchor="middle" dominantBaseline="central" className="cv-lod-glyph forge-layout-font-size" style={({ "--forge-layout-font-size": layoutLength(Math.min(H * 0.45, (W / Math.max(2, glyph.length)) * 1.3)) } as CSSProperties)}>
          {glyph}
        </text>
      )}
    </g>
  );
});
