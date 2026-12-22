import type { Project } from "./types";
export type Lanes = 16 | 64 | 256;
export function lanes(p: Project): Lanes {
  const type = p.circuits.gpu?.parts.find((part) => part.id === "simd")?.props.circuit;
  return type === "plane" ? 256 : type === "band" ? 64 : 16;
}
export function lanePath(width: Lanes, x: number, y: number) {
  return [
    "gpu",
    "simd",
    ...(width === 256 ? ["band" + (y >> 2)] : []),
    ...(width > 16 ? ["strip" + (y % 4)] : []),
    "quad" + (x >> 2),
    "lane" + (x % 4),
  ];
}

export function laneNumber(width: Lanes, x: number, y: number) {
  return (y * 16 + x) % width;
}
export function instanceLabel(path: string[]) {
  const tail = path.at(-1);
  if (path[0] !== "gpu" || path[1] !== "simd" || !tail) return undefined;
  const index = (prefix: string) => Number(path.find((s) => s.startsWith(prefix))?.at(-1) ?? 0);
  const row = index("band") * 4 + index("strip");
  const first = row * 16 + index("quad") * 4;
  if (/^strip[0-3]$/.test(tail)) return "Row " + row;
  if (/^quad[0-3]$/.test(tail)) return "Lanes " + first + "–" + (first + 3);
  if (/^lane[0-3]$/.test(tail)) return "Lane " + (first + index("lane"));
  return undefined;
}
