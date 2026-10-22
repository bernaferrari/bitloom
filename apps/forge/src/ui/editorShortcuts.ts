import { G } from "../model/types";
import { screenToWorld, zoomAt } from "../canvas/Canvas2D";
import { viewport } from "../canvas/place";
import {
  activeCircuit,
  addNote,
  nudgeSelection,
  copySelection,
  deleteSelection,
  duplicateSelection,
  editor,
  enterChip,
  exitChip,
  paste,
  redo,
  requestFit,
  rotateSelection,
  selectAll,
  setView,
  stepClock,
  toast,
  undo,
} from "../state/editor";
import { openChipDialog } from "./Overlays";
import { keyState } from "./keys";
import { tr } from "./useT";
import { editorChromeCopy } from "./editorChromeCopy";
import { cancelPlacing, cycleHotbarPage, rotatePlacing, selectHotbarSlot } from "./game/placing";
import { pickFreeBuildPart } from "./PartsBar";
import { isFirstPixelProject } from "../game/firstPixel";

/** Native controls own typing, activation and navigation; canvas shortcuts own the work surface. */
export function handlesEditorShortcut(e: KeyboardEvent): boolean {
  if (e.defaultPrevented || e.isComposing) return false;
  const target = e.target as Element | null;
  if (
    target?.closest?.("input, textarea, select, [contenteditable]:not([contenteditable='false'])")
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
    "Backspace",
    "Delete",
  ].includes(e.key);
  if (
    !e.metaKey &&
    !e.ctrlKey &&
    nativeNavigation &&
    target?.closest?.(
      "button, a[href], summary, [role='button'], [role='tab'], [role='menuitem'], [role='listbox'], [role='option']",
    )
  )
    return false;
  return true;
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
      const n = copySelection();
      if (n) toast(tr("toast.copied", { n }));
      return;
    }
    if (mod && k === "x") {
      if (copySelection()) deleteSelection();
      return;
    }
    if (mod && k === "v") {
      e.preventDefault();
      paste(2);
      return;
    }
    if (mod && k === "d") {
      e.preventDefault();
      duplicateSelection();
      return;
    }
    if (mod && k === "a") {
      e.preventDefault();
      selectAll();
      return;
    }
    if (mod && k === "g") {
      e.preventDefault();
      if (s.selection.length) openChipDialog("selection");
      return;
    }
    if (mod && (k === "=" || k === "+" || k === "-")) {
      e.preventDefault();
      editor.set({
        camera: zoomAt(s.camera, viewport.w / 2, viewport.h / 2, k === "-" ? 1 / 1.25 : 1.25),
      });
      return;
    }
    if (mod && k === "s") {
      e.preventDefault();
      toast(editorChromeCopy(s.locale, "savedLocal"), "ok");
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
        editor.set({ tool: "wire" });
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
      case "enter": {
        const id = s.selection[0];
        const part = id ? activeCircuit(s).parts.find((p) => p.id === id) : undefined;
        if (part?.kind === "chip") enterChip(part.id);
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
  window.addEventListener("keyup", onUp);
  return () => {
    resetPan();
    window.removeEventListener("blur", resetPan);
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("keyup", onUp);
  };
}
