/** A bounded inspection budget, independent of total circuit size. */
export interface InstrumentCandidate {
  id: string; x: number; y: number; width: number; height: number; visible: boolean;
}
export const INSTRUMENT_DETAIL_LIMIT = 12;
export function instrumentDetail(candidates: readonly InstrumentCandidate[], width: number, height: number, selected: ReadonlySet<string>, active: ReadonlySet<string>) {
  return new Set(candidates.filter(part => part.visible && part.x + part.width >= 0 && part.y + part.height >= 0 && part.x <= width && part.y <= height &&
    Math.min(part.width, part.height) >= (active.has(part.id) ? 48 : 60))
    .sort((a, b) => Number(selected.has(b.id)) - Number(selected.has(a.id)) ||
      Number(active.has(b.id)) - Number(active.has(a.id)) ||
      Math.hypot(a.x + a.width / 2 - width / 2, a.y + a.height / 2 - height / 2) - Math.hypot(b.x + b.width / 2 - width / 2, b.y + b.height / 2 - height / 2) || a.id.localeCompare(b.id))
    .slice(0, INSTRUMENT_DETAIL_LIMIT).map(part => part.id));
}
