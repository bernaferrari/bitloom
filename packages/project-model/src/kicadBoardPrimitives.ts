import type { BoardPadGeometry, BoardPoint, CopperLayer } from "./boardTypes";

/** KiCad PCB coordinates use signed 32-bit nanometers. */
export const KICAD_MAX_MM = 2147.483647;

export function kicadExtentInRange(
  point: BoardPoint,
  halfWidthMm: number,
  halfHeightMm = halfWidthMm,
): boolean {
  return (
    [point.x, point.y, halfWidthMm, halfHeightMm].every(Number.isFinite) &&
    Math.abs(point.x) + halfWidthMm <= KICAD_MAX_MM &&
    Math.abs(point.y) + halfHeightMm <= KICAD_MAX_MM
  );
}

export function kicadPadInRange(pad: BoardPadGeometry): boolean {
  if (pad.shape === "circle") return kicadExtentInRange(pad.positionMm, pad.sizeMm.x / 2);
  const radians = (pad.rotationDeg * Math.PI) / 180;
  const cos = Math.abs(Math.cos(radians));
  const sin = Math.abs(Math.sin(radians));
  return kicadExtentInRange(
    pad.positionMm,
    (cos * pad.sizeMm.x + sin * pad.sizeMm.y) / 2,
    (sin * pad.sizeMm.x + cos * pad.sizeMm.y) / 2,
  );
}

export function kicadNumber(value: number): string {
  const rounded = Math.round(value * 1e6) / 1e6;
  return rounded.toFixed(6).replace(/\.?0+$/, "") || "0";
}

export function kicadAngle(clockwiseDegrees: number): string {
  const angle = ((-clockwiseDegrees % 360) + 360) % 360;
  return angle.toFixed(9).replace(/\.?0+$/, "") || "0";
}

/** KiCad's lexer recognizes escaped quotes, backslashes, tabs and newlines. */
export function kicadString(value: string): string {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/\t/g, "\\t")}"`;
}

export function copperLayerMap(
  copper: readonly CopperLayer[],
): Map<string, { name: string; ordinal: number }> {
  return new Map(
    copper.map((layer, index) => [
      layer.id,
      {
        name: index === 0 ? "F.Cu" : index === copper.length - 1 ? "B.Cu" : `In${index}.Cu`,
        ordinal: index === 0 ? 0 : index === copper.length - 1 ? 2 : (index + 1) * 2,
      },
    ]),
  );
}

/** Stable opaque identifiers, scoped by board and object kind. These are not security tokens. */
export function createKiCadIds(boardId: string): (kind: string, objectId: string) => string {
  const allocated = new Map<string, string>();
  const ids = new Map<string, string>();
  return (kind, objectId) => {
    const key = JSON.stringify([boardId, kind, objectId]);
    const existing = ids.get(key);
    if (existing) return existing;
    let salt = 0;
    let uuid: string;
    do {
      const input = `${key}:${salt++}`;
      const words = [0x811c9dc5, 0x9e3779b9, 0x85ebca6b, 0xc2b2ae35]
        .map((seed) => {
          let hash = seed;
          for (let index = 0; index < input.length; index++)
            hash = Math.imul(hash ^ input.charCodeAt(index), 0x01000193);
          return (hash >>> 0).toString(16).padStart(8, "0");
        })
        .join("");
      uuid = `${words.slice(0, 8)}-${words.slice(8, 12)}-4${words.slice(13, 16)}-a${words.slice(17, 20)}-${words.slice(20)}`;
    } while (allocated.has(uuid));
    allocated.set(uuid, key);
    ids.set(key, uuid);
    return uuid;
  };
}

export function byId<T extends { id: string }>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

export function kicadBaseName(name: string): string {
  const base =
    name
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9_-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 100)
      .replace(/-+$/g, "") || "signal-foundry-board";
  return /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(base) ? `board-${base}` : base;
}
