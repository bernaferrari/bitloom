import type { ComponentId, WireId } from "@signal-foundry/core";
import { uiText as t, type LocaleId } from "../lib/i18n";
import {
  pasteBaseForLocation,
  pasteSelectionCommands,
  type SelectionClipboard,
} from "./selection/clipboard";
import { cycleSelectionId } from "./selection/model";
import { connectedWireIds, growConnectedSelection } from "./selection/connectivity";
import {
  alignSelectionCommands, distributeSelectionCommands, mirrorSelectionCommands,
} from "./selection/transforms";
import {
  cutSelectionPlan,
  deleteCountLabels,
  deleteSelectionPlan,
  duplicatePasteOrigin,
  replaceTypeCommands,
  sameTypeIds,
  styleClipboardFrom,
  stylePasteCommands,
} from "./studioSelectionEdit";
import {
  alignSelectionReady,
  clearSelectionNeeded,
  cycleSelectionCandidates,
  deletedSelectionStatus,
  distributeSelectionReady,
  growSelectionNeeded,
  replaceTypeGate,
  styleClipboardReady,
} from "./studioLeftoverSelectionModel";
import type { AtomicEditorCommand } from "./document/commands";
import { clearCircuitCommand } from "./workspace/clearCircuit";
import { resolveContextMenu } from "./workspace/contextMenu";
import { repetitionEventFromTypeIds, type FirstHourCampaignEvent } from "../lib/firstHourCampaign";
import { selectionPlacementStatus } from "./selectionActionCopy";

type Part = Readonly<{
  id: string;
  typeId: string;
  x: number;
  y: number;
  label?: string;
  variant?: string;
  locked?: boolean;
  rotation?: number;
}>;

export type StudioLeftoverSelectionPorts = Readonly<{
  locale: () => LocaleId;
  binding: () => unknown;
  canMutate: () => boolean;
  grid: number;
  selectedIds: () => readonly string[];
  setSelectedIds: (ids: string[]) => void;
  selectedWireIds: () => readonly string[];
  setSelectedWireIds: (ids: string[]) => void;
  selectedGroupId: () => string | null;
  setSelectedGroupId: (id: string | null) => void;
  setStatus: (status: string) => void;
  components: () => readonly Part[];
  lastPlaceType: () => string | null;
  getComponentDef: (typeId: string) => { name: string } | undefined;
  dispatchBatch: (commands: readonly AtomicEditorCommand[]) => void;
  dispatchGestureBatch: (command: {
    type: "batch";
    origin: "local";
    commands: readonly AtomicEditorCommand[];
  }) => void;
  dispatchClear: (command: ReturnType<typeof clearCircuitCommand>) => void;
  refresh: () => void;
  styleClipboard: () => { label?: string; variant?: string } | null;
  setStyleClipboard: (style: { label?: string; variant?: string }) => void;
  listWires: () => readonly {
    id: string; points: number[]; label?: string;
    start?: { componentId: string }; end?: { componentId: string };
  }[];
  listJunctions: () => readonly { id: string; wireIds: readonly string[] }[];
  pinPointsFor: (id: string) => readonly { x: number; y: number }[];
  clipboardForSelection: (ids?: readonly string[]) => SelectionClipboard | null;
  setSelectionClipboard: (clipboard: SelectionClipboard) => void;
  selectionClipboard: () => SelectionClipboard | null;
  dupCascade: () => number;
  setDupCascade: (n: number) => void;
  copySelection: () => void;
  flipSelection: (axis: "h" | "v") => void;
  lastPointer: () => { x: number; y: number } | null;
  canvasCenter: () => { x: number; y: number };
  componentSize: (part: Part) => Readonly<{ w: number; h: number }>;
  groups: () => readonly { id: string; memberIds: readonly string[] }[];
  ungroup: (groupId: string) => void;
  selectionPinOwners: () => Parameters<typeof growConnectedSelection>[2];
  junctions: () => Parameters<typeof growConnectedSelection>[5];
  cursorWorld: () => { x: number; y: number } | null;
  hitTestAll: (world: { x: number; y: number }) => string[];
  hitTest: (world: { x: number; y: number }) => string | null;
  hitTestWire: (world: { x: number; y: number }) => string | null;
  setCursorWorld: (world: { x: number; y: number }) => void;
  setLastPointerWorld: (world: { x: number; y: number }) => void;
  setSelectionMenu: (menu: { x: number; y: number } | null) => void;
  clientToWorld: (clientX: number, clientY: number) => { x: number; y: number } | null;
  viewport: () => { width: number; height: number };
  onPlayCampaignEvent?: (event: FirstHourCampaignEvent) => void;
}>;

export function createStudioLeftoverSelectionActions(p: StudioLeftoverSelectionPorts) {
  function copyComponentStyle() {
    const id = p.selectedIds()[0];
    if (!id) {
      p.setStatus(t("status.selectCopyStyle", p.locale()));
      return;
    }
    const c = p.components().find((x) => x.id === id);
    if (!c) return;
    p.setStyleClipboard(styleClipboardFrom(c));
    p.setStatus(t("status.styleCopied", p.locale()));
  }

  function pasteComponentStyle() {
    if (!p.binding() || !p.canMutate()) return;
    const style = p.styleClipboard();
    if (!styleClipboardReady(style)) {
      p.setStatus(t("status.noStyleClipboard", p.locale()));
      return;
    }
    const commands = stylePasteCommands(p.components(), p.selectedIds(), style!).map((command) => ({
      ...command,
      id: command.id as ComponentId,
    }));
    if (commands.length) p.dispatchBatch(commands);
    p.refresh();
    p.setStatus(
      commands.length
        ? t("status.styleAppliedN", p.locale()).replace("{n}", String(commands.length))
        : t("status.nothingUpdated", p.locale()),
    );
  }

  function replaceSelectionType() {
    if (!p.binding() || !p.canMutate()) return;
    const typeId = p.lastPlaceType();
    const gate = replaceTypeGate(typeId, p.selectedIds().length);
    if (gate === "placeFirst") {
      p.setStatus(t("status.placeComponentFirst", p.locale()));
      return;
    }
    const def = typeId ? p.getComponentDef(typeId) : undefined;
    if (!def || !typeId) return;
    if (gate === "selectReplace") {
      p.setStatus(t("status.selectReplace", p.locale()));
      return;
    }
    const commands = replaceTypeCommands(p.components(), p.selectedIds(), typeId).map(
      (command) => ({
        ...command,
        id: command.id as ComponentId,
      }),
    );
    if (commands.length) p.dispatchBatch(commands);
    p.setStatus(
      commands.length
        ? t("status.replacedN", p.locale())
            .replace("{n}", String(commands.length))
            .replace("{name}", def.name)
        : t("status.nothingReplaced", p.locale()),
    );
    p.refresh();
  }

  function selectSameType() {
    const cur = p.selectedIds();
    if (!cur.length) {
      p.setStatus(t("status.selectPartFirst", p.locale()));
      return;
    }
    const ids = sameTypeIds(p.components(), cur);
    if (!ids.length) return;
    p.setSelectedIds([...ids]);
    p.setSelectedGroupId(null);
    p.setStatus(t("status.selectedOfType", p.locale()).replace("{n}", String(ids.length)));
  }

  function clearSelection() {
    if (!clearSelectionNeeded(p.selectedIds(), p.selectedWireIds(), p.selectedGroupId())) return;
    p.setSelectedIds([]);
    p.setSelectedWireIds([]);
    p.setSelectedGroupId(null);
    p.setStatus(t("status.selectionCleared", p.locale()));
  }

  function deleteSelection() {
    if (!p.binding() || !p.canMutate()) return;
    const selectedPartIds = p.selectedIds();
    const plan = deleteSelectionPlan({
      components: p.components(),
      selectedIds: selectedPartIds,
      selectedWireIds: p.selectedWireIds(),
      wires: p.listWires(),
      pinPointsFor: p.pinPointsFor,
    });
    const commands: AtomicEditorCommand[] = [
      ...plan.deleteComponentIds.map((id) => ({
        type: "component.delete" as const,
        id: id as ComponentId,
      })),
      ...plan.deleteWireIds.map((id) => ({ type: "wire.delete" as const, id: id as WireId })),
    ];
    if (commands.length) p.dispatchBatch(commands);
    p.setSelectedWireIds([]);
    p.setSelectedIds([]);
    p.refresh();
    const labels = deleteCountLabels(plan);
    p.setStatus(
      deletedSelectionStatus(
        labels,
        selectedPartIds.length,
        t("status.deletedParts", p.locale()),
        t("status.lockedNotDeleted", p.locale()),
        t("status.nothingDeleted", p.locale()),
      ),
    );
  }

  function duplicateSelection(inPlace = false, continuous = false, mirrorAxis?: "h" | "v"): string[] {
    if (!p.binding() || !p.canMutate()) return [];
    if (!p.selectedIds().length) {
      p.setStatus(
        t("status.nothingTo", p.locale()).replace(
          "{action}",
          t("status.actionDuplicate", p.locale()),
        ),
      );
      return [];
    }
    const clip = p.clipboardForSelection();
    if (!clip || !clip.comps.length) return [];
    p.setSelectionClipboard(clip);
    const comps = p
      .selectedIds()
      .map((id) => p.components().find((c) => c.id === id))
      .filter((c): c is Part => !!c);
    if (!comps.length) return [];
    const origin = duplicatePasteOrigin({
      positions: comps.map((component) => ({ x: component.x, y: component.y })),
      inPlace,
      cascade: p.dupCascade(),
      grid: p.grid,
    });
    if (!inPlace) p.setDupCascade(origin.cascade);
    const paste = pasteSelectionCommands(clip, origin.base);
    if (mirrorAxis) paste.commands.push(...mirrorSelectionCommands(
      clip.comps.map((component, index) => ({
        ...component, id: String(paste.componentIds[index]!),
        x: origin.base.x + component.dx, y: origin.base.y + component.dy,
      })), mirrorAxis, p.componentSize));
    const command = { type: "batch" as const, origin: "local" as const, commands: paste.commands };
    if (continuous) p.dispatchGestureBatch(command);
    else p.dispatchBatch(paste.commands);
    const created = paste.componentIds.map(String);
    const repetition = repetitionEventFromTypeIds(
      p.components().map((component) => component.typeId),
      clip.comps.map((component) => component.typeId),
    );
    if (repetition) p.onPlayCampaignEvent?.(repetition);
    p.setSelectedIds(created);
    p.setSelectedWireIds([]);
    p.setSelectedGroupId(null);
    p.refresh();
    p.setStatus(selectionPlacementStatus("duplicate", created.length, inPlace, p.locale()));
    return created;
  }

  function mirrorDuplicate(axis: "h" | "v" = "h") {
    if (!p.binding() || !p.canMutate()) return;
    if (!p.selectedIds().length) {
      p.setStatus(
        t("status.nothingTo", p.locale()).replace(
          "{action}",
          t("status.actionDuplicate", p.locale()),
        ),
      );
      return;
    }
    const created = duplicateSelection(false, false, axis);
    if (!created.length) return;
    p.setStatus(
      t("status.mirroredH", p.locale()).replace("(H)", axis === "h" ? "(H)" : "(V)"),
    );
  }

  function cutSelection() {
    if (!p.binding() || !p.canMutate()) return;
    if (!p.selectedIds().length) {
      p.setStatus(
        t("status.nothingTo", p.locale()).replace("{action}", t("status.actionCut", p.locale())),
      );
      return;
    }
    const componentIds = p.components()
      .filter((component) => p.selectedIds().includes(component.id) && !component.locked)
      .map((component) => component.id);
    const clipboard = p.clipboardForSelection(componentIds);
    if (!clipboard) {
      p.setStatus(t("status.selectionLocked", p.locale()));
      return;
    }
    p.setSelectionClipboard(clipboard);
    p.setDupCascade(0);
    const plan = cutSelectionPlan({
      components: p.components(),
      selectedIds: componentIds,
      wires: p.listWires(),
      junctions: p.listJunctions(),
      pinPointsFor: p.pinPointsFor,
      attachThreshold: p.grid * 0.6,
      copiedWireIds: clipboard.wires.flatMap((wire) => wire.sourceId ?? []),
    });
    if (plan.componentIds.length || plan.wireIds.length) {
      p.dispatchClear(
        clearCircuitCommand({
          componentIds: [...plan.componentIds],
          wireIds: [...plan.wireIds],
          junctionIds: [...plan.junctionIds],
        }),
      );
    }
    p.setSelectedIds([]);
    p.setSelectedWireIds([]);
    p.setSelectedGroupId(null);
    p.refresh();
    p.setStatus(t("status.cut", p.locale()));
  }

  function pasteSelection(inPlace = false) {
    if (!p.binding() || !p.canMutate()) return;
    const clipboard = p.selectionClipboard();
    if (!clipboard) {
      p.setStatus(t("status.clipboardEmpty", p.locale()));
      return;
    }
    const base = pasteBaseForLocation(clipboard, {
      inPlace,
      lastPointer: p.lastPointer(),
      canvasCenter: p.canvasCenter(),
      grid: p.grid,
    });
    const paste = pasteSelectionCommands(clipboard, base);
    p.dispatchBatch(paste.commands);
    p.setSelectedIds(paste.componentIds);
    p.setSelectedWireIds([]);
    p.setSelectedGroupId(null);
    p.refresh();
    p.setStatus(
      selectionPlacementStatus("paste", paste.componentIds.length, inPlace, p.locale()),
    );
  }

  function alignSelection(mode: "left" | "right" | "top" | "bottom" | "hcenter" | "vcenter") {
    if (!p.binding() || !p.canMutate()) return;
    const selected = p.components().filter((component) =>
      p.selectedIds().includes(component.id) && !component.locked);
    if (!alignSelectionReady(selected.length)) {
      p.setStatus(t("status.select2Align", p.locale()));
      return;
    }
    const commands = alignSelectionCommands(selected, mode, p.componentSize);
    if (commands.length) p.dispatchBatch(commands);
    p.refresh();
    p.setStatus(
      t("status.aligned", p.locale())
        .replace("{n}", String(selected.length))
        .replace("{mode}", mode),
    );
  }

  function distributeSelection(axis: "h" | "v") {
    if (!p.binding() || !p.canMutate()) return;
    const selected = p.components().filter((component) =>
      p.selectedIds().includes(component.id) && !component.locked);
    if (!distributeSelectionReady(selected.length)) {
      p.setStatus(t("status.select3Dist", p.locale()));
      return;
    }
    const commands = distributeSelectionCommands(selected, axis, p.componentSize);
    if (commands.length) p.dispatchBatch(commands);
    p.refresh();
    p.setStatus(
      t("status.distributed", p.locale())
        .replace("{n}", String(selected.length))
        .replace("{axis}", axis),
    );
  }

  function doUngroup() {
    if (!p.binding() || !p.canMutate()) return;
    const gid = p.selectedGroupId();
    if (gid) {
      p.ungroup(gid);
      p.setSelectedGroupId(null);
      p.setStatus(t("status.ungrouped", p.locale()));
      p.refresh();
      return;
    }
    for (const g of p.groups()) {
      if (g.memberIds.every((id) => p.selectedIds().includes(id))) {
        p.ungroup(g.id);
      }
    }
    p.setStatus(t("status.ungrouped", p.locale()));
    p.refresh();
  }

  function growSelection() {
    if (!growSelectionNeeded(p.selectedIds(), p.selectedWireIds())) {
      p.setStatus(t("status.selectPartsFirst", p.locale()));
      return;
    }
    const selection = growConnectedSelection(
      p.selectedIds(),
      p.selectedWireIds(),
      p.selectionPinOwners(),
      p.listWires(),
      10,
      p.junctions(),
    );
    p.setSelectedIds(selection.componentIds);
    p.setSelectedWireIds(selection.wireIds);
    p.setStatus(
      t("status.grewTo", p.locale())
        .replace("{parts}", String(selection.componentIds.length))
        .replace("{wires}", String(selection.wireIds.length)),
    );
    p.refresh();
  }

  function selectConnectedWires() {
    if (!p.selectedIds().length) {
      p.setStatus(t("status.selectPartFirst", p.locale()));
      return;
    }
    const ids = connectedWireIds(
      p.selectedIds(),
      p.selectionPinOwners(),
      p.listWires(),
      10,
      p.junctions(),
    );
    p.setSelectedWireIds(ids);
    p.setStatus(
      ids.length
        ? t("status.selectedConnectedWires", p.locale()).replace("{n}", String(ids.length))
        : t("status.nothingSelect", p.locale()),
    );
    p.refresh();
  }

  function cycleSelectionAtCursor(reverse = false) {
    const world = p.cursorWorld();
    const hits = world ? p.hitTestAll(world) : [];
    const candidates = [
      ...cycleSelectionCandidates(
        hits,
        p.components().map(({ id }) => String(id)),
      ),
    ];
    if (candidates.length < 2) {
      if (candidates.length === 1) {
        p.setSelectedIds([candidates[0]!]);
        p.setStatus(t("status.oneUnderCursor", p.locale()));
      } else p.setStatus(t("status.noStacked", p.locale()));
      return;
    }
    const id = cycleSelectionId(candidates, p.selectedIds()[0], reverse)!;
    const idx = candidates.indexOf(id);
    p.setSelectedIds([id]);
    p.setSelectedGroupId(null);
    p.setStatus(
      t("status.cycle", p.locale())
        .replace("{a}", String(idx + 1))
        .replace("{b}", String(candidates.length)),
    );
    p.refresh();
  }

  function onCanvasContextMenu(e: MouseEvent) {
    const world = p.clientToWorld(e.clientX, e.clientY);
    if (!world || !p.binding()) return;
    e.preventDefault();
    p.setCursorWorld(world);
    p.setLastPointerWorld(world);
    const viewport = p.viewport();
    const decision = resolveContextMenu({
      clientX: e.clientX,
      clientY: e.clientY,
      viewportWidth: viewport.width,
      viewportHeight: viewport.height,
      hitComponentId: p.hitTest(world),
      hitWireId: p.hitTest(world) ? null : p.hitTestWire(world),
      selectedComponentIds: p.selectedIds(),
      selectedWireIds: p.selectedWireIds(),
    });
    if (decision.kind === "dismiss") {
      p.setSelectionMenu(null);
      return;
    }
    if (decision.clearGroup) p.setSelectedGroupId(null);
    p.setSelectedIds([...decision.selectedComponentIds]);
    p.setSelectedWireIds([...decision.selectedWireIds]);
    p.setSelectionMenu({ x: decision.position.x, y: decision.position.y });
  }

  return {
    copyComponentStyle,
    pasteComponentStyle,
    replaceSelectionType,
    selectSameType,
    clearSelection,
    deleteSelection,
    duplicateSelection,
    mirrorDuplicate,
    cutSelection,
    pasteSelection,
    alignSelection,
    distributeSelection,
    doUngroup,
    growSelection,
    selectConnectedWires,
    cycleSelectionAtCursor,
    onCanvasContextMenu,
  };
}
