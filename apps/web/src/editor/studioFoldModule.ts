import type { ComponentId, WireId } from "@signal-foundry/core";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { FoldTopologyError } from "../lib/foldCircuitTopology";
import type { FoldModuleResult } from "../lib/foldModule";

export type StudioFoldModulePorts = Readonly<{
  operationKey?: string;
  locale: LocaleId;
  canMutate: () => boolean;
  role: () => "owner" | "editor" | "viewer";
  selectedIds: () => readonly string[];
  circuitCount: () => number;
  foldSelection: (name: string, selectedIds: readonly string[]) => Promise<FoldModuleResult | null>;
  setProjectLive: (project: FoldModuleResult["project"]) => void;
  currentProject?: () => FoldModuleResult["project"] | null | undefined;
  createSubcircuitId: () => string;
  dispatchBatch: (commands: readonly unknown[]) => void;
  refreshChildLibrary: (result: FoldModuleResult) => Promise<void>;
  childHasIoPorts: (components: FoldModuleResult["childComponents"]) => boolean;
  promotePorts: (
    subId: string,
    origin: { x: number; y: number },
    components: FoldModuleResult["childComponents"],
  ) => { portIds: readonly string[] };
  setSelectedIds: (ids: string[]) => void;
  setTool: (tool: string) => void;
  refresh: () => void;
  runSimSync: () => void;
  setStatus: (message: string) => void;
  celebrateSeal: (name: string) => void;
  trackFold: (count: number) => void;
  registerFold: (result: FoldModuleResult) => void;
  armStamp: (result: FoldModuleResult) => void;
}>;

export function foldModuleName(locale: LocaleId, circuitCount: number): string {
  return t("status.moduleName", locale).replace("{n}", String(circuitCount));
}

export function foldSealStatus(locale: LocaleId, name: string, promoted: number): string {
  return promoted > 0
    ? t("status.makeChipSealedPorts", locale)
        .replace("{name}", name)
        .replace("{n}", String(promoted))
    : t("status.makeChipSealed", locale).replace("{name}", name);
}

export function foldSealToast(locale: LocaleId, name: string): string {
  return `${t("toast.makeChipGoal", locale)} · ${t("toast.makeChipBlurb", locale).replace("{name}", name)}`;
}

export async function runStudioFoldModule(p: StudioFoldModulePorts): Promise<void> {
  if (!p.canMutate()) return;
  if (p.role() === "viewer") {
    p.setStatus(t("banner.viewerStatus", p.locale));
    return;
  }
  const ids = p.selectedIds();
  if (ids.length === 0) {
    p.setStatus(t("status.selectPartsFold", p.locale));
    return;
  }
  if (p.operationKey && pendingFolds.has(p.operationKey)) return;
  if (p.operationKey) pendingFolds.add(p.operationKey);
  try {
    await foldStudioSelection(p, ids);
  } catch (error) {
    p.setStatus(
      error instanceof FoldTopologyError
        ? foldTopologyStatus(p.locale, error.reason)
        : t("status.couldNotFold", p.locale),
    );
  } finally {
    if (p.operationKey) pendingFolds.delete(p.operationKey);
  }
}

const pendingFolds = new Set<string>();

async function foldStudioSelection(p: StudioFoldModulePorts, ids: readonly string[]) {
  // Don't fold an existing subcircuit alone without internals — still allowed.
  const result = await p.foldSelection(foldModuleName(p.locale, p.circuitCount()), ids);
  if (!result) {
    p.setStatus(t("status.couldNotFold", p.locale));
    return;
  }
  // Resolve the child before publishing a parent that depends on it.
  // A failed load leaves the editable parent intact and reports a retryable error.
  await p.refreshChildLibrary(result);
  const current = p.currentProject?.();
  if (
    p.currentProject &&
    (!current ||
      current.id !== result.project.id ||
      !current.circuitDocuments[result.childCircuitId])
  ) {
    p.setStatus(t("status.couldNotFold", p.locale));
    return;
  }
  p.setProjectLive(current ?? result.project);
  // Remove folded parts and place the sealed module in one undoable action.
  const subId = p.createSubcircuitId();
  p.dispatchBatch([
    ...(result.selectedWireIds ?? []).map((id) => ({
      type: "wire.delete" as const,
      id: id as WireId,
    })),
    ...result.selectedIds.map((id) => ({
      type: "component.delete" as const,
      id: id as ComponentId,
    })),
    {
      type: "component.place" as const,
      typeId: "C-SUBCIRCUIT",
      position: result.origin,
      options: {
        id: subId as ComponentId,
        label: result.childName,
        refCircuitId: result.childCircuitId,
      },
    },
  ]);
  let promoted = 0;
  if (p.childHasIoPorts(result.childComponents)) {
    try {
      promoted = p.promotePorts(subId, result.origin, result.childComponents).portIds.length;
    } catch {
      /* */
    }
  }
  p.setSelectedIds([subId]);
  p.setTool("select");
  p.refresh();
  try {
    p.runSimSync();
  } catch {
    /* */
  }
  p.setStatus(foldSealStatus(p.locale, result.childName, promoted));
  // Seal celebration — first-class Make Chip moment for the factory loop.
  try {
    p.celebrateSeal(result.childName);
  } catch {
    /* toast rail optional */
  }
  p.trackFold(result.componentCount);
  try {
    p.registerFold(result);
    // Factory loop: seal → immediately arm stamp so the next click places the chip.
    try {
      p.armStamp(result);
    } catch {
      /* arm is best-effort */
    }
  } catch {
    /* */
  }
}

function foldTopologyStatus(locale: LocaleId, reason: FoldTopologyError["reason"]): string {
  if (reason === "shared-junction")
    return locale === "pt-BR"
      ? "Selecione todos os ramos desta junção ou desconecte o cruzamento antes de criar um chip."
      : "Select every branch of this junction, or disconnect the crossing before making a chip.";
  return locale === "pt-BR"
    ? "Uma junção está incompleta. Reconecte seus fios antes de criar um chip."
    : "A junction is incomplete. Reconnect its wires before making a chip.";
}
