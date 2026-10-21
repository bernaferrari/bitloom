import * as THREE from "three";
import { BLOCK_HUE, GATE_HUE, SEG_PATHS, TITLES, circ, formatValue, gateGeom, hexSegments, mixHex, rr, type Sig } from "../render/PartBody";
import { mask, type PinSpec } from "../model/library";
import { G, type Part, type Rot } from "../model/types";
import { drivenInputDisplay, numberStepperBounds } from "../render/inputControls";
import { chipCaption, chipCaptionIsSymbol } from "../render/chipCaption";

/*
 * One circuit across views: silhouettes and port positions follow the schematic, while lit
 * ceramic shells and recessed displays give the 3D pieces a coherent physical finish.
 * Transparent decals carry engraving and observed values without covering the material.
 */

/** The 2D palette (styles.css :root), as plain colours for canvas and three.js. */
export const PAL = {
  canvas: "#0b0d12",
  canvasMid: "#0d1016",
  gridDot: "#262c3b",
  partBg: "#161b26",
  partStroke: "#3a4258",
  knob: "#6c7489",
  btnCap: "#384055",
  switchOnBg: "rgba(52, 245, 160, 0.12)",
  ledOff: "#1b2130",
  lcdBg: "#0a0f0d",
  lcdInk: "#7dffc4",
  segOff: "#1d2129",
  high: "#34f5a0",
  low: "#3a4a6a",
  bus: "#5ac8fa",
  x: "#f5a524",
  none: "#475069",
  text: "#e8ebf3",
  text2: "#a3abbe",
  text3: "#6c7489",
  accent: "#7c8cff",
  accent2: "#a5b0ff",
  pinIn: "#6b7590",
  pinOut: "#8d97b3",
  /** Workshop floor plates (src/canvas/FactoryFloor.tsx). */
  floorGap: "#0b0f16",
  floorPlate: "#11161f",
  floorRivet: "#1b2230",
  /** Workshop belt bed under each trace. */
  bed: "#0d1118",
};

/** One cool-grey finish ramp, derived in OKLCH (H240°) and serialized for Three/mixHex.
 * Engraving stays darkest; a readable graphite skirt joins the ceramic cap to the work surface.
 * Signal colours remain independent of this permanent housing treatment.
 */
export const MACHINE_FINISH = {
  ceramic: "#b3c0c9",
  base: "#42525e",
  ink: "#202f39",
  secondary: "#354653",
  edge: "#6f808c",
  recess: "#17252e",
};

/** Restrained conductor and control colours against the physical finishes. */
export const MACHINE_SIGNAL = {
  high: "#54caa2",
  low: "#7c91a1",
  bus: "#80b6cd",
  x: "#d6ae6c",
};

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
export const topHex = (hue: string, on = false, factory = false) => mixHex(hue, factory ? "#11151f" : "#151a26", on ? 0.5 : 0.74);
/** Side band colour of a token. */
export const sideHex = (hue: string) => mixHex(hue, "#05070b", 0.66);
/** Gate name ink. */
export const gateInk = (hue: string, on: boolean) =>
  mixHex(MACHINE_FINISH.ink, on ? "#1e6656" : hue, on ? 0.18 : 0.06);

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

/** The thin highlight along the edge that faces the top of the screen (token-rim-N gradients). */
function rim(ctx: CanvasRenderingContext2D, d: Path2D, rot: Rot, W: number, H: number) {
  const [x1, y1, x2, y2] = ([[0, 0, 0, 1], [0, 0, 1, 0], [0, 1, 0, 0], [1, 0, 0, 0]] as const)[rot];
  const g = ctx.createLinearGradient(x1 * W, y1 * H, x2 * W, y2 * H);
  g.addColorStop(0, "rgba(255,255,255,0.22)");
  g.addColorStop(0.4, "rgba(255,255,255,0)");
  ctx.strokeStyle = g;
  ctx.lineWidth = 0.8;
  ctx.stroke(d);
}

function token(ctx: CanvasRenderingContext2D, d: string, hue: string, rot: Rot, W: number, H: number) {
  const p = P(d);
  // The lit ceramic mesh supplies the surface. Decals carry only engraving,
  // leaving the housing free to catch the same light as its bevel and sides.
  ctx.strokeStyle = mixHex(MACHINE_FINISH.edge, hue, 0.12);
  ctx.lineWidth = 0.65;
  ctx.stroke(p);
  rim(ctx, p, rot, W, H);
}

function pinLabels(ctx: CanvasRenderingContext2D, pins: PinSpec[], W: number, H: number, rot: Rot, tiny = false) {
  setFont(ctx, `600 ${tiny ? 5.75 : 6.25}px Inter, sans-serif`, 0.1);
  ctx.fillStyle = MACHINE_FINISH.secondary;
  ctx.textBaseline = "middle";
  for (const p of pins) {
    if (!p.label && !p.clock) continue;
    const x = p.side === "l" ? 4 : p.side === "r" ? W - 4 : p.at * G;
    const y = p.side === "t" ? 7 : p.side === "b" ? H - 5 : p.at * G;
    if (p.clock && p.side === "l") {
      ctx.strokeStyle = MACHINE_FINISH.secondary;
      ctx.lineWidth = 1;
      ctx.stroke(P(`M0 ${y - 3.5} L5 ${y} L0 ${y + 3.5}`));
      continue;
    }
    upright(ctx, rot, x, y, () => {
      ctx.textAlign = p.side === "l" ? "left" : p.side === "r" ? "right" : "center";
      ctx.fillText(p.label ?? "", x, y);
    });
  }
}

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

/** Transparent engraving over a lit gate shell. Two variants per shape: output 0 / 1. */
export function gateDecal(kind: string, W: number, H: number, rot: Rot, on: boolean, bits: number, factory = false): Decal {
  return makeDecal(`g|${kind}|${W}|${H}|${rot}|${on ? 1 : 0}|${bits}|${factory ? 1 : 0}`, W, H, 2, (ctx) => {
    const hue = GATE_HUE[kind] ?? "#a9b1d6";
    const { d, bw, bubble, r } = gateGeom(kind, W, H);
    // (the XOR back arc is its own little 3D piece, so nothing floats outside the body when tilted)
    token(ctx, d, hue, rot, bw, H);
    if (bubble) token(ctx, circ(bw + r + 0.5, H / 2, r), hue, rot, bw, H);
    // A small inset status mark keeps state visible without recolouring the shell.
    ctx.strokeStyle = on ? "#277b64" : MACHINE_FINISH.secondary;
    ctx.lineWidth = 1.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(bw * 0.72, H / 2);
    ctx.lineTo(bw * 0.82, H / 2);
    ctx.stroke();
    if (kind !== "not" && kind !== "buf" && W >= 30) {
      const tx = kind === "xor" || kind === "xnor" ? bw * 0.47 : bw * 0.42;
      upright(ctx, rot, tx, H / 2, () => {
        setFont(ctx, "700 7.5px Inter, sans-serif", 0.45);
        ctx.fillStyle = gateInk(hue, on);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(kind.toUpperCase() + (bits > 1 ? String(bits) : ""), tx, H / 2 + 0.5);
      });
    }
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
  chip?: { name: string; color?: string; glyph?: string; machineRole?: "scan" | "color" };
  factory?: boolean;
}

/** A key that changes exactly when the drawn top face changes. */
export function topKey(t: TopInput) {
  const s = Object.entries(t.sig)
    .filter(([k]) => sigShown(t, k))
    .map(([k, v]) => `${k}${v.v}.${v.u}`)
    .join(",");
  return `${t.part.kind}|${t.w}|${t.h}|${t.part.rot}|${JSON.stringify(t.props)}|${t.inputDriven ? "driven" : t.input ?? ""}|${s}|${t.chip?.name ?? ""}|${t.chip?.color ?? ""}|${t.chip?.glyph ?? ""}|${t.chip?.machineRole ?? ""}|${t.factory ? 1 : 0}`;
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

/** Engraved ceramic shells with dark inset controls and displays. */
export function partDecal(t: TopInput): Decal {
  const { part, props, pins, sig } = t;
  const W = t.w * G;
  const H = t.h * G;
  const rot = part.rot;
  const cx = W / 2;
  const cy = H / 2;
  const pad = part.kind === "led" ? W * 0.5 : 2;
  return makeDecal(topKey(t), W, H, pad, (ctx) => {
    const box = (hue: string, extra?: () => void) => {
      token(ctx, rr(0, 0, W, H, 5), hue, rot, W, H);
      extra?.();
    };
    if (t.inputDriven && ["switch", "button", "number"].includes(part.kind)) {
      const display = drivenInputDisplay(sig.o, part.kind === "number" ? Number(props.bits ?? 4) : 1);
      const radius = part.kind === "switch" ? H / 2 : 5;
      token(ctx, rr(0, 0, W, H, radius), "#5b6478", rot, W, H);
      ctx.fillStyle = MACHINE_FINISH.recess;
      ctx.fill(P(rr(3, 3, W - 6, H - 6, Math.max(2, radius - 3))));
      upright(ctx, rot, cx, cy, () => {
        setFont(ctx, `600 11px ${MONO}`);
        ctx.fillStyle = display.tone === "unknown" ? MACHINE_SIGNAL.x : display.tone === "high" ? MACHINE_SIGNAL.high : display.tone === "bus" ? MACHINE_SIGNAL.bus : MACHINE_SIGNAL.low;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(display.text, cx, cy + 0.5);
      });
      return;
    }
    switch (part.kind) {
      case "switch": {
        const on = (t.input ?? 0) === 1;
        const p = P(rr(0, 0, W, H, H / 2));
        const track = P(rr(2, 2, W - 4, H - 4, H / 2 - 2));
        ctx.fillStyle = MACHINE_FINISH.recess;
        ctx.fill(track);
        if (on) {
          ctx.fillStyle = hexA(MACHINE_SIGNAL.high, 0.12);
          ctx.fill(track);
        }
        ctx.strokeStyle = MACHINE_FINISH.edge;
        ctx.lineWidth = 0.8;
        ctx.stroke(p);
        ctx.save();
        if (on) {
          ctx.shadowColor = MACHINE_SIGNAL.high;
          ctx.shadowBlur = 1.5;
        }
        ctx.fillStyle = on ? MACHINE_SIGNAL.high : PAL.knob;
        ctx.fill(P(circ(H / 2 + (on ? W - H : 0), H / 2, H / 2 - 4)));
        ctx.restore();
        setFont(ctx, `700 8px ${MONO}`);
        ctx.fillStyle = on ? MACHINE_SIGNAL.high : PAL.text2;
        ctx.textAlign = on ? "left" : "right";
        ctx.textBaseline = "middle";
        ctx.fillText(on ? "1" : "0", on ? 7 : W - 7, cy + 0.5);
        return;
      }
      case "button": {
        const on = (t.input ?? 0) === 1;
        const p = P(rr(0, 0, W, H, 5));
        ctx.fillStyle = MACHINE_FINISH.recess;
        ctx.fill(P(rr(2, 2, W - 4, H - 4, 4)));
        ctx.strokeStyle = MACHINE_FINISH.edge;
        ctx.lineWidth = 0.8;
        ctx.stroke(p);
        ctx.fillStyle = on ? MACHINE_SIGNAL.high : PAL.btnCap;
        ctx.fill(P(rr(4, on ? 4 : 2.5, W - 8, H - 6.5, 4)));
        return;
      }
      case "number": {
        const bits = Number(props.bits ?? 4);
        box("#5b6478", () => {
          ctx.fillStyle = MACHINE_FINISH.recess;
          ctx.fill(P(rr(4, 3, W - 8, H - 6, 3)));
          setFont(ctx, `600 11px ${MONO}`);
          ctx.fillStyle = MACHINE_SIGNAL.bus;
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
        box("#5b6478", () => {
          ctx.strokeStyle = on ? "#277b64" : MACHINE_FINISH.secondary;
          ctx.lineWidth = 1.5;
          ctx.lineCap = "round";
          ctx.stroke(P(`M6 ${cy + 4} h4 v-8 h5 v8 h5 v-8 h4`));
        });
        return;
      }
      case "const": {
        const bits = Number(props.bits ?? 1);
        const val = Number(props.value ?? 1) & mask(bits);
        const p = P(rr(1, 2, W - 2, H - 4, (H - 4) / 2));
        ctx.strokeStyle = MACHINE_FINISH.edge;
        ctx.lineWidth = 0.65;
        ctx.stroke(p);
        setFont(ctx, `600 9px ${MONO}`);
        ctx.fillStyle = bits === 1 ? (val ? "#277b64" : MACHINE_FINISH.ink) : "#285976";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(bits > 4 ? val.toString(16).toUpperCase() : String(val), cx, cy + 0.5);
        return;
      }
      case "led": {
        const s = sig.i;
        const on = !!s && !s.u && s.v === 1;
        const col = String(props.color ?? "#34f5a0");
        const unknown = !!s && !!s.u;
        const r = W / 2;
        if (on) {
          const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 1.9);
          g.addColorStop(0, hexA(col, 0.35));
          g.addColorStop(0.35, hexA(col, 0.35));
          g.addColorStop(1, hexA(col, 0));
          ctx.fillStyle = g;
          ctx.fill(P(circ(cx, cy, r * 1.9)));
        }
        const p = P(circ(cx, cy, r - 0.6));
        ctx.fillStyle = t.factory ? "#171c28" : PAL.partBg;
        ctx.fill(p);
        ctx.strokeStyle = unknown ? PAL.x : on ? col : PAL.partStroke;
        ctx.lineWidth = 1.2;
        ctx.stroke(p);
        ctx.fillStyle = on ? col : PAL.ledOff;
        ctx.fill(P(circ(cx, cy, r - 3.4)));
        return;
      }
      case "probe": {
        const s = sig.i;
        const bits = Number(props.bits ?? 4);
        const p = P(rr(0, 0, W, H, 4));
        ctx.fillStyle = PAL.lcdBg;
        ctx.fill(p);
        ctx.strokeStyle = PAL.partStroke;
        ctx.lineWidth = 1.2;
        ctx.stroke(p);
        upright(ctx, rot, cx, cy, () => {
          setFont(ctx, `600 11px ${MONO}`);
          ctx.fillStyle = s?.u ? PAL.x : PAL.lcdInk;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(s ? formatValue(s.v, s.u, bits, String(props.format ?? "dec")) : "—", cx, cy + 0.5);
        });
        return;
      }
      case "screen": {
        const inset = 4;
        const area = Math.min(W, H) - inset * 2 - 6;
        const ox = W - area - inset - 1;
        const oy = (H - area) / 2;
        const p = P(rr(0, 0, W, H, 6));
        ctx.strokeStyle = MACHINE_FINISH.edge;
        ctx.lineWidth = 0.8;
        ctx.stroke(p);
        ctx.fillStyle = "#050608";
        ctx.fill(P(rr(ox - 1, oy - 1, area + 2, area + 2, 2)));
        pinLabels(ctx, pins, W, H, rot);
        return;
      }
      case "seg7": {
        const col = String(props.color ?? "#ff5a5f");
        const on = "abcdefg".split("").map((c) => sig[c]?.v === 1 && !sig[c]?.u);
        box("#5b6478", () => {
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
        box("#5b6478", () => {
          ctx.fillStyle = PAL.lcdBg;
          ctx.fill(P(rr(5, 5, W - 10, H - 10, 3)));
          segments(ctx, on, col, 13, 10, (H - 20) / 18);
        });
        return;
      }
      case "split":
      case "merge": {
        const isSplit = part.kind === "split";
        const busX = isSplit ? 3 : W - 3;
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = MACHINE_SIGNAL.bus;
        ctx.fill(P(rr(busX - 2.5, G * 0.5, 5, H - G, 2.5)));
        ctx.globalAlpha = 1;
        for (const x of pins) {
          if (x.width !== 1) continue;
          ctx.strokeStyle = sigHex(sig[x.id]);
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(isSplit ? busX : 0, x.at * G);
          ctx.lineTo(isSplit ? W : busX, x.at * G);
          ctx.stroke();
          upright(ctx, rot, isSplit ? W - 3 : 3, x.at * G - 4, () => {
            setFont(ctx, "500 5.5px Inter, sans-serif", 0.11);
            ctx.fillStyle = PAL.text2;
            ctx.textAlign = isSplit ? "right" : "left";
            ctx.textBaseline = "alphabetic";
            ctx.fillText(x.label ?? "", isSplit ? W - 2 : 2, x.at * G - 3.5);
          });
        }
        ctx.strokeStyle = MACHINE_SIGNAL.bus;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(isSplit ? 0 : busX, G);
        ctx.lineTo(isSplit ? busX : W, G);
        ctx.stroke();
        return;
      }
      case "mux":
      case "demux": {
        const inset = Math.min(9, H * 0.2);
        const d = part.kind === "mux" ? `M0 0 L${W} ${inset} L${W} ${H - inset} L0 ${H} Z` : `M0 ${inset} L${W} 0 L${W} ${H} L0 ${H - inset} Z`;
        token(ctx, d, BLOCK_HUE[part.kind]!, rot, W, H);
        pinLabels(ctx, pins, W, H, rot);
        return;
      }
      default: {
        const isChip = part.kind === "chip";
        const title = isChip ? chipCaption(t.chip?.name ?? "CHIP", t.chip?.glyph, W, H, rot, pins) : (TITLES[part.kind] ?? part.kind.toUpperCase());
        const hue = blockHue(part, t.chip?.color);
        const out = sig.o ?? sig.q;
        const stored = (part.kind === "reg" || part.kind === "counter") && out ? formatValue(out.v, out.u, out.w, out.w > 4 ? "hex" : "dec") : null;
        const symbol = title !== null && (isChip ? chipCaptionIsSymbol(title) : title.length <= 2);
        box(hue, () => {
          upright(ctx, rot, cx, cy, () => {
            const purpose = t.chip?.machineRole;
            const showMark = !!purpose && W >= 54 && H >= 48;
            if (showMark) {
              // Permanent purpose markings, independent of the gate's transient signal colour.
              ctx.fillStyle = MACHINE_FINISH.recess;
              ctx.fill(P(rr(cx - 17, cy - 19, 34, 29, 5)));
              if (purpose === "scan") {
                ctx.strokeStyle = mixHex(hue, "#ffffff", .22);
                ctx.lineWidth = 1.5; ctx.lineCap = "round"; ctx.lineJoin = "round";
                ctx.stroke(P(`M${cx - 11} ${cy - 12} h22 v7 h-22 v7 h22`));
                ctx.fillStyle = MACHINE_SIGNAL.high;
                ctx.fill(P(circ(cx + 11, cy + 2, 2)));
              } else {
                for (const [index, color] of ["#df8a83", "#80c6a3", "#80b6dc"].entries()) {
                  ctx.fillStyle = color;
                  ctx.fill(P(rr(cx - 12 + index * 9, cy - 13, 6, 16, 2)));
                }
              }
            }
            setFont(ctx, symbol ? "600 15px Inter, sans-serif" : "700 8.5px Inter, sans-serif", symbol ? 0 : 0.51);
            ctx.fillStyle = MACHINE_FINISH.ink;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            if (title) ctx.fillText(title, cx, showMark ? cy + 20 : stored !== null ? cy - 5 : cy + 0.5);
            if (stored !== null) {
              const readoutWidth = Math.min(W - 12, Math.max(W * 0.56, stored.length * 5.5 + 8));
              ctx.fillStyle = MACHINE_FINISH.recess;
              ctx.fill(P(rr(cx - readoutWidth / 2, cy + 1, readoutWidth, 12, 3)));
              setFont(ctx, `600 9px ${MONO}`);
              ctx.fillStyle = out?.u ? PAL.x : PAL.text;
              ctx.fillText(stored, cx, cy + 7);
            }
          });
          pinLabels(ctx, pins, W, H, rot);
        });
      }
    }
  });
}

function hexA(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

/** Flat text on the floor, styled like the 2D part labels (500 9px Inter, --text-2). */
export function floorLabel(text: string, color = PAL.text2, weight = 500): Decal {
  const key = `lbl|${text}|${color}|${weight}`;
  const hit = decals.get(key);
  if (hit) return hit;
  const probe = document.createElement("canvas").getContext("2d")!;
  setFont(probe, `${weight} 9px Inter, sans-serif`, 0.09);
  const tw = Math.ceil(probe.measureText(text).width) + 2;
  return makeDecal(key, tw, 12, 0, (ctx) => {
    setFont(ctx, `${weight} 9px Inter, sans-serif`, 0.09);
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
/** Workshop floor plate (one per 4 grid units), the same drawing as FactoryFloor's floorTile. */
export function plateFloorTexture() {
  if (plateTex) return plateTex;
  const N = 128;
  const k = N / 32;
  const c = document.createElement("canvas");
  c.width = c.height = N;
  const x = c.getContext("2d")!;
  x.fillStyle = PAL.floorGap;
  x.fillRect(0, 0, N, N);
  x.fillStyle = PAL.floorPlate;
  x.fill(P(rr(k, k, N - 2 * k, N - 2 * k, k * 1.6)));
  x.strokeStyle = "rgba(255,255,255,0.04)";
  x.lineWidth = k * 0.7;
  x.beginPath();
  x.moveTo(k * 2.5, k * 1.7);
  x.lineTo(N - k * 2.5, k * 1.7);
  x.stroke();
  x.fillStyle = PAL.floorRivet;
  x.fill(P(circ(k * 3, k * 3, k * 0.7)));
  x.fill(P(circ(N - k * 3, N - k * 3, k * 0.7)));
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
