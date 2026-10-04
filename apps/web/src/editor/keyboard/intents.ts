export type KeyboardTarget = "input" | "textarea" | "contenteditable" | "control" | "other";

export type KeyboardState = Readonly<{
  target: KeyboardTarget;
  paused: boolean;
  settingsOpen: boolean;
  moreOpen: boolean;
  commentMode: boolean;
  hasDraftOrSelection: boolean;
  selectionCount: number;
  tool: "select" | "place" | "wire" | "pan" | "comment";
}>;

export type KeyboardStroke = Readonly<{
  key: string;
  code?: string;
  metaKey: boolean;
  ctrlKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  repeat: boolean;
}>;

export type KeyboardIntent =
  | { type: "none" }
  | { type: "block" }
  | { type: "pause.resume" }
  | { type: "pause.open" }
  | { type: "settings.close" }
  | { type: "menu.close" }
  | { type: "comment.close" }
  | { type: "workspace.clear" }
  | { type: "keyboard.help" }
  | { type: "selection.invert" }
  | { type: "selection.lock-toggle" }
  | { type: "selection.group"; ungroup: boolean }
  | { type: "wire.rename" }
  | { type: "junction.add" }
  | { type: "wire.keyboard" }
  | { type: "place.last" }
  | { type: "palette.search" }
  | { type: "simulation.freeze" }
  | { type: "pan.space" }
  | { type: "history"; redo: boolean }
  | { type: "zorder"; action: "front" | "back" | "forward" | "backward" }
  | { type: "layer.cycle"; direction: -1 | 1 }
  | { type: "style.copy" | "style.paste" }
  | { type: "selection.copy-text" | "selection.copy" | "selection.cut" }
  | { type: "selection.rotate"; degrees: -90 | 90 }
  | { type: "selection.align"; edge: "left" | "right" | "top" | "bottom" }
  | { type: "flow.toggle" | "guides.toggle" | "magnet.toggle" | "grid.toggle" }
  | { type: "selection.fit"; all: boolean }
  | { type: "selection.snap" }
  | { type: "selection.flip"; axis: "h" | "v" }
  | { type: "selection.paste"; inPlace: boolean }
  | { type: "selection.duplicate"; mirror: "h" | "v" | null; offset: boolean }
  | { type: "selection.all"; wires: boolean }
  | { type: "selection.same-type" | "selection.replace-type" | "selection.center" }
  | { type: "zoom.reset" }
  | { type: "selection.cycle"; reverse: boolean }
  | { type: "selection.delete" }
  | { type: "selection.edit" }
  | { type: "selection.nudge"; direction: "left" | "right" | "up" | "down"; multiplier: 1 | 4 | 10 }
  | { type: "tool.select" | "tool.wire" | "tool.pan" }
  | { type: "mission.test" }
  | { type: "comment.open" };

const NONE: KeyboardIntent = { type: "none" };

export type StudioCommandShortcutId =
  | "palette-select"
  | "palette-wire"
  | "frame-selection"
  | "toggle-grid";

export const STUDIO_COMMAND_SHORTCUTS: Readonly<
  Record<
    StudioCommandShortcutId,
    Readonly<{
      keys: readonly string[];
      intent: KeyboardIntent;
      state?: Partial<KeyboardState>;
    }>
  >
> = {
  "palette-select": { keys: ["V"], intent: { type: "tool.select" } },
  "palette-wire": { keys: ["W"], intent: { type: "tool.wire" } },
  "frame-selection": { keys: ["F"], intent: { type: "selection.fit", all: false } },
  "toggle-grid": { keys: ["G"], intent: { type: "grid.toggle" } },
};

export function shortcutForStudioCommand(id: StudioCommandShortcutId): readonly string[] {
  return STUDIO_COMMAND_SHORTCUTS[id].keys;
}

export function resolveKeyboardIntent(
  stroke: KeyboardStroke,
  state: KeyboardState,
): KeyboardIntent {
  const key = stroke.key;
  const lower = key.toLowerCase();
  const command = stroke.metaKey || stroke.ctrlKey;
  const editable = ["input", "textarea", "contenteditable"].includes(state.target);
  const control = state.target === "control";

  if (key === "Escape") {
    if (stroke.repeat) return NONE;
    if (editable) return NONE;
    if (state.paused) return { type: "pause.resume" };
    if (state.settingsOpen) return { type: "settings.close" };
    if (state.moreOpen) return { type: "menu.close" };
    if (state.commentMode) return { type: "comment.close" };
    return state.hasDraftOrSelection ? { type: "workspace.clear" } : { type: "pause.open" };
  }
  if (state.paused) return editable ? NONE : { type: "block" };
  if (editable) return NONE;
  // Focused controls own navigation and activation. Letter shortcuts and
  // command-modified editor actions remain available after a toolbar click.
  if (
    control &&
    !command &&
    (key.startsWith("Arrow") ||
      [
        "Tab",
        "Enter",
        " ",
        "Spacebar",
        "Home",
        "End",
        "PageUp",
        "PageDown",
        "Delete",
        "Backspace",
      ].includes(key))
  )
    return NONE;

  // Held shortcuts must not repeatedly mutate the document. Nudge and temporary pan are intentional repeats.
  if (stroke.repeat && stroke.code !== "Space" && !key.startsWith("Arrow")) return NONE;

  if (!command && !stroke.altKey && (key === "?" || (stroke.shiftKey && key === "/")))
    return { type: "keyboard.help" };
  if (!command && !stroke.altKey && lower === "i") return { type: "selection.invert" };
  if (!command && !stroke.altKey && lower === "l") return { type: "selection.lock-toggle" };
  if (command && lower === "g") return { type: "selection.group", ungroup: stroke.shiftKey };
  if (!command && !stroke.altKey && lower === "n") return { type: "wire.rename" };
  if (!command && !stroke.altKey && lower === "j") return { type: "junction.add" };
  if (!command && !stroke.altKey && key === "Enter" && state.tool === "wire")
    return { type: "wire.keyboard" };
  if (
    !command &&
    !stroke.altKey &&
    key === "Enter" &&
    state.tool === "select" &&
    state.selectionCount > 0
  )
    return { type: "selection.edit" };
  if (!command && !stroke.altKey && lower === "q") return { type: "place.last" };
  if (!command && !stroke.altKey && (key === "/" || lower === "p"))
    return { type: "palette.search" };
  if (key === "F8") return { type: "simulation.freeze" };
  if (stroke.code === "Space") return { type: "pan.space" };
  if (command && lower === "z") return { type: "history", redo: stroke.shiftKey };
  if (stroke.ctrlKey && !stroke.metaKey && lower === "y") return { type: "history", redo: true };
  if (command && !stroke.altKey && key === "Enter") return { type: "mission.test" };
  if (command && key === "]") return { type: "zorder", action: "front" };
  if (command && key === "[") return { type: "zorder", action: "back" };
  if (stroke.altKey && !command && (key === "[" || key === "]"))
    return { type: "layer.cycle", direction: key === "]" ? 1 : -1 };
  if (!command && !stroke.altKey && key === "]") return { type: "zorder", action: "forward" };
  if (!command && !stroke.altKey && key === "[") return { type: "zorder", action: "backward" };
  if (command && stroke.altKey && lower === "c") return { type: "style.copy" };
  if (command && stroke.altKey && lower === "v") return { type: "style.paste" };
  if (command && stroke.shiftKey && lower === "c") return { type: "selection.copy-text" };
  if (command && lower === "c") return { type: "selection.copy" };
  if (command && lower === "x") return { type: "selection.cut" };
  if (!command && !stroke.altKey && lower === "r")
    return { type: "selection.rotate", degrees: stroke.shiftKey ? -90 : 90 };
  if (stroke.altKey && !command && lower === "a")
    return { type: "selection.align", edge: stroke.shiftKey ? "right" : "left" };
  if (stroke.altKey && !command && lower === "t")
    return { type: "selection.align", edge: stroke.shiftKey ? "bottom" : "top" };
  if (command && stroke.altKey && lower === "f") return { type: "flow.toggle" };
  if (!command && !stroke.altKey && lower === "f")
    return { type: "selection.fit", all: stroke.shiftKey };
  if (!command && !stroke.altKey && key === "\\") return { type: "guides.toggle" };
  if (!command && !stroke.altKey && lower === "m") return { type: "magnet.toggle" };
  if (!command && !stroke.altKey && lower === "g") return { type: "grid.toggle" };
  if (!command && !stroke.altKey && key === ";" && state.selectionCount > 0)
    return { type: "selection.snap" };
  if (!command && !stroke.altKey && stroke.shiftKey && lower === "h" && state.selectionCount > 0)
    return { type: "selection.flip", axis: "h" };
  if (!command && !stroke.altKey && stroke.shiftKey && lower === "v" && state.selectionCount > 0)
    return { type: "selection.flip", axis: "v" };
  if (command && stroke.shiftKey && lower === "v")
    return { type: "selection.paste", inPlace: true };
  if (command && lower === "v") return { type: "selection.paste", inPlace: false };
  if (command && lower === "d")
    return {
      type: "selection.duplicate",
      mirror: stroke.shiftKey ? (stroke.altKey ? "v" : "h") : null,
      offset: stroke.altKey,
    };
  if (command && stroke.shiftKey && lower === "a") return { type: "selection.all", wires: true };
  if (command && lower === "a") return { type: "selection.all", wires: false };
  if (command && stroke.shiftKey && lower === "t") return { type: "selection.same-type" };
  if (command && stroke.shiftKey && lower === "r") return { type: "selection.replace-type" };
  if (!command && !stroke.altKey && key === ".") return { type: "selection.center" };
  if (!command && !stroke.altKey && (key === "0" || key === "1")) return { type: "zoom.reset" };
  if (!command && !stroke.altKey && key === "Tab")
    return { type: "selection.cycle", reverse: stroke.shiftKey };
  if (key === "Delete" || key === "Backspace") return { type: "selection.delete" };
  if (!command && key.startsWith("Arrow")) {
    const direction = (
      { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down" } as const
    )[key as "ArrowLeft"];
    if (direction)
      return {
        type: "selection.nudge",
        direction,
        multiplier: stroke.shiftKey ? 10 : stroke.altKey ? 4 : 1,
      };
  }
  if (!command && !stroke.altKey && lower === "v") return { type: "tool.select" };
  if (!command && !stroke.altKey && lower === "w") return { type: "tool.wire" };
  if (!command && !stroke.altKey && lower === "h") return { type: "tool.pan" };
  if (!command && !stroke.altKey && lower === "t") return { type: "mission.test" };
  if (!command && !stroke.altKey && lower === "c") return { type: "comment.open" };
  return NONE;
}
