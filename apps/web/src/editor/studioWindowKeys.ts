export type EscapeAction = "ignore" | "close-settings" | "close-more" | "unpause" | "pause";

function isTextEntryTarget(target: EventTarget | null): boolean {
  if (!target || typeof target !== "object") return false;
  const name = (target as { constructor?: { name?: string } }).constructor?.name;
  if (name === "HTMLInputElement" || name === "HTMLTextAreaElement") return true;
  return !!(target as { isContentEditable?: boolean }).isContentEditable;
}

export function resolveEscapeAction(input: {
  key: string;
  target: EventTarget | null;
  settingsOpen: boolean;
  moreOpen: boolean;
  paused: boolean;
}): EscapeAction {
  if (input.key !== "Escape") return "ignore";
  // An open disclosure owns Escape before the global fallback shortcut.
  if (
    typeof Element !== "undefined" &&
    input.target instanceof Element &&
    input.target.closest("details[open][data-escape-dismiss]")
  )
    return "ignore";
  if (isTextEntryTarget(input.target)) return "ignore";
  if (input.settingsOpen) return "close-settings";
  if (input.moreOpen) return "close-more";
  // Steam Deck / browser: Escape pauses even when canvas stole focus
  if (input.paused) return "unpause";
  return "pause";
}

export function resolveHelpAction(input: {
  key: string;
  shiftKey: boolean;
  metaKey: boolean;
  ctrlKey: boolean;
  altKey: boolean;
  target: EventTarget | null;
}): boolean {
  if (input.metaKey || input.ctrlKey || input.altKey) return false;
  if (!(input.key === "?" || (input.shiftKey && input.key === "/"))) return false;
  if (isTextEntryTarget(input.target)) return false;
  return true;
}

export type StudioWindowListenerPorts = Readonly<{
  setGamepadConnected: (v: boolean) => void;
  settingsOpen: () => boolean;
  moreOpen: () => boolean;
  paused: () => boolean;
  setSettingsOpen: (v: boolean) => void;
  setMoreOpen: (v: boolean) => void;
  setPaused: (v: boolean) => void;
  setQuitConfirm: (v: boolean) => void;
  onPause: () => void;
  onHelp: () => void;
}>;

export function installStudioWindowListeners(ports: StudioWindowListenerPorts): () => void {
  const syncPads = () => {
    try {
      const pads = navigator.getGamepads?.() ?? [];
      ports.setGamepadConnected(Array.from(pads).some((pad) => !!pad));
    } catch {
      ports.setGamepadConnected(false);
    }
  };
  syncPads();
  const onConnected = () => {
    ports.setGamepadConnected(true);
  };
  const onDisconnected = () => {
    syncPads();
  };
  const onWinEsc = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.isComposing || event.repeat) return;
    const action = resolveEscapeAction({
      key: event.key,
      target: event.target,
      settingsOpen: ports.settingsOpen(),
      moreOpen: ports.moreOpen(),
      paused: ports.paused(),
    });
    if (action === "ignore") return;
    event.preventDefault();
    if (action === "close-settings") {
      ports.setSettingsOpen(false);
      return;
    }
    if (action === "close-more") {
      ports.setMoreOpen(false);
      return;
    }
    if (action === "unpause") {
      ports.setPaused(false);
      ports.setQuitConfirm(false);
      return;
    }
    ports.onPause();
  };
  const onWinHelp = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.isComposing || event.repeat) return;
    if (
      !resolveHelpAction({
        key: event.key,
        shiftKey: event.shiftKey,
        metaKey: event.metaKey,
        ctrlKey: event.ctrlKey,
        altKey: event.altKey,
        target: event.target,
      })
    )
      return;
    event.preventDefault();
    ports.onHelp();
  };
  window.addEventListener("gamepadconnected", onConnected);
  window.addEventListener("gamepaddisconnected", onDisconnected);
  // Canvas commands and focused disclosures get the first chance to own a key.
  // The window fallback handles shortcuts only when no local handler consumed it.
  window.addEventListener("keydown", onWinEsc);
  window.addEventListener("keydown", onWinHelp);
  return () => {
    window.removeEventListener("gamepadconnected", onConnected);
    window.removeEventListener("gamepaddisconnected", onDisconnected);
    window.removeEventListener("keydown", onWinEsc);
    window.removeEventListener("keydown", onWinHelp);
  };
}

export const CMOS_DBLCLICK_TYPES = new Set(["C-NOT", "C-NAND", "C-NOR", "C-AND", "C-OR"]);

export function resolveCanvasDblClick(input: {
  tool: string;
  hitId: string | null;
  typeId?: string;
  refCircuitId?: string;
}): "ignore" | "enter-module" | "open-cmos" | "open-props" | "fit" {
  if (input.tool !== "select" && input.tool !== "pan") return "ignore";
  if (!input.hitId) return "fit";
  if (input.typeId === "C-SUBCIRCUIT" && input.refCircuitId) return "enter-module";
  if (input.typeId && CMOS_DBLCLICK_TYPES.has(input.typeId)) return "open-cmos";
  return "open-props";
}

export function resolveArmedFoundryModule(
  modules: readonly { id: string; ref?: string; name: string }[],
  ref: string,
): { id: string; ref: string; name: string } | null {
  const mod =
    ref === "latest" || !ref
      ? modules[0]
      : (modules.find((m) => m.id === ref || m.ref === ref) ?? modules[0]);
  if (!mod?.ref) return null;
  return { id: mod.id, ref: mod.ref, name: mod.name };
}

export function shouldNudgeDemandAfterClear(seen: boolean, level: number): boolean {
  return !seen && level <= 1;
}
