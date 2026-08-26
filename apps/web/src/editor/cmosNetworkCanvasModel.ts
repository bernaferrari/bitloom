import type { Fet } from "../lib/implementationDepth";

export function cmosCanvasWidth(width: number | undefined): number {
  return width ?? 280;
}

export function cmosCanvasHeight(height: number | undefined): number {
  return height ?? 200;
}

export function cmosDefaultStim(): Record<string, "0" | "1"> {
  return { A: "0", B: "0" };
}

export function cmosVddY(): number {
  return 28;
}

export function cmosGndY(height: number): number {
  return height - 28;
}

export function cmosOutX(width: number): number {
  return width - 48;
}

export function cmosOutY(height: number): number {
  return height / 2;
}

export function cmosInX(): number {
  return 36;
}

export function cmosInY(index: number): number {
  return 50 + index * 36;
}

export function cmosFetOn(
  stim: Record<string, "0" | "1"> | undefined,
  kind: "pmos" | "nmos",
  gate: string,
): boolean {
  if (!stim) return false;
  return kind === "nmos" ? stim[gate] === "1" : stim[gate] === "0";
}

export function cmosFetGlyph(
  f: Fet,
  i: number,
  kind: "pmos" | "nmos",
  layout: { vddY: number; outY: number },
): { f: Fet; x: number; y: number; on: boolean } {
  const x = 70 + (i % 2) * 70;
  const y =
    kind === "pmos"
      ? layout.vddY + 36 + Math.floor(i / 2) * 28
      : layout.outY + 24 + Math.floor(i / 2) * 28;
  return { f, x, y, on: false };
}

export function cmosYLabel(y: unknown): string {
  return `Y=${y}`;
}

export function cmosInputLabel(name: string, value: string | undefined): string {
  return `${name}=${value ?? "?"}`;
}

export function cmosFetLabel(kind: "pmos" | "nmos", gate: string): string {
  return `${kind === "pmos" ? "p" : "n"}/${gate}`;
}

export function cmosSupportTopic(): "hierarchy" {
  return "hierarchy";
}

export function cmosFetFill(kind: "pmos" | "nmos", on: boolean): string {
  if (!on) return "#1e293b";
  return kind === "pmos" ? "#0ea5e933" : "#f59e0b33";
}

export function cmosFetStroke(kind: "pmos" | "nmos", on: boolean): string {
  if (!on) return "#475569";
  return kind === "pmos" ? "#38bdf8" : "#fbbf24";
}
