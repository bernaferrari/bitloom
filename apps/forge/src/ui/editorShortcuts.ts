import { toggleWireProbe } from "../canvas/wireProbes";
import { G } from "../model/types";
import { screenToWorld, zoomAt } from "../canvas/Canvas2D";
import { placeHeldFree, revealSelection, viewport } from "../canvas/place";
import { copyToClipboard, cutToClipboard, pasteText } from "./systemClipboard";
import {
  activeCircuit,
  addNote,
  nudgeSelection,
  deleteSelection,
  duplicateSelection,
  editor,
  enterChip,
  exitChip,
  redo,
  requestFit,
  rotateSelection,
  selectAll,
  setView,
  stepClock,
  toast,
  undo,
  setWireTags,
  type EditorState,
} from "../state/editor";
import { saveAcknowledged } from "../state/storage";
import { makeChipNow } from "../state/chipLoop";
import { keyState } from "./keys";
import { startBoardRename } from "../canvas/boardRename";
import { startWireTagEdit } from "../state/wireTagEdit";
import { nextWireTag } from "../model/wireTags";
import { tr } from "./useT";
import { openWireDialog } from "./WireDialog";
import { editorChromeCopy } from "./editorChromeCopy";
import { cancelPlacing, cycleHotbarPage, rotatePlacing, selectHotbarSlot } from "./game/placing";
import { finishPlacement } from "./game/placementMode";
import { pickFreeBuildPart } from "./PartsBar";
import { isFirstPixelProject } from "../game/firstPixel";

export { pasteText, copyToClipboard, cutToClipboard };

/** The wires in the selection, in board order. */
function selectedWires(s: EditorState) {
  const ids = new Set(s.selection);
  return activeCircuit(s).wires.filter((w) => ids.has(w.id));
}

/** Native controls own typing, activation and navigation; canvas shortcuts own the work surface. */
export function handlesEditorShortcut(e: KeyboardEvent): boolean {
  if (e.defaultPrevented || e.isComposing) return false;
  const target = e.target as Element | null;
  if (
    target?.closest?.("input:not([type='checkbox']):not([type='radio']), textarea, select, [contenteditable]:not([contenteditable='false'])")
  )
    return false;
  if (target?.closest?.("[role='dialog'], [aria-modal='true']")) return false;
  const nativeNavigation = [
    " ",
    "Enter",
    "ArrowLeft",
    "ArrowRight",
    "ArrowUp",
    "ArrowDown",
    "Home",
    "End",
    "PageUp",
    "PageDown",
  ].includes(e.key);
  if (
    !e.metaKey &&
    !e.ctrlKey &&
    nativeNavigation &&
    target?.closest?.(
      "input[type='checkbox'], input[type='radio'], button, a[href], summary, [role='button'], [role='tab'], [role='menuitem'], [role='listbox'], [role='option']",
    )
  )
    return false;
  // A plain button has no use for Delete, so after clicking Rotate in the inspector Delete still deletes the part;
  // only lists whose items can be removed keep it.
  if (!e.metaKey && !e.ctrlKey && (e.key === "Backspace" || e.key === "Delete") && target?.closest?.("[role='listbox'], [role='option'], [role='menuitem'], [role='tab']"))
    return false;
  return true;
}

let pasteTimer: ReturnType<typeof setTimeout> | undefined;
function waitForPaste() {
  clearTimeout(pasteTimer);
  pasteTimer = setTimeout(() => {
    pasteTimer = undefined;
    pasteText(null);
  }, 120);
}

function onPasteEvent(e: ClipboardEvent) {
  const target = e.target as Element | null;
  if (target?.closest?.("input:not([type='checkbox']):not([type='radio']), textarea, select, [contenteditable]:not([contenteditable='false']), [role='dialog'], [aria-modal='true']")) return;
  // Only a ⌘V that the board itself saw counts (not a paste from the browser's menu over a panel).
  if (pasteTimer === undefined) return;
  clearTimeout(pasteTimer);
  pasteTimer = undefined;
  e.preventDefault();
  pasteText(e.clipboardData?.getData("text/plain"));
}

/** Install the editor keyboard contract, keeping it independent of React rendering. */
export function listenEditorKeys(lastPointer: () => { x: number; y: number }): () => void {
  const onKey = (e: KeyboardEvent) => {
    if (!handlesEditorShortcut(e)) return;
    const s = editor.get();
    const mod = e.metaKey || e.ctrlKey;
    const k = e.key.toLowerCase();

    if (e.key === " " && !e.shiftKey) {
      keyState.space = true;
      e.preventDefault();
      return;
    }
    if (mod && k === "k") {
      e.preventDefault();
      editor.set({ palette: !s.palette });
      return;
    }
    if (s.palette || s.shortcuts) {
      if (e.key === "Escape") editor.set({ palette: false, shortcuts: false });
      return;
    }
    if (mod && k === "z") {
      e.preventDefault();
      if (e.shiftKey) redo();
      else undo();
      return;
    }
    if (mod && k === "y") {
      e.preventDefault();
      redo();
      return;
    }
    if (mod && k === "c") {
      copyToClipboard();
      return;
    }
    if (mod && k === "x") {
      cutToClipboard();
      return;
    }
    if (mod && k === "v") {
      // The browser's own paste event brings the system clipboard (a copy from another tab or window).
      // A replayed key never gets one, so it pastes this window's copy now; a swallowed real one, shortly after.
      if (e.isTrusted) waitForPaste();
      else pasteText(null);
      return;
    }
    if (mod && k === "d") {
      e.preventDefault();
      duplicateSelection();
      revealSelection();
      return;
    }
    if (mod && k === "a") {
      e.preventDefault();
      selectAll();
      return;
    }
    if (mod && k === "g") {
      e.preventDefault();
      if (s.selection.length) makeChipNow();
      return;
    }
    if ((mod || (s.view === "2d" && !e.altKey)) && (k === "=" || k === "+" || k === "-")) {
      e.preventDefault();
      // Plain +/- keeps the pad under the pointer. Preserve the centered Cmd/Ctrl shortcut.
      const p = lastPointer();
      const pointed = !mod && p.x > 0 && p.y > 0 && p.x < viewport.w && p.y < viewport.h;
      editor.set({
        camera: zoomAt(s.camera, pointed ? p.x : viewport.w / 2, pointed ? p.y : viewport.h / 2, k === "-" ? 1 / 1.25 : 1.25),
      });
      return;
    }
    if (mod && k === "s") {
      e.preventDefault();
      void saveAcknowledged(s.project).then((saved) => {
        if (saved && editor.get().project === s.project) toast(editorChromeCopy(s.locale, "savedLocal"), "ok");
      });
      return;
    }
    if (mod) return;

    if (e.shiftKey && e.code === "Space") {
      e.preventDefault();
      editor.set({ running: !s.running });
      return;
    }
    if (e.shiftKey && (e.code === "Digit1" || e.key === "!")) {
      requestFit();
      return;
    }
    // Holding a part: Enter stamps it under the pointer (at the nearest clear spot), no mouse click needed.
    if (s.placing && k === "enter" && s.view === "2d") {
      e.preventDefault();
      const pointer = lastPointer();
      // Before the pointer has been over the board, the middle of the view is the natural spot.
      const at = pointer.x || pointer.y ? pointer : { x: viewport.w / 2, y: viewport.h / 2 };
      const w = screenToWorld(s.camera, at.x, at.y);
      finishPlacement(placeHeldFree(w.x / G, w.y / G), e.shiftKey);
      return;
    }
    // Levels and the Workshop share a hotbar; its printed shortcuts must work in both.
    if (s.placing && k === "r") {
      rotatePlacing(e.shiftKey ? -1 : 1);
      return;
    }
    // Views live on ⌥1–4 everywhere, so the plain number keys can pick parts.
    if (e.altKey && /^Digit[1-4]$/.test(e.code)) {
      e.preventDefault();
      setView((["2d", "iso", "3d", "pcb"] as const)[Number(e.code.slice(5)) - 1]!);
      return;
    }
    if (s.project.workshop || s.project.levelId) {
      if (s.placing && k === "escape") {
        cancelPlacing();
        return;
      }
      if (!e.shiftKey && !e.altKey && /^Digit[0-9]$/.test(e.code)) {
        const n = Number(e.code.slice(5));
        if (!e.repeat) selectHotbarSlot(n === 0 ? 9 : n - 1);
        return;
      }
      if (k === "q") {
        cycleHotbarPage(e.shiftKey ? -1 : 1);
        return;
      }
      if (k === "b") {
        editor.set({ partsDrawer: !s.partsDrawer });
        return;
      }
    }
    if (s.placing && k === "escape") {
      cancelPlacing();
      return;
    }
    // Free build: 1–9 pick the parts bar tiles (the lesson keeps its own small toolset).
    if (!e.shiftKey && !e.altKey && /^Digit[1-9]$/.test(e.code) && !isFirstPixelProject(s.project)) {
      if (!e.repeat) pickFreeBuildPart(Number(e.code.slice(5)) - 1);
      return;
    }
    switch (k) {
      case "escape":
        if (s.quickAdd) editor.set({ quickAdd: null });
        else if (s.selection.length) editor.set({ selection: [] });
        else if (s.tool !== "select") editor.set({ tool: "select" });
        else exitChip();
        break;
      case "delete":
      case "backspace":
        deleteSelection();
        break;
      case "v":
        editor.set({ tool: "select" });
        break;
      case "h":
        editor.set({ tool: "hand" });
        break;
      case "w":
        if (e.shiftKey) openWireDialog();
        else editor.set({ tool: "wire" });
        break;
      case "r":
        rotateSelection(e.shiftKey ? -1 : 1);
        break;
      case ".":
        stepClock();
        break;
      case "t":
        editor.set({ bottom: s.bottom === "waves" ? null : "waves" });
        break;
      case "m":
        editor.set({ slowmo: !s.slowmo });
        break;
      case "y":
        editor.set({ bottom: s.bottom === "table" ? null : "table" });
        break;
      case "e":
        editor.set({ bottom: s.bottom === "verilog" ? null : "verilog" });
        break;
      case "?":
        editor.set({ shortcuts: true });
        break;
      case "n": {
        const w = screenToWorld(s.camera, lastPointer().x, lastPointer().y);
        addNote(w.x / G, w.y / G);
        break;
      }
      case "/": {
        e.preventDefault();
        if (s.view !== "2d") setView("2d");
        const w = screenToWorld(s.camera, lastPointer().x, lastPointer().y);
        editor.set({
          quickAdd: { sx: lastPointer().x, sy: lastPointer().y, wx: w.x / G, wy: w.y / G },
        });
        break;
      }
      case "p": {
        const wires = selectedWires(s);
        if (wires.length) { e.preventDefault(); toggleWireProbe(wires.map(wire => wire.id)); }
        break;
      }
      case "l": {
        // Name the selected wire right on the board.
        const wire = selectedWires(s)[0];
        if (!wire || s.view !== "2d") break;
        e.preventDefault();
        startWireTagEdit(wire.id);
        break;
      }
      case "c": {
        // Cycle the selected wires' tag colour (⇧C goes back); one undo step.
        const wires = selectedWires(s);
        if (!wires.length) break;
        const tag = nextWireTag(wires[0]!.tag, e.shiftKey ? -1 : 1);
        setWireTags(wires.map((w) => w.id), { tag: tag ?? null });
        toast(`${tr("wire.color")}: ${tag ? tr(`wire.tag.${tag}`) : tr("wire.noColor")}`);
        break;
      }
      case "enter":
      case "f2": {
        const id = s.selection.length === 1 ? s.selection[0] : undefined;
        if (id && s.view === "2d" && activeCircuit(s).wires.some((w) => w.id === id)) {
          e.preventDefault();
          startWireTagEdit(id);
          break;
        }
        const part = id ? activeCircuit(s).parts.find((p) => p.id === id) : undefined;
        if (!part) break;
        // Enter opens a chip; on anything else (and F2 everywhere) it types a new name on the board.
        if (part.kind === "chip" && k === "enter") enterChip(part.id);
        else if (!part.locked && s.view === "2d") {
          e.preventDefault();
          startBoardRename(part.id);
        }
        break;
      }
      case "arrowleft":
      case "arrowright":
      case "arrowup":
      case "arrowdown": {
        if (!s.selection.length) return;
        e.preventDefault();
        const step = e.shiftKey ? 5 : 1;
        const dx = k === "arrowleft" ? -step : k === "arrowright" ? step : 0;
        const dy = k === "arrowup" ? -step : k === "arrowdown" ? step : 0;
        nudgeSelection(dx, dy);
        break;
      }
    }
  };
  const onUp = (e: KeyboardEvent) => {
    if (e.key === " ") keyState.space = false;
  };
  const resetPan = () => {
    keyState.space = false;
  };
  window.addEventListener("blur", resetPan);
  window.addEventListener("keydown", onKey);
  document.addEventListener("paste", onPasteEvent);
  window.addEventListener("keyup", onUp);
  return () => {
    resetPan();
    window.removeEventListener("blur", resetPan);
    window.removeEventListener("keydown", onKey);
    document.removeEventListener("paste", onPasteEvent);
    clearTimeout(pasteTimer);
    pasteTimer = undefined;
    window.removeEventListener("keyup", onUp);
  };
}
