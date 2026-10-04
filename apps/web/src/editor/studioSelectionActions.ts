import { groupComponents } from "@signal-foundry/collab";
import { createComponentId, type ComponentId } from "@signal-foundry/core";
import { uiText as t, type LocaleId } from "../lib/i18n";
import {
  createSelectionClipboard,
  type SelectionClipboard,
  type ClipboardWire,
  type ClipboardJunction,
} from "./selection/clipboard";
import { mirrorSelectionCommands, rotateSelectionCommands } from "./selection/transforms";
import {
  copiedLineCount,
  copiedWiresSuffix,
  groupFieldCommands,
  invertSelectedIds,
  lockSelectionPlan,
  pickByIds,
  snapComponentCommands,
  ungroupCommands,
  unlockedSelectedIds,
  zOrderSelectionCommands,
} from "./studioSelectionEdit";
import { formatSelectionText } from "./studioSelectionText";
import type { AtomicEditorCommand } from "./document/commands";

type Part = Readonly<{
  id: string;
  typeId: string;
  x: number;
  y: number;
  label?: string;
  variant?: string;
  locked?: boolean;
  groupId?: string;
  rotation?: number;
  refCircuitId?: string;
  zIndex?: number;
}>;

type Binding = Parameters<typeof groupComponents>[0];

type PartCommand = Readonly<{
  type: "component.move" | "component.update";
  id: ComponentId;
  position?: Readonly<{ x: number; y: number }>;
  fields?: Readonly<Record<string, unknown>>;
}>;

export type StudioSelectionActionPorts = Readonly<{
  binding: () => Binding | null | undefined;
  canMutate: () => boolean;
  locale: () => LocaleId;
  grid: number;
  selectedIds: () => readonly string[];
  setSelectedIds: (ids: string[]) => void;
  selectedWireIds: () => readonly string[];
  setSelectedWireIds: (ids: string[]) => void;
  selectedGroupId: () => string | null;
  setSelectedGroupId: (id: string | null) => void;
  setStatus: (status: string) => void;
  groupsCount: () => number;
  components: () => readonly Part[];
  listWires: () => readonly ClipboardWire[];
  junctions?: () => readonly ClipboardJunction[];
  selectionPinOwners: () => Parameters<typeof createSelectionClipboard>[2];
  componentSize: (component: Part) => Readonly<{ w: number; h: number }>;
  dispatchBatch: (commands: readonly AtomicEditorCommand[]) => void;
  refresh: () => void;
  trackGroup: (count: number) => void;
  setDupCascade: (n: number) => void;
  setSelectionClipboard: (clipboard: SelectionClipboard) => void;
  setWireNameEditor: (editor: {
    wireId: string;
    initialName: string;
    returnFocus: HTMLElement | null;
  }) => void;
  activeElement: () => HTMLElement | null;
}>;

export function createStudioSelectionActions(p: StudioSelectionActionPorts) {
  function clipboardForSelection(ids = p.selectedIds()): SelectionClipboard | null {
    return createSelectionClipboard(
      pickByIds(p.components(), ids),
      p.listWires(),
      p.selectionPinOwners(),
      p.grid * 0.6,
      p.junctions?.() ?? [],
    );
  }

  function doGroup() {
    const binding = p.binding();
    if (!binding || !p.canMutate()) return;
    const ids = [...unlockedSelectedIds(p.components(), p.selectedIds())];
    if (ids.length < 2) {
      p.setStatus(t("status.select2Group", p.locale()));
      return;
    }
    const grouped = groupComponents(
      binding,
      ids,
      t("status.groupName", p.locale()).replace("{n}", String(p.groupsCount() + 1)),
    );
    p.setSelectedGroupId(grouped?.id ?? null);
    p.setSelectedIds(ids);
    p.setStatus(t("status.grouped", p.locale()));
    p.trackGroup(ids.length);
    p.refresh();
  }

  async function copySelectionText() {
    const ids = p.selectedIds();
    if (!ids.length) {
      p.setStatus(t("status.selectCopyText", p.locale()));
      return;
    }
    const text = formatSelectionText(
      pickByIds(p.components(), ids),
      pickByIds(p.listWires(), p.selectedWireIds()),
    );
    try {
      await navigator.clipboard.writeText(text);
      p.setStatus(
        t("status.copiedLines", p.locale()).replace("{n}", String(copiedLineCount(text))),
      );
    } catch {
      p.setStatus(t("status.clipboardUnavailable", p.locale()));
    }
  }

  function copySelection() {
    p.setDupCascade(0);
    const clipboard = clipboardForSelection();
    if (!clipboard) {
      p.setStatus(
        t("status.nothingTo", p.locale()).replace("{action}", t("status.actionCopy", p.locale())),
      );
      return;
    }
    p.setSelectionClipboard(clipboard);
    p.setStatus(
      t("status.partsCopied", p.locale()).replace("{n}", String(clipboard.comps.length)) +
        copiedWiresSuffix(clipboard.wires.length),
    );
  }

  function snapAllToGrid() {
    if (!p.binding() || !p.canMutate()) return;
    const commands = snapComponentCommands(p.components(), p.grid).map((command) => ({
      ...command,
      id: command.id as ComponentId,
    }));
    if (commands.length) p.dispatchBatch(commands);
    p.refresh();
    p.setStatus(
      commands.length
        ? t("status.snappedN", p.locale()).replace("{n}", String(commands.length))
        : t("status.alreadyOnGrid", p.locale()),
    );
  }

  function snapSelectionToGrid() {
    if (!p.binding() || !p.canMutate()) return;
    const ids = [...p.selectedIds()];
    if (!ids.length) {
      p.setStatus(t("status.selectSnap", p.locale()));
      return;
    }
    const commands = snapComponentCommands(p.components(), p.grid, ids).map((command) => ({
      ...command,
      id: command.id as ComponentId,
    }));
    if (commands.length) p.dispatchBatch(commands);
    p.refresh();
    p.setStatus(
      commands.length
        ? t("status.snappedN", p.locale()).replace("{n}", String(commands.length))
        : t("status.alreadyOnGrid", p.locale()),
    );
  }

  function flipSelection(axis: "h" | "v") {
    if (!p.binding() || !p.canMutate()) return;
    if (!p.selectedIds().length) {
      p.setStatus(t("status.selectFlip", p.locale()));
      return;
    }
    const selected = p.components().filter((component) =>
      p.selectedIds().includes(component.id) && !component.locked);
    if (!selected.length) {
      p.setStatus(t("status.selectionLocked", p.locale()));
      return;
    }
    p.dispatchBatch(mirrorSelectionCommands(selected, axis, p.componentSize));
    p.refresh();
    p.setStatus(
      t("status.flipped", p.locale())
        .replace("{n}", String(selected.length))
        .replace("{axis}", axis),
    );
  }

  function rotateSelection(delta: 90 | -90 = 90) {
    if (!p.binding() || !p.canMutate()) return;
    if (!p.selectedIds().length) {
      p.setStatus(t("status.selectRotate", p.locale()));
      return;
    }
    const selected = p
      .components()
      .filter((component) => p.selectedIds().includes(component.id) && !component.locked);
    if (!selected.length) {
      p.setStatus(t("status.selectionLocked", p.locale()));
      return;
    }
    p.dispatchBatch(rotateSelectionCommands(selected, delta, p.grid, p.componentSize));
    p.refresh();
    p.setStatus(
      t("status.rotated", p.locale())
        .replace("{n}", String(selected.length))
        .replace("{deg}", delta > 0 ? "+90" : "-90"),
    );
  }

  function renameSelectedWire() {
    if (!p.binding() || !p.canMutate()) return;
    const wids = p.selectedWireIds();
    if (!wids.length) {
      p.setStatus(t("status.selectWireName", p.locale()));
      return;
    }
    const wid = wids[0] ?? "";
    const current = p.listWires().find((wire) => String(wire.id) === wid)?.label ?? "";
    p.setWireNameEditor({ wireId: wid, initialName: current, returnFocus: p.activeElement() });
  }

  function groupSelection() {
    if (!p.binding() || !p.canMutate()) return;
    const ids = unlockedSelectedIds(p.components(), p.selectedIds());
    if (ids.length < 2) {
      p.setStatus(t("status.select2Group", p.locale()));
      return;
    }
    const gid = `g_${createComponentId()}`;
    p.dispatchBatch(
      groupFieldCommands(ids, gid).map((command) => ({
        ...command,
        id: command.id as ComponentId,
      })),
    );
    p.setSelectedGroupId(gid);
    p.refresh();
    p.setStatus(t("status.grouped", p.locale()));
  }

  function ungroupSelection() {
    if (!p.binding() || !p.canMutate()) return;
    const commands = ungroupCommands(p.components(), p.selectedIds(), p.selectedGroupId()).map(
      (command) => ({
        ...command,
        id: command.id as ComponentId,
      }),
    );
    if (commands.length) p.dispatchBatch(commands);
    p.setSelectedGroupId(null);
    p.refresh();
    p.setStatus(
      commands.length
        ? t("status.ungroupedN", p.locale()).replace("{n}", String(commands.length))
        : t("status.nothingSelect", p.locale()),
    );
  }

  function cycleZOrder(dir: 1 | -1 = 1) {
    if (!p.binding() || !p.canMutate()) return;
    const ids = [...unlockedSelectedIds(p.components(), p.selectedIds())];
    if (!ids.length) {
      p.setStatus(t("status.selectReorder", p.locale()));
      return;
    }
    const commands = zOrderSelectionCommands(p.components(), ids, dir);
    if (commands.length) p.dispatchBatch(commands);
    p.refresh();
    p.setStatus(
      dir > 0 ? t("status.broughtForward", p.locale()) : t("status.sentBackward", p.locale()),
    );
  }

  function toggleLockSelection() {
    if (!p.binding() || !p.canMutate()) return;
    const ids = [...p.selectedIds()];
    if (!ids.length) {
      p.setStatus(t("status.selectLock", p.locale()));
      return;
    }
    const plan = lockSelectionPlan(p.components(), ids);
    p.dispatchBatch(
      plan.commands.map((command) => ({ ...command, id: command.id as ComponentId })),
    );
    p.refresh();
    p.setStatus(
      plan.locking
        ? t("status.lockedN", p.locale()).replace("{n}", String(ids.length))
        : t("status.unlockedN", p.locale()).replace("{n}", String(ids.length)),
    );
  }

  function invertSelection() {
    const all = p.components().map((component) => component.id);
    if (!all.length) {
      p.setStatus(
        t("status.nothingTo", p.locale()).replace("{action}", t("status.actionInvert", p.locale())),
      );
      return;
    }
    const next = invertSelectedIds(all, p.selectedIds());
    p.setSelectedIds([...next]);
    p.setSelectedGroupId(null);
    p.setStatus(
      next.length
        ? t("status.invertedN", p.locale()).replace("{n}", String(next.length))
        : t("status.nothingSelect", p.locale()),
    );
  }

  function selectAllWires() {
    if (!p.binding()) {
      p.setStatus(t("status.noCircuit", p.locale()));
      return;
    }
    const ids = p.listWires().map((wire) => String(wire.id));
    p.setSelectedWireIds(ids);
    p.setSelectedIds([]);
    p.setSelectedGroupId(null);
    p.setStatus(
      ids.length
        ? t("status.selectedWiresN", p.locale()).replace("{n}", String(ids.length))
        : t("status.nothingSelect", p.locale()),
    );
    p.refresh();
  }

  function selectAllComponents() {
    const ids = p.components().map((component) => component.id);
    p.setSelectedIds(ids);
    p.setSelectedGroupId(null);
    p.setStatus(
      ids.length
        ? t("status.selectedN", p.locale()).replace("{n}", String(ids.length))
        : t("status.nothingSelect", p.locale()),
    );
  }

  return {
    clipboardForSelection,
    doGroup,
    copySelectionText,
    copySelection,
    snapAllToGrid,
    snapSelectionToGrid,
    flipSelection,
    rotateSelection,
    renameSelectedWire,
    groupSelection,
    ungroupSelection,
    cycleZOrder,
    toggleLockSelection,
    invertSelection,
    selectAllWires,
    selectAllComponents,
  };
}
