import { uiText as t, type LocaleId } from "../lib/i18n";
import { predictionMismatchLines } from "../lib/predGate";
import {
  failingOutputsForWhy,
  failingWhyStatus,
  firstResolvedFailOutput,
  selectFailOutputIds,
  WHY_OUTPUT_TYPES,
} from "./studioInspectExplain";

export function formatPredMismatchStatusLine(
  locked: boolean,
  draft: unknown,
  result: {
    failOutputs?: string[];
    failRow?: number;
    rows?: { actual?: Record<string, string>; expected?: Record<string, string>; ok?: boolean }[];
  },
  locale: LocaleId,
): string | null {
  if (!locked) return null;
  // The saved prediction describes the first stimulus. A later failing vector
  // must never be compared with that earlier prediction.
  if (result.failRow !== undefined && result.failRow !== 0) return null;
  const row = result.rows?.[0];
  if (!row || row.ok !== false) return null;
  const lines = predictionMismatchLines(
    draft as never,
    result.failOutputs,
    (row?.actual ?? null) as Record<string, string> | null,
    (row?.expected ?? null) as Record<string, string> | null,
  );
  if (!lines.length) return null;
  const first = lines[0]!;
  const head = t("status.predMismatch", locale)
    .replace("{out}", first.out)
    .replace("{predicted}", first.predicted)
    .replace("{actual}", first.actual);
  return `${head} · ${t("status.predMismatchHint", locale)}`;
}

export function applySelectFailOutputs(
  outs: string[] | null | undefined,
  components: readonly { id: unknown; typeId: string; label?: string }[],
  setSelectedIds: (ids: string[]) => void,
  setSelectedWireIds: (ids: string[]) => void,
): boolean {
  const ids = selectFailOutputIds(
    outs,
    components.map((component) => ({ ...component, id: String(component.id) })),
    WHY_OUTPUT_TYPES,
  );
  if (!ids.length) return false;
  setSelectedIds([...ids]);
  setSelectedWireIds([]);
  return true;
}

export function applyAskWhyOnFail(p: {
  locale: LocaleId;
  failIn: Record<string, string> | null | undefined;
  applyFailVector: (failIn: Record<string, string> | null | undefined) => boolean;
  simRunning: boolean;
  setSimRunning: (v: boolean) => void;
  runSim: () => void;
  outLabel?: string | undefined;
  failOutputs?: string[] | undefined;
  traceOuts?: string[] | undefined;
  resolveEmitter: (label: string) => string | null;
  idForLabel: (label: string) => string | null;
  setSelectedIds: (ids: string[]) => void;
  askWhy: () => void;
  inspectNode: (node: string) => void;
  setInspectorTab: (tab: string) => void;
  setRightPanelOpen: (open: boolean) => void;
  setStatus: (status: string) => void;
  failRow?: number | undefined;
  traceRow?: number | undefined;
}): void {
  p.applyFailVector(p.failIn);
  if (!p.simRunning) p.setSimRunning(true);
  try {
    p.runSim();
  } catch {
    /* */
  }
  const outs = failingOutputsForWhy(p.outLabel, p.failOutputs, p.traceOuts);
  const resolved = firstResolvedFailOutput(outs, p.resolveEmitter);
  const node = resolved?.node ?? null;
  const hitLabel = resolved?.label ?? null;
  if (hitLabel) {
    const id = p.idForLabel(hitLabel);
    if (id) p.setSelectedIds([id]);
  }
  if (!node) {
    p.askWhy();
    p.setStatus(t("status.checkFailingRow", p.locale));
    return;
  }
  p.inspectNode(node);
  p.setInspectorTab("debug");
  p.setRightPanelOpen(true);
  p.setStatus(
    failingWhyStatus({
      row: p.failRow ?? p.traceRow,
      hitLabel,
      failingVectorRow: t("status.failingVectorRow", p.locale),
      whyCausal: t("status.whyCausal", p.locale),
    }),
  );
}
