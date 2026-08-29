export function firstResolvedFailOutput<T>(
  outs: readonly string[],
  resolve: (label: string) => T | null,
): { label: string; node: T } | null {
  for (const o of outs) {
    const node = resolve(o);
    if (node) return { label: o, node };
  }
  return null;
}

export function inspectFallbackLogic(val: string): "0" | "1" | "X" | "Z" {
  return val === "0" || val === "1" || val === "X" || val === "Z" ? val : "X";
}

export function failingOutputsForWhy(
  outLabel: string | undefined,
  checkOuts: readonly string[] | undefined,
  traceOuts: readonly string[] | undefined,
): string[] {
  if (outLabel != null && outLabel.length > 0) return [outLabel];
  return [...(checkOuts ?? traceOuts ?? [])];
}

export function failingWhyStatus(input: {
  row: number | undefined;
  hitLabel: string | null;
  failingVectorRow: string;
  whyCausal: string;
}): string {
  if (input.row != null) {
    return (
      input.failingVectorRow.replace("{n}", String(input.row + 1)) +
      (input.hitLabel ? ` · ${input.hitLabel}` : "")
    );
  }
  return input.whyCausal;
}

export function inspectFallbackSummary(input: {
  val: string;
  pretty: string;
  noProbe: string;
  fallback: string;
}): string {
  return (input.val === "?" ? input.noProbe : input.fallback)
    .replace("{pretty}", input.pretty)
    .replace("{val}", input.val);
}

export const WHY_OUTPUT_TYPES = new Set(["C-OUTPUT", "C-LED", "C-PIXEL", "C-BITBAR"]);
export const WHY_INPUT_TYPES = new Set(["C-INPUT", "C-BUTTON", "C-CLOCK", "C-CLOCKEN"]);

type LabeledPart = Readonly<{ id: string | number; typeId: string; label?: string }>;

export function componentIdByLabel(
  components: readonly LabeledPart[],
  label: string,
  kinds: ReadonlySet<string>,
): string | null {
  const want = label.toUpperCase();
  for (const part of components) {
    if (!kinds.has(part.typeId)) continue;
    if (String(part.label ?? "").toUpperCase() === want) return String(part.id);
  }
  return null;
}

export function resolveWhyNode(
  selectedId: string | null,
  pinMap: Readonly<Record<string, string>>,
  probeRows: readonly { node?: string }[],
): string | null {
  // Prefer selected component output net, else first probe
  if (selectedId) {
    const out = Object.keys(pinMap).find(
      (key) => key.startsWith(`${selectedId}.`) && /\.y$|\.q$|\.out$/i.test(key),
    );
    if (out) return pinMap[out] ?? null;
    // fallback any pin of component
    const any = Object.keys(pinMap).find((key) => key.startsWith(`${selectedId}.`));
    if (any) return pinMap[any] ?? null;
  }
  return probeRows[0]?.node ?? null;
}

export function resolveLabeledEmitterNode(
  label: string,
  pinMap: Readonly<Record<string, string>>,
  componentId: string | null,
  probeRows: readonly { name?: string; node?: string }[],
): string | null {
  if (componentId) {
    const keys = Object.keys(pinMap).filter((key) => key.startsWith(`${componentId}.`));
    const prefer = keys.find((key) => /\.(a|d|in|y|q)$/i.test(key)) ?? keys[0] ?? null;
    if (prefer) return pinMap[prefer] ?? null;
  }
  const want = label.toUpperCase();
  const row = probeRows.find(
    (entry) =>
      String(entry.name ?? "").toUpperCase() === want ||
      String(entry.node ?? "").toUpperCase() === want,
  );
  return row?.node ?? null;
}

export function applyFailVectorDrives(
  failIn: Readonly<Record<string, string>> | null | undefined,
  components: readonly LabeledPart[],
  currentDrives: Readonly<Record<string, string>>,
  inputKinds: ReadonlySet<string>,
): { applied: boolean; next: Record<string, string> } {
  if (!failIn) return { applied: false, next: { ...currentDrives } };
  const next = { ...currentDrives };
  let applied = false;
  for (const [lab, bit] of Object.entries(failIn)) {
    if (bit !== "0" && bit !== "1") continue;
    const id = componentIdByLabel(components, lab, inputKinds);
    if (!id) continue;
    next[id] = bit;
    applied = true;
  }
  return { applied, next };
}

export function selectFailOutputIds(
  outs: readonly string[] | null | undefined,
  components: readonly LabeledPart[],
  kinds: ReadonlySet<string>,
): readonly string[] {
  if (!outs?.length) return [];
  const ids: string[] = [];
  for (const lab of outs) {
    const id = componentIdByLabel(components, lab, kinds);
    if (id) ids.push(id);
  }
  return ids;
}

export function inspectFallbackStatus(
  hasProbe: boolean,
  pretty: string,
  val: string,
  explainEq: string,
  noExplanation: string,
): string {
  return hasProbe ? explainEq.replace("{pretty}", pretty).replace("{val}", val) : noExplanation;
}

export function inspectFallbackView(input: {
  val: string;
  pretty: string;
  noProbe: string;
  fallback: string;
  explainEq: string;
  noExplanation: string;
  hasProbe: boolean;
}): { summary: string; value: "0" | "1" | "X" | "Z"; status: string } {
  return {
    summary: inspectFallbackSummary(input),
    value: inspectFallbackLogic(input.val),
    status: inspectFallbackStatus(
      input.hasProbe,
      input.pretty,
      input.val,
      input.explainEq,
      input.noExplanation,
    ),
  };
}

export function ercLocateSelection(target: { kind: "component" | "wire"; id: string }): {
  selectedIds: string[];
  selectedWireIds: string[];
} {
  return target.kind === "component"
    ? { selectedIds: [target.id], selectedWireIds: [] }
    : { selectedIds: [], selectedWireIds: [target.id] };
}

export function inspectAssignStatus(pretty: string, value: string, template: string): string {
  return template.replace("{pretty}", pretty).replace("{value}", String(value));
}

export function applyStudioInspectNode(
  p: Readonly<{
    node: string;
    hasEngine: boolean;
    runSim: () => void;
    enableExplanation: () => boolean;
    applyDiagnostic: () => void;
    explanation: { summary: string; value: unknown } | null;
    pretty: string;
    probeRows: readonly { node: string; name: string; val: string }[];
    humanizeSummary: (summary: string) => string;
    assignTemplate: string;
    noProbe: string;
    fallback: string;
    explainEq: string;
    noExplanation: string;
    setExplanation: (explanation: {
      summary: string;
      value: "0" | "1" | "X" | "Z";
      node: string;
      drivers: readonly never[];
    }) => void;
    setStatus: (status: string) => void;
    openDebug: () => void;
    track: (node: string) => void;
  }>,
): void {
  if (!p.hasEngine) p.runSim();
  if (p.enableExplanation()) p.applyDiagnostic();
  if (p.explanation) {
    p.setExplanation({
      summary: p.humanizeSummary(p.explanation.summary),
      value: inspectFallbackLogic(String(p.explanation.value)),
      node: p.node,
      drivers: [],
    });
    p.setStatus(inspectAssignStatus(p.pretty, String(p.explanation.value), p.assignTemplate));
  } else {
    // Stranger-safe fallback when engine explain is unavailable for this net
    const row = p.probeRows.find((entry) => entry.node === p.node || entry.name === p.node);
    const fallback = inspectFallbackView({
      val: row ? String(row.val) : "?",
      pretty: p.pretty,
      noProbe: p.noProbe,
      fallback: p.fallback,
      explainEq: p.explainEq,
      noExplanation: p.noExplanation,
      hasProbe: !!row,
    });
    p.setExplanation({
      summary: fallback.summary,
      value: fallback.value,
      node: p.node,
      drivers: [],
    });
    p.setStatus(fallback.status);
  }
  p.openDebug();
  p.track(p.node);
}

export function locateErcTarget(
  objectId: string | undefined,
  components: readonly { id: string | number }[],
  wires: readonly { id: string | number }[],
): { kind: "component" | "wire"; id: string } | null {
  if (!objectId) return null;
  const component = components.find((candidate) => String(candidate.id) === objectId);
  if (component) return { kind: "component", id: String(component.id) };
  const wire = wires.find((candidate) => String(candidate.id) === objectId);
  if (wire) return { kind: "wire", id: String(wire.id) };
  return null;
}
