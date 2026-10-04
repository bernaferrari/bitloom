/** Fit labels without distorting glyphs or letting names cover nearby pins. */
export function fitCanvasText(
  text: string,
  maxWidth: number,
  measure: (text: string) => number,
): string {
  if (maxWidth <= 0) return "";
  if (measure(text) <= maxWidth) return text;
  const ellipsis = "…";
  if (measure(ellipsis) > maxWidth) return "";
  const characters = Array.from(text);
  let low = 0;
  let high = characters.length;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (measure(characters.slice(0, mid).join("") + ellipsis) <= maxWidth) low = mid;
    else high = mid - 1;
  }
  return characters.slice(0, low).join("") + ellipsis;
}

/** Keep known bus readings compact while preserving four-state data. */
export function packedWireValueLabel(value: string): string {
  if (value.length <= 1) return "";
  if (/^[01]+$/.test(value))
    return `0x${BigInt(`0b${value}`)
      .toString(16)
      .toUpperCase()
      .padStart(Math.ceil(value.length / 4), "0")}`;
  if (/^X+$/.test(value)) return "X";
  if (/^Z+$/.test(value)) return "Z";
  return value.replace(/(.{4})(?=.)/g, "$1 ");
}

/** Labels belong on a segment, not on the bend or terminal of a wire. */
export function wireLabelSegment(points: readonly { x: number; y: number }[]) {
  let longest = 0;
  let anchor = { x: points[0]?.x ?? 0, y: points[0]?.y ?? 0, width: 0 };
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!;
    const b = points[i]!;
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    if (length > longest) {
      longest = length;
      anchor = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, width: Math.abs(b.x - a.x) };
    }
  }
  return anchor;
}
