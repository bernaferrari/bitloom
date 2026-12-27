import {boardPackage} from "../render/boardPackage";
import { screenArea } from "../model/screen";
import { bankColors, constantBankLayout } from "../render/constantBankLayout";
import * as THREE from "three";
import { BLOCK_HUE, SEG_PATHS, TITLES, circ, formatValue, hexSegments, mixHex, rr, type Sig } from "../render/PartBody";
import { mask, type PinSpec } from "../model/library";
import { G, type Circuit, type Part, type Rot } from "../model/types";
import { drivenInputDisplay, numberStepperBounds } from "../render/inputControls";
import { chipCaption, chipCaptionIsSymbol, packageMark, packagePrint } from "../render/chipCaption";

/*
 * One circuit across views: the 3D board is the 2D "clear board" lifted into space. White parts
 * with the same silhouettes and a dark outline, green (1) / grey (0) cables, blue buses, amber
 * unknowns, paper slab. Values come from src/theme.css (--sig-*, --part-*), resolved to hex so
 * canvas textures and three.js materials can use them.
 */

/** The clear-board palette (src/theme.css :root), as plain colours for canvas and three.js. */
export const PAL = {
  canvas: "#f7f5ef",
  canvasMid: "#f7f5ef",
  gridDot: "#d9d5c9",
  partBg: "#ffffff",
  partStroke: "#2c3442",
  knob: "#ffffff",
  btnCap: "#e3e6eb",
  switchOnBg: "#16835b",
  switchOffBg: "#d5d9e0",
  ledOff: "#e6e8ec",
  bulbOn: "#ffc93c",
  bulbRim: "#9aa1ab",
  lcdBg: "#1d2430",
  lcdInk: "#7dffc4",
  lcdBus: "#8cc4ff",
  /** The quiet well a value sits in on probes, number inputs and driven inputs (--board-field). */
  field: "#f1efe8",
  segOff: "#2a313d",
  high: "#16835b",
  low: "#77808e",
  bus: "#2f7fd8",
  x: "#d98a00",
  err: "#e5484d",
  none: "#cdd1d8",
  /** Text on a 1 / unknown (--sig-high-text, --sig-x-text): darker than the cable on paper. */
  highText: "#137a50",
  xText: "#a86a00",
  /** A wire name marker's paper (--marker-bg) and the busy-part warmth (--board-heat). */
  marker: "#ffffff",
  heat: "#f08a3c",
  text: "#2c3442",
  text2: "#4b5260",
  text3: "#7a7f88",
  caption: "#7a7f88",
  accent: "#4352d6",
  accent2: "#4352d6",
  pinIn: "#8a909a",
  pinOut: "#5f6670",
  /** The desk around the slab and the page behind it (--bg). */
  desk: "#e9e6de",
  /** The paper work slab (--canvas) and its edge. */
  slab: "#fbfaf6",
  slabSide: "#e4e0d5",
  /** Workshop floor plates (src/canvas/FactoryFloor.tsx). */
  floorGap: "#f7f9fd",
  floorPlate: "#f7f9fd",
  floorRivet: "#d5dbe8",
  /** The soft groove a cable leaves on the paper (a cheap contact shadow). */
  bed: "#e9e5db",
};

/** Part finishes: white tops, softly shaded sides, ink outlines, dark display glass. */
export const MACHINE_FINISH = {
  ceramic: "#ffffff",
  /** The solid's sides and bevel: seen from above, this is the part's outline. */
  base: "#8996ab",
  ink: "#2c3442",
  secondary: "#5f6670",
  edge: "#2c3442",
  recess: "#1d2430",
  /** IC packages (chips): black epoxy with light print. */
  package: "#2b3240",
  packageTop: "#343c4b",
  packageInk: "#f2f4f7",
  packageSecondary: "#b9c0cb",
  /** A hairline round a package's top: needed on the night bench, where black epoxy meets a dark board. */
  packageEdge: "",
};

/** Cable and control colours: identical to --sig-* so a 1 is the same green in every view. */
export const MACHINE_SIGNAL = {
  high: "#16835b",
  low: "#bcc2cb",
  bus: "#2f7fd8",
  x: "#d98a00",
};

/**
 * One hue per gate family, the same inks as the 2D symbols (render/clearBoard.css, [data-symbol]).
 * `GATE_FINISH` holds the resolved colours of the current theme; readTheme3D updates it in place.
 */
export const SYMBOL_HUE: Record<string, string> = {
  and: "#3478da", nand: "#3478da",
  or: "#9250b9", nor: "#9250b9",
  xor: "#7761cc", xnor: "#7761cc",
  not: "#586881", buf: "#586881",
};
export interface GateFinish { top: string; edge: string; ink: string }
export const GATE_FINISH: Record<string, GateFinish> = {};
export function resolveGateFinish(dark: boolean, panel: string, text: string) {
  for (const [kind, hue] of Object.entries(SYMBOL_HUE)) GATE_FINISH[kind] = dark
    ? { top: mixHex(panel, hue, .46), edge: mixHex(hue, "#ffffff", .34), ink: mixHex("#ffffff", hue, .1) }
    : { top: mixHex(panel, hue, .13), edge: mixHex(hue, text, .1), ink: mixHex(hue, text, .58) };
}
resolveGateFinish(false, "#ffffff", "#1c2333");

export const GATES = new Set(["and", "or", "nand", "nor", "xor", "xnor", "not", "buf"]);
const MONO = '"JetBrains Mono", ui-monospace, Menlo, monospace';
const isHex = (c: unknown): c is string => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c);

/** Same rule as sigColor() in PartBody, with resolved colours. */
export function sigHex(s: Sig | undefined) {
  if (!s) return PAL.none;
  if (s.u === mask(s.w)) return MACHINE_SIGNAL.x;
  if (s.w > 1) return MACHINE_SIGNAL.bus;
  return s.v ? MACHINE_SIGNAL.high : MACHINE_SIGNAL.low;
}

/** Top-face fill of a token (PartBody Token). */
export const topHex = (hue: string, on = false, factory = false) => factory ? mixHex(hue, "#11151f", on ? 0.5 : 0.74) : "#ffffff";
/** Side band colour of a token. */
export const sideHex = (hue: string) => mixHex(hue, "#05070b", 0.66);
/** Gate name ink: the body never changes colour, the output cable carries the value. */
export const gateInk = (_hue: string, _on: boolean) => MACHINE_FINISH.ink;

/** Hue a block body uses (BoxBody accent rules). */
export function blockHue(part: Part, chipColor?: string) {
  if (part.kind === "chip") return isHex(chipColor) ? chipColor : "#5b6478";
  if (part.kind === "mux" || part.kind === "demux") return BLOCK_HUE[part.kind]!;
  return BLOCK_HUE[part.kind] ?? "#5b6478";
}

/* ---------- Texture helpers ---------- */

/** Texture pixels per world px (2D px). Capped so big parts stay under 1024 px. */
const K = 6;
export interface Decal {
  tex: THREE.CanvasTexture;
  /** Plane size in world px (2D px), centred on the part body. */
  w: number;
  h: number;
  /** Extra margin drawn around the body (halo), world px. */
  pad: number;
}

const decals = new Map<string, Decal>();

function makeDecal(key: string, W: number, H: number, pad: number, draw: (ctx: CanvasRenderingContext2D) => void): Decal {
  const hit = decals.get(key);
  if (hit) return hit;
  const k = Math.max(1.5, Math.min(K, 1024 / Math.max(W + pad * 2, H + pad * 2)));
  const c = document.createElement("canvas");
  c.width = Math.ceil((W + pad * 2) * k);
  c.height = Math.ceil((H + pad * 2) * k);
  const ctx = c.getContext("2d")!;
  ctx.scale(c.width / (W + pad * 2), c.height / (H + pad * 2));
  ctx.translate(pad, pad);
  ctx.lineJoin = "round";
  draw(ctx);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const d = { tex, w: W + pad * 2, h: H + pad * 2, pad };
  if (decals.size > 600) {
    for (const v of decals.values()) v.tex.dispose();
    decals.clear();
  }
  decals.set(key, d);
  return d;
}

const P = (d: string) => new Path2D(d);

/** Drop every printed face and floor tile (the theme changed); the next build draws them again. */
export function resetDecals() {
  for (const v of decals.values()) v.tex.dispose();
  decals.clear();
  dotTex?.dispose();
  dotTex = null;
  plateTex?.dispose();
  plateTex = null;
}

/** Splitter / merger bit numbers: decal px. A pin is 10 px apart, so a tab is at most ~8 px tall. */
export const BIT_TAB = { inset: 5.2, h: 7.6, font1: 6.2, font2: 4.8 } as const;

function setFont(ctx: CanvasRenderingContext2D, font: string, spacing = 0) {
  ctx.font = font;
  (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${spacing}px`;
}

/** Text drawn upright whatever the part's rotation (PartBody's <Upright>). */
function upright(ctx: CanvasRenderingContext2D, rot: Rot, cx: number, cy: number, fn: () => void) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((-rot * Math.PI) / 2);
  ctx.translate(-cx, -cy);
  fn();
  ctx.restore();
}

/** The 2D outline (1.5 px --part-stroke), inset so it sits on the flat top face, not the bevel. */
function outline(ctx: CanvasRenderingContext2D, d: Path2D, color: string = MACHINE_FINISH.edge, width = 0.7) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = "round";
  ctx.stroke(d);
}

/** Pin names printed on a top face (PartBody's PinLabels: 500 6px Inter, --text-3). */
function pinLabels(ctx: CanvasRenderingContext2D, pins: PinSpec[], W: number, H: number, rot: Rot, ink: string = MACHINE_FINISH.secondary) {
  setFont(ctx, `500 6.5px ${MONO}`, 0);
  ctx.fillStyle = ink;
  ctx.textBaseline = "middle";
  for (const p of pins) {
    if (!p.label && !p.clock) continue;
    const x = p.side === "l" ? 4 : p.side === "r" ? W - 4 : p.at * G;
    const y = p.side === "t" ? 7 : p.side === "b" ? H - 5 : p.at * G;
    if (p.clock && (p.side === "l" || p.side === "r")) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1;
      const edge = p.side === "r" ? W : 0;
      ctx.stroke(P(`M${edge} ${y - 3.5} l${edge ? -5 : 5} 3.5 L${edge} ${y + 3.5}`));
      continue;
    }
    upright(ctx, rot, x, y, () => {
      ctx.textAlign = p.side === "l" ? "left" : p.side === "r" ? "right" : "center";
      ctx.fillText(p.label ?? "", x, y);
    });
  }
}

/**
 * Width a centred line can use at row `y` once the side pin names there are printed, so a title
 * like "Counter" never runs into "en" and a cost line never runs into "RGB". Local decal px.
 */
export function centredRoom(ctx: CanvasRenderingContext2D, pins: PinSpec[], W: number, y: number, rot: Rot) {
  if (rot % 2) return W - 8;
  setFont(ctx, `500 6.5px ${MONO}`, 0);
  let side = 3;
  for (const p of pins) {
    if ((p.side !== "l" && p.side !== "r") || (!p.label && !p.clock)) continue;
    if (Math.abs(p.at * G - y) > 7) continue;
    side = Math.max(side, p.clock && !p.label ? 8 : 4 + ctx.measureText(p.label ?? "").width + 3);
  }
  return Math.max(12, W - 2 * side);
}

/** Set the largest font (down to `min` px) at which `text` fits in `room`; returns that size. */
function fitFont(ctx: CanvasRenderingContext2D, text: string, room: number, weight: number, size: number, min: number, spacing = 0, family = MONO) {
  let px = size;
  for (; px > min; px -= 0.25) {
    setFont(ctx, `${weight} ${px}px ${family}`, spacing * (px / size));
    if (ctx.measureText(text).width <= room) return px;
  }
  setFont(ctx, `${weight} ${min}px ${family}`, spacing * (min / size));
  return min;
}

/** Classic slanted 7-segment digit; lit segments glow softly in their colour, like a real display. */
function segments(ctx: CanvasRenderingContext2D, on: boolean[], color: string, x: number, y: number, s: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.transform(1, 0, Math.tan((-6 * Math.PI) / 180), 1, 0, 0);
  SEG_PATHS.forEach((d, i) => {
    ctx.fillStyle = on[i] ? color : PAL.segOff;
    if (on[i]) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 1.5 * s;
    } else ctx.shadowBlur = 0;
    ctx.fill(P(d));
  });
  ctx.restore();
}

/* ---------- Gates ---------- */

/**
 * The gate outline in decal px, matching the extruded 3D shell (three-util gateShape) exactly,
 * so the printed outline lands on the block's top edge.
 */
export function gateOutline(kind: string, W: number, H: number) {
  const bubble = kind === "nand" || kind === "nor" || kind === "xnor" || kind === "not";
  const bw = bubble ? W - 5.5 : W;
  let d: string;
  if (kind === "and" || kind === "nand") {
    const r = H / 2;
    d = `M0 0 H${bw - r} A${r} ${r} 0 0 1 ${bw - r} ${H} H0 Z`;
  } else if (kind === "or" || kind === "nor" || kind === "xor" || kind === "xnor") {
    const inset = kind === "xor" || kind === "xnor" ? 5 : 0;
    d = `M${inset} 0 C${bw * 0.45} 0 ${bw * 0.8} ${H * 0.12} ${bw} ${H / 2} C${bw * 0.8} ${H * 0.88} ${bw * 0.45} ${H} ${inset} ${H} Q${inset + bw * 0.24} ${H / 2} ${inset} 0 Z`;
  } else {
    const a = Math.min(H / 2, 9);
    d = `M2 ${H / 2 - a} L${bw} ${H / 2} L2 ${H / 2 + a} Z`;
  }
  return { d, bw, bubble, bubbleX: W - 3.5, r: 3 };
}

/**
 * The gate's name, printed upright on its top. The outline is the tablet's own coloured edge, and the
 * body never changes colour (the output cable carries the value).
 */
export function gateDecal(kind: string, W: number, H: number, rot: Rot, bits: number): Decal {
  return makeDecal(`g|${kind}|${W}|${H}|${rot}|${bits}`, W, H, 2, (ctx) => {
    if (kind === "not" || kind === "buf" || W < 30) return;
    const { bw } = gateOutline(kind, W, H);
    const curved = kind === "or" || kind === "nor" || kind === "xor" || kind === "xnor";
    const tx = kind === "xor" || kind === "xnor" ? bw * 0.53 : curved ? bw * 0.49 : bw * 0.47;
    upright(ctx, rot, tx, H / 2, () => {
      const text = kind.toUpperCase() + (bits > 1 ? String(bits) : "");
      // Leave the ends of the face free: the live pin lights sit there up close.
      fitFont(ctx, text, rot % 2 ? H * 0.8 : bw * (curved ? 0.43 : 0.51), 620, 10.5, 6, 0.12, "Inter, sans-serif");
      ctx.fillStyle = GATE_FINISH[kind]?.ink ?? MACHINE_FINISH.ink;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, tx, H / 2 + 0.5);
    });
  });
}

/** The 2D .cs-gate-caption: small and quiet. */
const CAPTION_FONT = "500 6.5px Inter, sans-serif";
/** The plain word under a gate ("both", "flip"), printed on the paper like the 2D caption. */
export function gateCaptionDecal(text: string, backed = false): Decal {
  const key = `cap|${text}|${backed ? 1 : 0}`;
  const hit = decals.get(key);
  if (hit) return hit;
  const probe = document.createElement("canvas").getContext("2d")!;
  setFont(probe, CAPTION_FONT, 0);
  const tw = Math.ceil(probe.measureText(text).width) + (backed ? 6 : 2);
  return makeDecal(key, tw, 8, 0, (ctx) => {
    if (backed) {
      // A small paper tag the same colour as the slab, with the slab's edge tone as a hairline:
      // a cable passing here reads as running under the word, not through it.
      ctx.beginPath();
      ctx.roundRect(0.5, 0.5, tw - 1, 7, 2);
      ctx.fillStyle = PAL.slab;
      ctx.fill();
      ctx.lineWidth = 0.5;
      ctx.strokeStyle = PAL.slabSide;
      ctx.stroke();
    }
    setFont(ctx, CAPTION_FONT, 0);
    ctx.fillStyle = PAL.caption;
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillText(text, tw / 2, 4.3);
  });
}

/** A wire's name marker (src/model/wireTags.ts): the same small paper tag as on the 2D board, rimmed in its tag colour. */
export function wireMarkerDecal(text: string, rim: string): Decal {
  const key = `wmark|${text}|${rim}`;
  const hit = decals.get(key);
  if (hit) return hit;
  const font = "500 8px JetBrains Mono, ui-monospace, Menlo, monospace";
  const probe = document.createElement("canvas").getContext("2d")!;
  probe.font = font;
  const W = Math.ceil(probe.measureText(text).width) + 10;
  const H = 12;
  return makeDecal(key, W, H, 0, (ctx) => {
    ctx.beginPath();
    ctx.roundRect(0.6, 0.6, W - 1.2, H - 1.2, 3);
    ctx.fillStyle = PAL.marker;
    ctx.fill();
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = rim;
    ctx.stroke();
    ctx.font = font;
    ctx.fillStyle = PAL.text;
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillText(text, W / 2, H / 2 + 0.4);
  });
}

/* ---------- Everything else ---------- */

export interface TopInput {
  part: Part;
  props: Part["props"];
  w: number;
  h: number;
  pins: PinSpec[];
  sig: Record<string, Sig>;
  input?: number;
  inputDriven?: boolean;
  chip?: { name: string; face?: Circuit["face"]; color?: string; glyph?: string; symbol?: string; overview?: boolean; machineRole?: "scan" | "color"; cost?: string };
  factory?: boolean;
}

/** Silkscreen the stage specified by the circuit, independent of its name or language. */
const stageMark = {
  code: "M3 3h18v18H3z M7 8l4 4-4 4 M13 16h4",
  bank: "M2 3h20v6H2z M2 15h20v6H2z M6 6h2 M6 18h2",
  math: "M2 3h4l6 6 6-6h4l-4 18H6z",
  memory: "M3 3h18v18H3z M9 3v18 M15 3v18 M3 9h18 M3 15h18",
};

/** Keep the same print while a zoom gesture hovers near the pin-readability threshold. */
export function showPackageOverview(pixelsPerGrid: number, wasOverview: boolean) {
  return wasOverview ? pixelsPerGrid <= 19 : pixelsPerGrid < 17;
}

/** A key that changes exactly when the drawn top face changes. */
export function topKey(t: TopInput) {
  const s = Object.entries(t.sig)
    .filter(([k]) => sigShown(t, k))
    .map(([k, v]) => `${k}${v.v}.${v.u}`)
    .join(",");
  return `${t.part.kind}|${t.w}|${t.h}|${t.part.rot}|${JSON.stringify(t.props)}|${t.inputDriven ? "driven" : t.input ?? ""}|${s}|${t.chip?.name ?? ""}|${t.chip?.color ?? ""}|${t.chip?.glyph ?? ""}|${t.chip?.face ?? ""}|${t.chip?.overview ? t.chip.symbol || "overview" : "detail"}|${t.chip?.machineRole ?? ""}|${t.chip?.cost ?? ""}|${t.factory ? 1 : 0}`;
}

/** Only the signals a top face actually shows (so busy internal pins never force a redraw). */
export function sigShown(t: TopInput, pin: string) {
  switch (t.part.kind) {
    case "switch":
    case "number":
    case "button":
      return !!t.inputDriven && pin === "o";
    case "clock":
      return pin === "o";
    case "led":
    case "probe":
    case "hex":
      return pin === "i";
    case "seg7":
      return "abcdefg".includes(pin) && pin.length === 1;
    case "split":
    case "merge":
      return t.pins.some((p) => p.id === pin && p.width === 1);
    case "reg":
    case "counter":
      return pin === "o" || pin === "q";
    default:
      return false;
  }
}

/** Does this part render as a black IC package (the parts you make) rather than a white block? */
export const isPackage = (kind: string) => kind === "chip";

/** The top face of every non-gate part: the 2D clear-board drawing printed onto the solid. */
export function partDecal(t: TopInput): Decal {
  const { part, props, pins, sig } = t;
  const W = t.w * G;
  const H = t.h * G;
  const rot = part.rot;
  const cx = W / 2;
  const cy = H / 2;
  const pad = 2;
  return makeDecal(topKey(t), W, H, pad, (ctx) => {
    // The coloured edge of the solid is the outline; nothing is printed on top of it.
    const box = (extra?: () => void) => extra?.();
    const centred = (text: string, font: string, color: string, y = cy + 0.5) => upright(ctx, rot, cx, cy, () => {
      setFont(ctx, font);
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, cx, y);
    });
    if (t.inputDriven && ["switch", "button", "number"].includes(part.kind)) {
      const display = drivenInputDisplay(sig.o, part.kind === "number" ? Number(props.bits ?? 4) : 1);
      const radius = part.kind === "switch" ? H / 2 : 5;
      void radius;
      const field = P(rr(3.5, 3.5, W - 7, H - 7, 2));
      ctx.fillStyle = PAL.field;
      ctx.fill(field);
      // a hairline round the inset field, then the part outline
      ctx.globalAlpha = 0.25;
      outline(ctx, field, MACHINE_FINISH.edge, 0.5);
      ctx.globalAlpha = 1;
      outline(ctx, P(rr(0.7, 0.7, W - 1.4, H - 1.4, 3)));
      const tone = display.tone === "unknown" ? PAL.xText : display.tone === "high" ? PAL.highText : display.tone === "bus" ? PAL.bus : PAL.text3;
      centred(display.text, `600 9px ${MONO}`, tone);
      return;
    }
    switch (part.kind) {
      case "switch": {
        const on = (t.input ?? 0) === 1;
        ctx.fillStyle = on ? PAL.switchOnBg : PAL.switchOffBg;
        ctx.fill(P(rr(0, 0, W, H, H / 2)));
        ctx.fillStyle = PAL.knob;
        ctx.fill(P(circ(H / 2 + (on ? W - H : 0), H / 2, H / 2 - 3)));
        setFont(ctx, `700 8px ${MONO}`);
        ctx.fillStyle = on ? "#ffffff" : PAL.text3;
        ctx.textAlign = on ? "left" : "right";
        ctx.textBaseline = "middle";
        ctx.fillText(on ? "1" : "0", on ? 7 : W - 7, cy + 0.5);
        return;
      }
      case "button": {
        const on = (t.input ?? 0) === 1;
        outline(ctx, P(rr(0.7, 0.7, W - 1.4, H - 1.4, 5)));
        ctx.fillStyle = on ? PAL.high : PAL.btnCap;
        ctx.fill(P(rr(4, on ? 4 : 2.5, W - 8, H - 6.5, 4)));
        return;
      }
      case "number": {
        const bits = Number(props.bits ?? 4);
        box(() => {
          setFont(ctx, `600 11px ${MONO}`);
          ctx.fillStyle = PAL.bus;
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.fillText(formatValue(t.input ?? 0, 0, bits, bits > 4 ? "hex" : "dec"), 8, cy + 0.5);
          const stepper = numberStepperBounds(W, H);
          ctx.fillStyle = PAL.btnCap;
          ctx.fill(P(rr(stepper.x, stepper.y, stepper.width, stepper.height, 3)));
          ctx.strokeStyle = MACHINE_FINISH.edge;
          ctx.lineWidth = 0.6;
          ctx.stroke(P(`M${stepper.x} ${cy} h${stepper.width}`));
          ctx.strokeStyle = PAL.text2;
          ctx.lineWidth = 1.2;
          ctx.stroke(P(`M${stepper.x + stepper.width / 2 - 3} ${cy - 2} l3 -3 l3 3`));
          ctx.stroke(P(`M${stepper.x + stepper.width / 2 - 3} ${cy + 2} l3 3 l3 -3`));
        });
        return;
      }
      case "clock": {
        const on = sig.o?.v === 1;
        box(() => {
          ctx.strokeStyle = on ? PAL.high : PAL.text2;
          ctx.lineWidth = 1.5;
          ctx.lineCap = "round";
          ctx.stroke(P(`M6 ${cy + 4} h4 v-8 h5 v8 h5 v-8 h4`));
        });
        return;
      }
      case "const": {
        const bits = Number(props.bits ?? 1);
        const val = (Number(props.value ?? 1) & mask(bits)) >>> 0;
        if (props.display === "bank") {
          const bank = constantBankLayout(W, bits, val, props.mipsField);
          outline(ctx, P(rr(.5, .5, W-1, H-1, 5)), MACHINE_FINISH.edge, 1);
          ctx.textBaseline = "middle";
          ctx.fillStyle = PAL.text;
          setFont(ctx, `600 12px ${MONO}`);
          ctx.textAlign = "left";
          ctx.fillText(bank.title, 7, 12);
          ctx.textAlign = "right";
          ctx.fillText(bank.digits, W-7, 12);
          ctx.fillStyle = bankColors.face;
          ctx.fill(P(rr(4, 22, W-8, H-26, 3)));
          setFont(ctx, `600 8px ${MONO}`);
          ctx.textAlign = "center";
          for (const {x,y,w,on} of bank.switches) {
            ctx.fillStyle = bankColors.recess;
            ctx.fill(P(rr(x-w/2, y, w, 24, 2)));
            ctx.fillStyle = bankColors.rocker;
            ctx.fill(P(rr(x-w/2+1, y+(on?1:12), w-2, 10, 1)));
            ctx.fillText(String(on), x, y+(on?18:6));
          }
          return;
        }
        outline(ctx, P(rr(1.6, 2.6, W - 3.2, H - 5.2, (H - 5.2) / 2)), MACHINE_FINISH.edge, 1);
        setFont(ctx, `600 9px ${MONO}`);
        ctx.fillStyle = bits === 1 ? (val ? PAL.high : PAL.text2) : PAL.bus;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(bits > 4 ? val.toString(16).toUpperCase() : String(val), cx, cy + 0.5);
        return;
      }
      case "led": {
        const s = sig.i;
        const on = !!s && !s.u && s.v === 1;
        const col = String(props.color ?? PAL.bulbOn);
        const p = P(circ(cx, cy, Math.min(W, H) / 2 - 1.5));
        ctx.fillStyle = on ? col : PAL.ledOff;
        ctx.fill(p);
        outline(ctx, p, s?.u ? PAL.x : PAL.bulbRim, 1.2);
        return;
      }
      case "probe": {
        // The 2D probe: the value in mono on a quiet field, coloured like the wire it reads.
        const s = sig.i;
        const bits = Number(props.bits ?? 4);
        box(() => {
          ctx.fillStyle = PAL.field;
          ctx.fill(P(rr(3.5, 3.5, W - 7, H - 7, 2)));
        });
        const tone = !s ? PAL.text3 : s.u ? PAL.xText : bits > 1 ? PAL.bus : s.v ? PAL.highText : PAL.text;
        centred(s ? formatValue(s.v, s.u, bits, String(props.format ?? "dec")) : "—", `600 10px ${MONO}`, tone);
        return;
      }
      case "screen": {
        const { left: ox, top: oy, size: area } = screenArea(W,H);
        outline(ctx, P(rr(0.7, 0.7, W - 1.4, H - 1.4, 6)));
        ctx.fillStyle = "#0b0e14";
        ctx.fill(P(rr(ox - 1.5, oy - 1.5, area + 3, area + 3, 2.5)));
        pinLabels(ctx, pins, W, H, rot);
        return;
      }
      case "seg7": {
        const col = String(props.color ?? "#ff5a5f");
        const on = "abcdefg".split("").map((c) => sig[c]?.v === 1 && !sig[c]?.u);
        box(() => {
          ctx.fillStyle = PAL.lcdBg;
          ctx.fill(P(rr(10, 6, W - 16, H - 12, 3)));
          segments(ctx, on, col, 13, 11, (H - 22) / 18);
          pinLabels(ctx, pins, W, H, rot);
        });
        return;
      }
      case "hex": {
        const col = String(props.color ?? "#ffb547");
        const s = sig.i;
        const on = s && !s.u ? hexSegments(s.v) : Array(7).fill(false);
        box(() => {
          ctx.fillStyle = PAL.lcdBg;
          ctx.fill(P(rr(5, 5, W - 10, H - 10, 3)));
          segments(ctx, on, col, 13, 10, (H - 20) / 18);
        });
        return;
      }
      case "split":
      case "merge": {
        // The physical housing is geometry; this decal only prints the bit numbers. Each number sits on
        // a small white tab as big as the 1-cell pin pitch allows, so "0 1 2" reads at normal zoom.
        for (const x of pins) {
          if (!/^b\d+$/.test(x.id)) continue;
          const cx = part.kind === "split" ? W - BIT_TAB.inset : BIT_TAB.inset;
          const cy = x.at * G;
          upright(ctx, rot, cx, cy, () => {
            const text = x.label ?? "";
            setFont(ctx, `600 ${text.length > 1 ? BIT_TAB.font2 : BIT_TAB.font1}px ${MONO}`, 0);
            const w = Math.max(BIT_TAB.h, ctx.measureText(text).width + 2.4);
            ctx.fillStyle = MACHINE_FINISH.ceramic;
            ctx.fill(P(rr(cx - w / 2, cy - BIT_TAB.h / 2, w, BIT_TAB.h, BIT_TAB.h / 2)));
            ctx.fillStyle = MACHINE_FINISH.ink;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(text, cx, cy + 0.2);
          });
        }
        return;
      }
      case "tag-send":
      case "tag-recv": {
        // The 2D flag: Send points out, Receive takes in; its name is printed on the face.
        const send = part.kind === "tag-send";
        const tip = H / 2;
        const d = send
          ? `M3.5 0.7 H${W - tip} L${W - 0.7} ${H / 2} L${W - tip} ${H - 0.7} H3.5 Q0.7 ${H - 0.7} 0.7 ${H - 3.5} V3.5 Q0.7 0.7 3.5 0.7 Z`
          : `M0.7 0.7 H${W - 3.5} Q${W - 0.7} 0.7 ${W - 0.7} 3.5 V${H - 3.5} Q${W - 0.7} ${H - 0.7} ${W - 3.5} ${H - 0.7} H0.7 L${tip} ${H / 2} Z`;
        outline(ctx, P(d));
        centred(part.label || "?", `600 8px ${MONO}`, MACHINE_FINISH.ink);
        return;
      }
      case "mux":
      case "demux": {
        const inset = Math.min(9, H * 0.2);
        const d = part.kind === "mux" ? `M0.7 0.7 L${W - 0.7} ${inset + 0.5} L${W - 0.7} ${H - inset - 0.5} L0.7 ${H - 0.7} Z` : `M0.7 ${inset + 0.5} L${W - 0.7} 0.7 L${W - 0.7} ${H - 0.7} L0.7 ${H - inset - 0.5} Z`;
        outline(ctx, P(d));
        pinLabels(ctx, pins, W, H, rot);
        return;
      }
      default: {
        const isChip = part.kind === "chip";
        const pkg = isPackage(part.kind) && !t.factory;
        const title = isChip ? chipCaption(t.chip?.name ?? "CHIP", t.chip?.glyph, W, H, rot, pins) : (TITLES[part.kind] ?? part.kind.toUpperCase());
        const out = sig.o ?? sig.q;
        const stored = (part.kind === "reg" || part.kind === "counter") && out ? formatValue(out.v, out.u, out.w, out.w > 4 ? "hex" : "dec") : null;
        const symbol = title !== null && (isChip ? chipCaptionIsSymbol(title) : title.length <= 2);
        const ink = pkg ? MACHINE_FINISH.packageInk : MACHINE_FINISH.ink;
        if (pkg) {
          // The orientation notch of a real package, in the middle of its top edge.
          ctx.fillStyle = "rgba(0,0,0,0.35)";
          ctx.fill(P(`M${cx - 3.2} 0 A3.2 3.2 0 0 0 ${cx + 3.2} 0 Z`));
          if (MACHINE_FINISH.packageEdge) outline(ctx, P(rr(0.6, 0.6, W - 1.2, H - 1.2, 3.5)), MACHINE_FINISH.packageEdge, 0.9);
        }
        if (pkg && t.chip?.overview) {
          // At board scale the package identity takes the place of the tiny pin legend.
          const { symbol = "", name, color, face } = t.chip;
          const large = W >= 92 && H >= 90;
          if (large) {
            // Match the lead spacing. The bevel and the registration mark remain
            // visible even when the camera is too far away for a pin legend.
            outline(ctx, P(rr(4, 4, W - 8, H - 8, 5)), "#58667e", 1.2);
            ctx.fillStyle = "#94a2bb";
            ctx.fill(P(circ(13, 13, 2.8)));
            ctx.fillStyle = "#e0be89";
            for (const pin of pins) {
              const at = pin.at * G;
              if (pin.side === "l" || pin.side === "r") ctx.fillRect(pin.side === "l" ? 0 : W - 6, at - 2, 6, 4);
              else ctx.fillRect(at - 2, pin.side === "t" ? 0 : H - 6, 4, 6);
            }
          }
          const marked = symbol.includes("1");
          const print = packagePrint(W, H, name);
          const size = print.pixel;
          ctx.fillStyle = mixHex(blockHue(part, color), "#ffffff", 0.49);
          const die=large?boardPackage(part.props.circuit,symbol,W,H):undefined;
          if(die){
            ctx.save();
            ctx.translate(die.x,die.y);
            ctx.scale(die.scale,die.scale);
            for(const {d,fill} of die.paths){
              ctx.fillStyle=fill;
              ctx.fill(P(d));
            }
            ctx.restore();
          }else if (marked) {
            ctx.save();
            ctx.translate(print.left, print.top);
            ctx.scale(size, size);
            ctx.fill(P(packageMark(symbol)));
            ctx.restore();
          } else if (face && large) {
            ctx.save();
            ctx.translate(cx, cy - H * .17);
            const unit = Math.min(W, H) * .009;
            ctx.scale(unit, unit);
            ctx.translate(-12, -12);
            outline(ctx, P(stageMark[face]), String(ctx.fillStyle), 2.4);
            ctx.restore();
          } else if (large && t.chip.glyph) {
            ctx.font = `600 ${Math.min(H * .12, 17)}px ${MONO}`;
            ctx.textAlign = "center";
            ctx.fillText(t.chip.glyph, cx, cy - H * .12, W * .62);
          } else {
            ctx.fillRect(cx - W * 0.1, cy - H * 0.21, W * 0.2, H * 0.04);
          }
          ctx.fillStyle = ink;
          ctx.textAlign = "center";
          ctx.textBaseline = marked ? "alphabetic" : "middle";
          const room = W - 12;
          const label = name.trim() || title || "Chip";
          const font = "Inter, sans-serif";
          fitFont(ctx, label, room, marked ? 600 : 650, marked ? print.fontSize : Math.min(22, H * 0.25), 10, 0, font);
          const caption = ctx.measureText(label).width > room && title ? title : label;
          ctx.fillText(caption, cx, marked ? (die?.baseline??print.baseline) : cy + H * 0.065, room);
          return;
        }
        upright(ctx, rot, cx, cy, () => {
          ctx.fillStyle = ink;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          const costLine = isChip && t.chip?.cost && H >= 30 ? t.chip.cost : "";
          const titleY = stored !== null ? cy - (part.kind === "counter" ? 8 : 6) : costLine ? cy - 3 : cy + 0.5;
          if (title) {
            const room = centredRoom(ctx, pins, W, titleY, rot);
            // Keep the board name on a large package when the pins leave enough space.
            const name = pkg && rot === 0 && H >= 90 && t.chip?.name.trim();
            if (name) fitFont(ctx, name, room, 650, 12, 8, 0, "Inter, sans-serif");
            const useName = name && ctx.measureText(name).width <= room;
            if (!useName) {
              if (symbol) setFont(ctx, `500 14px ${MONO}`, 0);
              else fitFont(ctx, title, room, 600, 8, 5.5, 0.16);
            }
            ctx.fillStyle = ink;
            ctx.fillText(useName ? name : title, cx, titleY);
          }
          if (costLine) {
            // The platform's three costs, printed small under its name, clear of the side pin names.
            const room = centredRoom(ctx, pins, W, cy + 7, rot);
            const parts = costLine.split(" · ");
            let line = costLine;
            fitFont(ctx, line, room, 500, 4.6, 3.8, 0);
            while (parts.length > 1 && ctx.measureText(line).width > room) {
              parts.pop();
              line = parts.join(" · ");
            }
            ctx.fillStyle = ink;
            ctx.globalAlpha = 0.72;
            ctx.fillText(line, cx, cy + 7);
            ctx.globalAlpha = 1;
          }
          if (stored !== null) {
            // The stored word in mono under the name, coloured like its wire (the 2D register).
            const readoutY = cy + (part.kind === "counter" ? 2 : 7);
            fitFont(ctx, stored, Math.min(W - 16, centredRoom(ctx, pins, W, readoutY, rot) - 2), 600, 9, 5.5);
            ctx.fillStyle = out?.u ? PAL.xText : out && out.w > 1 ? PAL.bus : PAL.text;
            ctx.fillText(stored, cx, readoutY);
          }
        });
        pinLabels(ctx, pins, W, H, rot, pkg ? MACHINE_FINISH.packageSecondary : MACHINE_FINISH.secondary);
      }
    }
  });
}

/** Flat text on the floor, styled like the 2D part labels (500 mono, small). */
export function floorLabel(text: string, color = PAL.text2, weight = 500): Decal {
  const key = `lbl|${text}|${color}|${weight}`;
  const hit = decals.get(key);
  if (hit) return hit;
  const probe = document.createElement("canvas").getContext("2d")!;
  setFont(probe, `${weight} 8px ${MONO}`, 0);
  const tw = Math.ceil(probe.measureText(text).width) + 2;
  return makeDecal(key, tw, 12, 0, (ctx) => {
    setFont(ctx, `${weight} 8px ${MONO}`, 0);
    ctx.fillStyle = color;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillText(text, 1, 6.5);
  });
}

/** Floor tile textures that match the 2D canvas backgrounds. */
let dotTex: THREE.CanvasTexture | null = null;
export function dotFloorTexture() {
  if (dotTex) return dotTex;
  // one tile = 2 grid units (20 px), a dot at each corner like the 2D grid pattern
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d")!;
  x.fillStyle = PAL.canvasMid;
  x.fillRect(0, 0, 64, 64);
  x.fillStyle = PAL.gridDot;
  for (const [px, py] of [
    [0, 0],
    [64, 0],
    [0, 64],
    [64, 64],
  ])
    x.fill(P(circ(px!, py!, 2.4)));
  dotTex = new THREE.CanvasTexture(c);
  dotTex.wrapS = dotTex.wrapT = THREE.RepeatWrapping;
  dotTex.colorSpace = THREE.SRGBColorSpace;
  dotTex.anisotropy = 8;
  return dotTex;
}

let plateTex: THREE.CanvasTexture | null = null;
/** Workshop floor: the same dots as the 2D board, one every 2 grid units (the tile spans 4). */
export function plateFloorTexture() {
  if (plateTex) return plateTex;
  const N = 128;
  const k = N / 32;
  const c = document.createElement("canvas");
  c.width = c.height = N;
  const x = c.getContext("2d")!;
  x.fillStyle = PAL.floorPlate;
  x.fillRect(0, 0, N, N);
  x.fillStyle = PAL.gridDot;
  for (const cx of [N / 4, (N * 3) / 4]) for (const cy of [N / 4, (N * 3) / 4]) x.fill(P(circ(cx, cy, k * 0.42)));
  plateTex = new THREE.CanvasTexture(c);
  plateTex.wrapS = plateTex.wrapT = THREE.RepeatWrapping;
  plateTex.colorSpace = THREE.SRGBColorSpace;
  plateTex.anisotropy = 8;
  return plateTex;
}

/** Corner-bracket geometry (one corner, unit L in the XZ plane), instanced 4× per selected part. */
export function cornerGeometry(len: number, thick: number) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(len, 0);
  s.lineTo(len, -thick);
  s.lineTo(thick, -thick);
  s.lineTo(thick, -len);
  s.lineTo(0, -len);
  s.closePath();
  const g = new THREE.ShapeGeometry(s);
  g.rotateX(-Math.PI / 2);
  return g;
}

/** A note, drawn like the 2D margin annotation (amber rule on the left, 8.5px text, 140px wide). */
export const NOTE_FONT_PX = 8.5;
export function noteDecal(text: string): Decal {
  const W = 14 * G;
  const font = `400 ${NOTE_FONT_PX}px Inter, sans-serif`;
  const probe = document.createElement("canvas").getContext("2d")!;
  probe.font = font;
  const lines: string[] = [];
  for (const para of (text || "Double-click to write…").split("\n")) {
    let line = "";
    for (const word of para.split(/(\s+)/)) {
      const next = line + word;
      if (probe.measureText(next).width > W - 10 && line.trim()) {
        lines.push(line.trimEnd());
        line = word.trimStart();
      } else line = next;
    }
    lines.push(line);
  }
  const lh = 12.75;
  const H = lines.length * lh + 4;
  return makeDecal(`note|${text}`, W, H, 0, (ctx) => {
    ctx.fillStyle = "rgba(224, 175, 104, 0.55)";
    ctx.fillRect(0, 0, 2, H);
    ctx.font = font;
    ctx.fillStyle = PAL.text2;
    ctx.textBaseline = "middle";
    lines.forEach((l, i) => ctx.fillText(l, 10, 2 + lh * (i + 0.5)));
  });
}
