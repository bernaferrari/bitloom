export type EditorSelection = Readonly<{
  componentIds: readonly string[];
  wireIds: readonly string[];
}>;

export function applyMarqueeSelection(
  current: EditorSelection,
  hits: EditorSelection,
  additive: boolean,
): EditorSelection {
  if (!additive) {
    return { componentIds: [...hits.componentIds], wireIds: [...hits.wireIds] };
  }
  return {
    componentIds: [...new Set([...current.componentIds, ...hits.componentIds])],
    wireIds: [...new Set([...current.wireIds, ...hits.wireIds])],
  };
}

export function cycleSelectionId(
  hitIds: readonly string[],
  currentId: string | undefined,
  reverse = false,
): string | null {
  if (hitIds.length === 0) return null;
  if (hitIds.length === 1) return hitIds[0] ?? null;

  let index = currentId ? hitIds.indexOf(currentId) : -1;
  if (index < 0) index = reverse ? 0 : -1;
  index = reverse ? (index - 1 + hitIds.length) % hitIds.length : (index + 1) % hitIds.length;
  return hitIds[index] ?? null;
}
