import type { ComponentId } from "@signal-foundry/core";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { createKeyboardHandler } from "./keyboard/runner";
import {
  cycleLayerId,
  nudgeMoveCommands,
  wireJunctionMidpoint,
  zOrderStatusKey,
} from "./studioKeyboardEdit";
import { nudgeSelectionDelta } from "./studioMissionUi";
import { keyboardClearStatusKey } from "./studioOnMountModel";
import { componentCopy } from "../lib/componentCopy";

type ZAction = "front" | "back" | "forward" | "backward";

export type StudioKeyboardOwnerPorts = Readonly<{
  locale: () => LocaleId;
  grid: number;
  paused: () => boolean;
  settingsOpen: () => boolean;
  moreOpen: () => boolean;
  commentMode: () => boolean;
  wireDraft: () => unknown;
  wireActive: () => boolean;
  magnet: () => unknown;
  blueprintStamp: () => unknown;
  drag: () => unknown;
  selectedIds: () => readonly string[];
  selectedWireIds: () => readonly string[];
  selectedGroupId: () => string | null;
  tool: () => string;
  armedFoundry: () => unknown;
  setPausedStudio: (v: boolean) => void;
  setQuitConfirm: (v: boolean) => void;
  setSettingsOpen: (v: boolean) => void;
  setMoreOpen: (v: boolean) => void;
  setCommentMode: (v: boolean) => void;
  setStatus: (s: string) => void;
  setWireDraft: (v: null) => void;
  setWirePreviewPts: (v: null) => void;
  setMagnet: (v: null) => void;
  setWireActive: (v: boolean) => void;
  clearWireGesture: () => void;
  setBlueprintStamp: (v: null) => void;
  setTool: (tool: string) => void;
  setDrag: (v: null) => void;
  setSelectedIds: (ids: string[]) => void;
  setSelectedWireIds: (ids: string[]) => void;
  setSelectedGroupId: (id: string | null) => void;
  clearArmedFoundry: () => void;
  setSettingsSupportOpen: (v: boolean) => void;
  setKeyboardTip: (v: boolean) => void;
  invertSelection: () => void;
  toggleLock: () => void;
  groupSelection: () => void;
  ungroupSelection: () => void;
  renameWire: () => void;
  binding: () => { id?: unknown } | null | undefined;
  listWires: () => readonly { id: unknown; points: number[] }[];
  dispatchJunction: (position: { x: number; y: number }, wireId: unknown) => void;
  changeCrossing?: () => void;
  refresh: () => void;
  createWire: () => void;
  lastPlaceType: () => string;
  choosePlaceType: (typeId: string) => void;
  freezeSimulation: () => void;
  beginSpacePan: () => void;
  history: (redo: boolean) => void;
  bringToFront: (ids: readonly string[]) => void;
  sendToBack: (ids: readonly string[]) => void;
  bringForward: (ids: readonly string[]) => void;
  sendBackward: (ids: readonly string[]) => void;
  layers: () => readonly { id: string }[];
  activeLayerId: () => string;
  selectLayer: (id: string) => void;
  copyStyle: () => void;
  pasteStyle: () => void;
  copySelectionText: () => void;
  copySelection: () => void;
  cutSelection: () => void;
  rotateSelection: (deg: -90 | 90) => void;
  alignSelection: (edge: "left" | "right" | "top" | "bottom") => void;
  setFlowAnim: (fn: (v: boolean) => boolean) => void;
  fitSelection: () => void;
  setGuidesEnabled: (fn: (v: boolean) => boolean) => void;
  setMagnetEnabled: (fn: (v: boolean) => boolean) => void;
  setShowGrid: (fn: (v: boolean) => boolean) => void;
  snapSelection: () => void;
  flipSelection: (axis: "h" | "v") => void;
  pasteSelection: (inPlace: boolean) => void;
  mirrorDuplicate: (axis: "h" | "v") => void;
  duplicateSelection: (offset: boolean) => void;
  selectAllWires: () => void;
  selectAllComponents: () => void;
  selectSameType: () => void;
  replaceSelectionType: () => void;
  centerSelection: () => void;
  resetZoom: () => void;
  cycleSelection: (reverse: boolean) => void;
  deleteSelection: () => void;
  editSelection: () => void;
  components: () => readonly { id: string; locked?: boolean; x?: number; y?: number }[];
  dispatchNudge: (
    commands: readonly {
      type: "component.move";
      id: ComponentId;
      position: { x: number; y: number };
    }[],
  ) => void;
  focusCanvas: () => void;
  testMission: () => void;
  setLeftPanel: (panel: "assets") => void;
}>;

export function createStudioKeyboardOwner(p: StudioKeyboardOwnerPorts) {
  return createKeyboardHandler({
    getState: () => ({
      paused: p.paused(),
      settingsOpen: p.settingsOpen(),
      moreOpen: p.moreOpen(),
      commentMode: p.commentMode(),
      hasDraftOrSelection: !!(
        p.wireDraft() ||
        p.wireActive() ||
        p.magnet() ||
        p.blueprintStamp() ||
        p.drag() ||
        p.selectedIds().length ||
        p.selectedWireIds().length ||
        p.selectedGroupId() ||
        p.tool() !== "select" ||
        p.armedFoundry()
      ),
      selectionCount: p.selectedIds().length,
      tool: (["select", "place", "wire", "pan", "comment"] as const).includes(p.tool() as "select")
        ? (p.tool() as "select" | "place" | "wire" | "pan" | "comment")
        : "select",
    }),
    actions: {
      pauseResume: () => {
        p.setPausedStudio(false);
        p.setQuitConfirm(false);
      },
      pauseOpen: () => p.setPausedStudio(true),
      closeSettings: () => p.setSettingsOpen(false),
      closeMenu: () => p.setMoreOpen(false),
      closeComment: () => {
        p.setCommentMode(false);
        p.setStatus(t("dock.commentOff", p.locale()));
      },
      clearWorkspace: () => {
        p.setWireDraft(null);
        p.setWirePreviewPts(null);
        p.setMagnet(null);
        p.setWireActive(false);
        p.clearWireGesture();
        p.setBlueprintStamp(null);
        p.setTool("select");
        p.setDrag(null);
        p.setSelectedIds([]);
        p.setSelectedWireIds([]);
        p.setSelectedGroupId(null);
        if (p.armedFoundry()) {
          p.clearArmedFoundry();
          p.setStatus(t(keyboardClearStatusKey(true), p.locale()));
        } else p.setStatus(t(keyboardClearStatusKey(false), p.locale()));
        p.focusCanvas();
      },
      keyboardHelp: () => {
        p.setSettingsSupportOpen(true);
        p.setSettingsOpen(true);
        p.setKeyboardTip(false);
        try {
          localStorage.setItem("circuit-studio.keyTip", "1");
        } catch {
          /* */
        }
        p.setStatus(t("status.keyboardHelp", p.locale()));
      },
      invertSelection: p.invertSelection,
      toggleLock: p.toggleLock,
      groupSelection: (ungroup) => (ungroup ? p.ungroupSelection() : p.groupSelection()),
      renameWire: p.renameWire,
      addJunction: () => {
        if (!p.binding()) return;
        if (p.selectedWireIds().length === 2) {
          p.changeCrossing?.();
          return;
        }
        const wire = p
          .listWires()
          .find((candidate) => p.selectedWireIds().includes(String(candidate.id)));
        const midpoint = wire ? wireJunctionMidpoint(wire.points) : null;
        if (!wire || !midpoint) {
          p.setStatus(t("status.selectWireName", p.locale()));
          return;
        }
        p.dispatchJunction(midpoint, wire.id);
        p.setStatus(t("status.junctionAdded", p.locale()));
        p.refresh();
      },
      createWire: p.createWire,
      placeLast: () => {
        const typeId = p.lastPlaceType();
        p.choosePlaceType(typeId);
        p.setCommentMode(false);
        p.setBlueprintStamp(null);
        const name =
          componentCopy(typeId, p.locale(), { name: typeId.replace(/^C-/, "") }).name ||
          typeId.replace(/^C-/, "");
        p.setStatus(t("status.place", p.locale()).replace("{name}", name));
      },
      focusPaletteSearch: () => {
        p.setLeftPanel("assets");
        queueMicrotask(() => {
          const input = document.querySelector<HTMLInputElement>("[data-palette-search]");
          input?.focus();
          input?.select();
        });
      },
      freezeSimulation: p.freezeSimulation,
      beginSpacePan: p.beginSpacePan,
      history: p.history,
      zOrder: (action: ZAction) => {
        const ids = p.selectedIds();
        if (p.binding()) {
          if (action === "front") p.bringToFront(ids);
          else if (action === "back") p.sendToBack(ids);
          else if (action === "forward") p.bringForward(ids);
          else p.sendBackward(ids);
        }
        p.setStatus(t(zOrderStatusKey(action), p.locale()));
        p.refresh();
      },
      cycleLayer: (direction) => {
        const next = cycleLayerId(p.layers(), p.activeLayerId(), direction);
        if (next) p.selectLayer(next);
      },
      copyStyle: p.copyStyle,
      pasteStyle: p.pasteStyle,
      copySelectionText: p.copySelectionText,
      copySelection: p.copySelection,
      cutSelection: p.cutSelection,
      rotateSelection: p.rotateSelection,
      alignSelection: p.alignSelection,
      toggleFlow: () => {
        p.setFlowAnim((value) => {
          const next = !value;
          p.setStatus(next ? t("status.flowOn", p.locale()) : t("status.flowOff", p.locale()));
          return next;
        });
        p.refresh();
      },
      fitSelection: (all) => {
        if (!all) {
          p.fitSelection();
          return;
        }
        const previous = [...p.selectedIds()];
        p.setSelectedIds([]);
        p.fitSelection();
        p.setSelectedIds(previous);
      },
      toggleGuides: () => {
        p.setGuidesEnabled((value) => {
          const next = !value;
          p.setStatus(next ? t("status.guidesOn", p.locale()) : t("status.guidesOff", p.locale()));
          return next;
        });
        p.refresh();
      },
      toggleMagnet: () => {
        p.setMagnetEnabled((value) => {
          const next = !value;
          p.setStatus(next ? t("status.magnetOn", p.locale()) : t("status.magnetOff", p.locale()));
          if (!next) p.setMagnet(null);
          return next;
        });
        p.refresh();
      },
      toggleGrid: () => {
        p.setShowGrid((value) => {
          const next = !value;
          p.setStatus(next ? t("status.gridOn", p.locale()) : t("status.gridOff", p.locale()));
          return next;
        });
        p.refresh();
      },
      snapSelection: p.snapSelection,
      flipSelection: p.flipSelection,
      pasteSelection: p.pasteSelection,
      duplicateSelection: (mirror, offset) =>
        mirror ? p.mirrorDuplicate(mirror) : p.duplicateSelection(offset),
      selectAll: (wires) => (wires ? p.selectAllWires() : p.selectAllComponents()),
      selectSameType: p.selectSameType,
      replaceSelectionType: p.replaceSelectionType,
      centerSelection: p.centerSelection,
      resetZoom: () => {
        p.resetZoom();
        p.setStatus(t("status.zoom100", p.locale()));
      },
      cycleSelection: p.cycleSelection,
      deleteSelection: p.deleteSelection,
      editSelection: p.editSelection,
      nudgeSelection: (direction, multiplier) => {
        if (!p.binding() || p.selectedIds().length === 0) return;
        const { dx, dy } = nudgeSelectionDelta(direction, multiplier, p.grid);
        const commands = nudgeMoveCommands(
          p.components().map((component) => ({
            id: component.id,
            x: component.x ?? 0,
            y: component.y ?? 0,
            ...(component.locked !== undefined ? { locked: component.locked } : {}),
          })),
          p.selectedIds(),
          dx,
          dy,
          p.grid,
        ).map((command) => ({
          ...command,
          id: command.id as ComponentId,
        }));
        if (commands.length) p.dispatchNudge(commands);
        p.refresh();
        p.setStatus(
          t("status.movedParts", p.locale())
            .replace("{n}", String(commands.length))
            .replace("{step}", String(p.grid * multiplier)),
        );
      },
      selectTool: (nextTool) => {
        p.setTool(nextTool);
        queueMicrotask(() => p.focusCanvas());
      },
      testMission: p.testMission,
      openComment: () => {
        p.setCommentMode(true);
        p.setStatus(t("dock.commentOn", p.locale()));
      },
    },
  });
}
