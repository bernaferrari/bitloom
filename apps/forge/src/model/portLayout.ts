import type { PinSpec } from "./library";
import type { Side } from "./types";

export interface PackageDesign {
  ports: Record<string, { side: Side; at: number; group?: string }>;
  symbol: string;
  /** Keep packages on a board aligned even when the pin counts differ. */
  minSize?: number;
}
export function designGeometry(pins: PinSpec[], layout: PackageDesign, w: number, h: number) {
  const positions = new Set<string>();
  const locations = pins.map((pin) => {
    const item = Object.hasOwn(layout.ports, pin.id) ? layout.ports[pin.id] : undefined;
    const side = item?.side ?? pin.side;
    let at = item?.at ?? pin.at;
    while (positions.has(side + at)) at++;
    positions.add(side + at);
    if (side === "t" || side === "b") w = Math.max(w, at + 2);
    else h = Math.max(h, at + 2);
    return { ...pin, side, at };
  });
  const min = layout.minSize ?? 0;
  return { w: Math.max(14, w, min), h: Math.max(10, h, min), pins: locations };
}
export const sideNames = { l: "Left", r: "Right", t: "Top", b: "Bottom" };
export function locatePort(side: Side, at: number, w: number, h: number) {
  return {
    x: side === "l" ? 0 : side === "r" ? w : at,
    y: side === "t" ? 0 : side === "b" ? h : at,
  };
}
export function nearestPort(x: number, y: number, w: number, h: number) {
  const d = [x, w - x, y, h - y];
  const side = (["l", "r", "t", "b"] as const)[d.indexOf(Math.min(...d))]!;
  const vertical = side === "l" || side === "r";
  return { side, at: Math.min((vertical ? h : w) - 1, Math.max(1, Math.round(vertical ? y : x))) };
}
