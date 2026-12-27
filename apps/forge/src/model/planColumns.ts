/** Choose a trunk column; overlaps and extra penalties are nonnegative. Ties prefer the leftmost. */
export function chooseRouteColumn(
  lo: number,
  hi: number,
  target: number,
  overlaps: (column: number) => number,
  extraPenalty?: (column: number) => number,
  candidates?: ReadonlySet<number>,
): number {
  const ideal = Math.min(Math.max(target, lo), hi);
  let pick = ideal;
  let best = Infinity;
  const inspect = (column: number) => {
    const distance = Math.abs(column - ideal);
    const base = overlaps(column);
    // A proximity penalty can only increase the score. Skip the expensive
    // junction checks once the cheaper score alone has lost this column.
    if (base * 1000 + distance > best) return;
    const cost = (base + (extraPenalty?.(column) ?? 0)) * 1000 + distance;
    if (cost < best || (cost === best && column < pick)) {
      best = cost;
      pick = column;
    }
  };
  if (candidates) {
    // For a local edit, the previous winner represents every unchanged column.
    for (const column of candidates) inspect(column);
    return pick;
  }
  if (!Number.isInteger(lo) || !Number.isInteger(hi) || !Number.isInteger(ideal)) {
    // Keep the original accumulation and tie order for imported fractional coordinates.
    for (let column = lo; column <= hi; column++) inspect(column);
    return pick;
  }
  const farthest = Math.max(ideal - lo, hi - ideal);
  for (let distance = 0; distance <= farthest; distance++) {
    // Distance alone is a lower bound on cost; unseen columns cannot improve the best.
    if (distance > best) break;
    const left = ideal - distance;
    if (left >= lo && left <= hi) inspect(left);
    const right = ideal + distance;
    if (distance > 0 && right >= lo && right <= hi) inspect(right);
  }
  return pick;
}
