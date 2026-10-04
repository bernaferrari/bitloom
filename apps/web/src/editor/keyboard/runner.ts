import {
  resolveKeyboardIntent,
  type KeyboardIntent,
  type KeyboardState,
  type KeyboardTarget,
} from "./intents";

export type KeyboardRunnerState = Omit<KeyboardState, "target">;

export type KeyboardRunnerActions = Readonly<{
  pauseResume: () => void;
  pauseOpen: () => void;
  closeSettings: () => void;
  closeMenu: () => void;
  closeComment: () => void;
  clearWorkspace: () => void;
  keyboardHelp: () => void;
  invertSelection: () => void;
  toggleLock: () => void;
  groupSelection: (ungroup: boolean) => void;
  renameWire: () => void;
  addJunction: () => void;
  createWire: () => void;
  placeLast: () => void;
  focusPaletteSearch: () => void;
  freezeSimulation: () => void;
  beginSpacePan: () => void;
  history: (redo: boolean) => void;
  zOrder: (action: "front" | "back" | "forward" | "backward") => void;
  cycleLayer: (direction: -1 | 1) => void;
  copyStyle: () => void;
  pasteStyle: () => void;
  copySelectionText: () => void;
  copySelection: () => void;
  cutSelection: () => void;
  rotateSelection: (degrees: -90 | 90) => void;
  alignSelection: (edge: "left" | "right" | "top" | "bottom") => void;
  toggleFlow: () => void;
  fitSelection: (all: boolean) => void;
  toggleGuides: () => void;
  toggleMagnet: () => void;
  toggleGrid: () => void;
  snapSelection: () => void;
  flipSelection: (axis: "h" | "v") => void;
  pasteSelection: (inPlace: boolean) => void;
  duplicateSelection: (mirror: "h" | "v" | null, offset: boolean) => void;
  selectAll: (wires: boolean) => void;
  selectSameType: () => void;
  replaceSelectionType: () => void;
  centerSelection: () => void;
  resetZoom: () => void;
  cycleSelection: (reverse: boolean) => void;
  deleteSelection: () => void;
  editSelection: () => void;
  nudgeSelection: (direction: "left" | "right" | "up" | "down", multiplier: 1 | 4 | 10) => void;
  selectTool: (tool: "select" | "wire" | "pan") => void;
  testMission: () => void;
  openComment: () => void;
}>;

export type KeyboardRunnerOptions = Readonly<{
  getState: () => KeyboardRunnerState;
  actions: KeyboardRunnerActions;
}>;

function keyboardTarget(event: KeyboardEvent): KeyboardTarget {
  const target = event.target;
  if (typeof HTMLInputElement !== "undefined" && target instanceof HTMLInputElement) return "input";
  if (typeof HTMLTextAreaElement !== "undefined" && target instanceof HTMLTextAreaElement)
    return "textarea";
  if (typeof HTMLSelectElement !== "undefined" && target instanceof HTMLSelectElement)
    return "input";
  if (
    typeof HTMLElement !== "undefined" &&
    target instanceof HTMLElement &&
    target.closest(
      "button, a[href], select, summary, [role='button'], [role='menuitem'], [role='tab'], [role='treeitem'], [role='combobox'], [role='option'], [role='checkbox'], [role='switch'], [role='radio'], [role='slider']",
    )
  )
    return "control";
  return typeof HTMLElement !== "undefined" &&
    target instanceof HTMLElement &&
    target.isContentEditable
    ? "contenteditable"
    : "other";
}

function strokeFromEvent(event: KeyboardEvent) {
  return {
    key: event.key,
    code: event.code,
    metaKey: event.metaKey,
    ctrlKey: event.ctrlKey,
    altKey: event.altKey,
    shiftKey: event.shiftKey,
    repeat: event.repeat,
  } as const;
}

/**
 * Resolves and executes one editor keyboard command without owning Solid state.
 * The app supplies state reads and semantic actions; this runner owns the
 * browser-target policy, default prevention, and exhaustive intent dispatch.
 */
export function createKeyboardHandler(
  options: KeyboardRunnerOptions,
): (event: KeyboardEvent) => void {
  return (event) => {
    if (event.defaultPrevented || event.isComposing) return;
    const intent = resolveKeyboardIntent(strokeFromEvent(event), {
      ...options.getState(),
      target: keyboardTarget(event),
    });
    if (intent.type === "none") return;
    event.preventDefault();
    if (intent.type === "block") return;
    executeKeyboardIntent(intent, options.actions);
  };
}

function executeKeyboardIntent(
  intent: Exclude<KeyboardIntent, { type: "none" | "block" }>,
  actions: KeyboardRunnerActions,
): void {
  switch (intent.type) {
    case "pause.resume":
      return actions.pauseResume();
    case "pause.open":
      return actions.pauseOpen();
    case "settings.close":
      return actions.closeSettings();
    case "menu.close":
      return actions.closeMenu();
    case "comment.close":
      return actions.closeComment();
    case "workspace.clear":
      return actions.clearWorkspace();
    case "keyboard.help":
      return actions.keyboardHelp();
    case "selection.invert":
      return actions.invertSelection();
    case "selection.lock-toggle":
      return actions.toggleLock();
    case "selection.group":
      return actions.groupSelection(intent.ungroup);
    case "wire.rename":
      return actions.renameWire();
    case "junction.add":
      return actions.addJunction();
    case "wire.keyboard":
      return actions.createWire();
    case "place.last":
      return actions.placeLast();
    case "palette.search":
      return actions.focusPaletteSearch();
    case "simulation.freeze":
      return actions.freezeSimulation();
    case "pan.space":
      return actions.beginSpacePan();
    case "history":
      return actions.history(intent.redo);
    case "zorder":
      return actions.zOrder(intent.action);
    case "layer.cycle":
      return actions.cycleLayer(intent.direction);
    case "style.copy":
      return actions.copyStyle();
    case "style.paste":
      return actions.pasteStyle();
    case "selection.copy-text":
      return actions.copySelectionText();
    case "selection.copy":
      return actions.copySelection();
    case "selection.cut":
      return actions.cutSelection();
    case "selection.rotate":
      return actions.rotateSelection(intent.degrees);
    case "selection.align":
      return actions.alignSelection(intent.edge);
    case "flow.toggle":
      return actions.toggleFlow();
    case "selection.fit":
      return actions.fitSelection(intent.all);
    case "guides.toggle":
      return actions.toggleGuides();
    case "magnet.toggle":
      return actions.toggleMagnet();
    case "grid.toggle":
      return actions.toggleGrid();
    case "selection.snap":
      return actions.snapSelection();
    case "selection.flip":
      return actions.flipSelection(intent.axis);
    case "selection.paste":
      return actions.pasteSelection(intent.inPlace);
    case "selection.duplicate":
      return actions.duplicateSelection(intent.mirror, intent.offset);
    case "selection.all":
      return actions.selectAll(intent.wires);
    case "selection.same-type":
      return actions.selectSameType();
    case "selection.replace-type":
      return actions.replaceSelectionType();
    case "selection.center":
      return actions.centerSelection();
    case "zoom.reset":
      return actions.resetZoom();
    case "selection.cycle":
      return actions.cycleSelection(intent.reverse);
    case "selection.delete":
      return actions.deleteSelection();
    case "selection.edit":
      return actions.editSelection();
    case "selection.nudge":
      return actions.nudgeSelection(intent.direction, intent.multiplier);
    case "tool.select":
      return actions.selectTool("select");
    case "tool.wire":
      return actions.selectTool("wire");
    case "tool.pan":
      return actions.selectTool("pan");
    case "mission.test":
      return actions.testMission();
    case "comment.open":
      return actions.openComment();
  }
}
