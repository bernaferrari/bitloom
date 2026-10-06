/** Search and tile navigation share the visible catalog order. */
export function paletteNavigationIndex(
  key: string,
  current: number,
  count: number,
  browsing = true,
): number | null {
  if (!count) return null;
  const index = Number.isFinite(current)
    ? Math.max(0, Math.min(count - 1, Math.trunc(current)))
    : 0;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  if (key === "ArrowDown" || key === "ArrowRight")
    return browsing ? Math.min(count - 1, index + 1) : 0;
  if (key === "ArrowUp" || key === "ArrowLeft")
    return browsing ? Math.max(0, index - 1) : count - 1;
  return null;
}
