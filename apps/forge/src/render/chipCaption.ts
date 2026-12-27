import { G, type Rot } from "../model/types";
import type { PinSpec } from "../model/library";

type TextStyle = "caption" | "pin";
type Measure = (text: string, style: TextStyle) => number;
const segments = new Intl.Segmenter(undefined, { granularity: "grapheme" });
const letters = (text: string) => Array.from(segments.segment(text), ({ segment }) => segment);
let context: OffscreenCanvasRenderingContext2D | null | undefined;
export const chipCaptionIsSymbol = (text: string) => text.length <= 2 && !text.endsWith("…");

/** Canvas metrics avoid measuring SVG layout or scheduling a second React render. */
const measure: Measure = (text, style) => {
  if (context === undefined) context = typeof OffscreenCanvas === "undefined" ? null : new OffscreenCanvas(1, 1).getContext("2d");
  const symbol = style === "caption" && chipCaptionIsSymbol(text);
  const size = style === "pin" ? 6 : symbol ? 15 : 8.5;
  const tracking = style === "pin" ? 0.02 : symbol ? 0 : 0.06;
  if (context) context.font = `${style === "pin" ? 500 : symbol ? 600 : 700} ${size}px Inter, sans-serif`;
  const count = letters(text).length;
  return (context ? context.measureText(text).width : count * size * 0.9) + Math.max(0, count - 1) * size * tracking;
};

/** A chip's central mnemonic yields to its ports; names remain available in the Inspector. */
export function chipCaption(name: string, glyph: string | undefined, W: number, H: number, rot: Rot, pins: PinSpec[], textWidth: Measure = measure): string | null {
  const title = glyph?.trim() || letters(name.trim()).slice(0, 4).join("").toUpperCase() || "CHIP";
  const width = rot % 2 ? H : W;
  const height = rot % 2 ? W : H;
  const cx = width / 2;
  const cy = height / 2 + 0.5;
  const rowDistance = chipCaptionIsSymbol(title) ? 13 : 9;
  let left = 2;
  let right = width - 2;
  for (const pin of pins) {
    if (!pin.label || pin.clock) continue;
    const x = pin.side === "l" ? 4 : pin.side === "r" ? W - 4 : pin.at * G;
    const y = pin.side === "t" ? 7 : pin.side === "b" ? H - 5 : pin.at * G;
    const [px, py] = ([[x, y], [H - y, x], [W - x, H - y], [y, W - x]] as const)[rot];
    // Both labels are kept upright by the renderer, including when the body rotates.
    if (Math.abs(py - cy) > rowDistance) continue;
    const labelWidth = textWidth(pin.label, "pin");
    const labelLeft = px - (pin.side === "r" ? labelWidth : pin.side === "l" ? 0 : labelWidth / 2);
    const labelRight = labelLeft + labelWidth;
    if (labelRight <= cx) left = Math.max(left, labelRight + 4);
    else if (labelLeft >= cx) right = Math.min(right, labelLeft - 4);
    else return null;
  }
  const available = Math.max(0, 2 * Math.min(cx - left, right - cx));
  if (textWidth(title, "caption") <= available) return title;
  const short = letters(title);
  while (short.length > 1) {
    short.pop();
    const candidate = `${short.join("")}…`;
    if (textWidth(candidate, "caption") <= available) return candidate;
  }
  return null;
}

/** One fill avoids antialiasing seams between adjacent cells at fractional zoom. */
export function packageMark(symbol: string) {
  let path = "";
  for (let i = 0; i < 64; i++) {
    if (symbol[i] === "1") path += `M${i % 8} ${Math.floor(i / 8)}h1v1h-1z`;
  }
  return path;
}

/** The same eight-pixel mark and text baseline in SVG and on the 3D package decal. */
export function packagePrint(width: number, height: number, name: string) {
  const pixel = Math.min(width, height) * 0.045;
  return {
    pixel,
    left: width / 2 - 4 * pixel,
    top: height / 2 - 5.8 * pixel,
    baseline: height * 0.775,
    fontSize: Math.min(20, height * 0.125, (width * 0.8) / (Math.max(1, name.length) * 0.58)),
  };
}
