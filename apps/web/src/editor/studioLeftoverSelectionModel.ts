export function styleClipboardReady(
  style: Readonly<{ label?: string; variant?: string }> | null,
): boolean {
  return Boolean(style && (style.label || style.variant));
}

export function replaceTypeGate(
  typeId: string | null | undefined,
  selectedCount: number,
): "placeFirst" | "selectReplace" | "ok" {
  if (!typeId) return "placeFirst";
  if (!selectedCount) return "selectReplace";
  return "ok";
}

export function clearSelectionNeeded(
  selectedIds: readonly string[],
  selectedWireIds: readonly string[],
  selectedGroupId: string | null,
): boolean {
  return Boolean(selectedIds.length || selectedWireIds.length || selectedGroupId);
}

export function alignSelectionReady(count: number): boolean {
  return count >= 2;
}

export function distributeSelectionReady(count: number): boolean {
  return count >= 3;
}

export function growSelectionNeeded(
  selectedIds: readonly string[],
  selectedWireIds: readonly string[],
): boolean {
  return Boolean(selectedIds.length || selectedWireIds.length);
}

export function cycleSelectionCandidates(
  hits: readonly string[],
  allIds: readonly string[],
): readonly string[] {
  return hits.length > 0 ? hits : allIds;
}

export function deletedSelectionStatus(
  labels: Readonly<{ parts: string; wires: string; skipped: string }>,
  selectedPartCount: number,
  deletedParts: string,
  locked: string,
  nothing: string,
): string {
  const detail = [labels.parts, labels.wires].filter(Boolean).join(" + ");
  return (
    [labels.parts || labels.wires ? deletedParts.replace("{detail}", detail) : "", labels.skipped]
      .filter(Boolean)
      .join(" · ") || (selectedPartCount ? locked : nothing)
  );
}

export function versionsStorageKey(projectId: string, circuitId: string): string {
  return `cs:versions:${projectId}:${circuitId}`;
}

export function parseNamedVersions<T>(raw: string | null): T[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export function autoCheckpointShouldSkip(sig: string, lastSig: string, empty: boolean): boolean {
  return !sig || sig === lastSig || empty;
}

export function circuitSignatureFrom(
  components: readonly Readonly<{
    id: string;
    typeId: string;
    x: number;
    y: number;
    label?: string;
    inputValue?: string;
  }>[],
  wires: readonly Readonly<{ id: string; points: readonly number[] }>[],
): string {
  const comps = components
    .map((c) => `${c.id}:${c.typeId}:${c.x},${c.y}:${c.label}:${c.inputValue ?? ""}`)
    .sort()
    .join("|");
  const wireSig = wires
    .map((w) => `${w.id}:${w.points.join(",")}`)
    .sort()
    .join("|");
  return `${comps}#${wireSig}`;
}
