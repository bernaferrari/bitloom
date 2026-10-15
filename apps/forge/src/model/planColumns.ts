/** Choose a trunk column; overlap counts are nonnegative and equal costs prefer the leftmost. */
export function chooseRouteColumn(
  lo: number,
  hi: number,
  target: number,
  overlaps: (column: number) => number,
): number {
  const ideal = Math.min(Math.max(target, lo), hi);
  let pick = ideal;
  let best = Infinity;
  const inspect = (column: number) => {
    const cost = overlaps(column) * 1000 + Math.abs(column - ideal);
    if (cost < best || (cost === best && column < pick)) {
      best = cost;
      pick = column;
    }
  };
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
