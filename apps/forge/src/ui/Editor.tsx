import { useEffect, useSyncExternalStore } from "react";
import { G } from "../model/types";
import { Canvas2D, screenToWorld, zoomAt } from "../canvas/Canvas2D";
import { placeAt, viewport } from "../canvas/place";
import {
  activeCircuit,
  addNote,
  commit,
  copySelection,
  deleteSelection,
  duplicateSelection,
  editor,
  engine,
  enterChip,
  exitChip,
  paste,
  redo,
  requestFit,
  rotateSelection,
  selectAll,
  setView,
  toast,
  undo,
} from "../state/editor";
import { useStore } from "../state/store";
import { Scene3D } from "../view3d/LazyScene3D";
import { starterCircuit } from "../game/examples";
import { BottomPanel } from "./BottomPanel";
import { Inspector } from "./Inspector";
import { DND_TYPE, LeftPanel } from "./LeftPanel";
import { LevelPanel } from "./LevelPanel";
import { ObjectivesHUD } from "./Objectives";
import { HubPanel } from "./Hub";
import { ChipDialog, Palette, Shortcuts, openChipDialog } from "./Overlays";
import { QuickAdd } from "./QuickAdd";
import { Toolbar, TopBar } from "./TopBar";
import { keyState } from "./keys";
import { tr, useT } from "./useT";
import { levelById } from "../game/levels";
import { I } from "./icons";
import { useState } from "react";

const lastPointer = { x: 0, y: 0 };

export function Editor() {
  const view = useStore(editor, (s) => s.view);
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  useGlobalKeys();
  useSimLoop();
  useSlowmoLoop();
  const [bom, setBom] = useState<[string, number][]>([]);

  return (
    <div className="editor">
      <TopBar />
      <LeftPanel />
      <main
        className="stage"
        onPointerMove={(e) => {
          const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
          lastPointer.x = e.clientX - r.left;
          lastPointer.y = e.clientY - r.top;
        }}
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes(DND_TYPE)) {
            e.preventDefault();
            e.dataTransfer.dropEffect = "copy";
          }
        }}
        onDrop={(e) => {
          const raw = e.dataTransfer.getData(DND_TYPE);
          if (!raw) return;
          e.preventDefault();
          const { kind, chip } = JSON.parse(raw) as { kind: string; chip?: string };
          const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
          const w = screenToWorld(editor.get().camera, e.clientX - r.left, e.clientY - r.top);
          if (editor.get().view !== "2d") setView("2d");
          placeAt(kind, w.x / G, w.y / G, chip);
        }}
      >
        {view === "2d" ? (
          <>
            <Canvas2D />
            <EmptyState />
            <QuickAdd />
            <Toolbar />
          </>
        ) : (
          <>
            <Scene3D project={project} circuitId={active} engine={engine} mode={view} onStats={setBom} />
            {view === "pcb" && bom.length > 0 && (
              <div className="pcb-legend">
                <b>Bill of materials</b>
                {bom.map(([name, n]) => (
                  <div className="bom" key={name}>
                    <span>{name}</span>
                    <span>×{n}</span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
        <LevelPanel />
        {view === "2d" && <ObjectivesHUD />}
        {project.workshop && active === project.main && <HubPanel />}
      </main>
      <Inspector />
      <BottomPanel />
      <ChipDialog />
      <Palette />
      <Shortcuts />
    </div>
  );
}

function EmptyState() {
  const t = useT();
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const c = project.circuits[active]!;
  if (c.parts.length || c.notes.length || levelById(project.levelId)) return null;
  return (
    <div className="empty">
      <h3>{t("empty.title")}</h3>
      <p>{t("empty.body")}</p>
      <button
        className="btn"
        onClick={() => {
          const s = starterCircuit();
          commit((c) => ({ ...c, parts: [...c.parts, ...s.parts], wires: [...c.wires, ...s.wires] }));
          requestFit();
        }}
      >
        <I.sparkle size={14} /> {t("empty.starter")}
      </button>
    </div>
  );
}

function useSlowmoLoop() {
  const slowmo = useStore(editor, (s) => s.slowmo);
  useEffect(() => {
    if (!slowmo) return;
    const iv = setInterval(() => engine.stepWave(), 260);
    return () => clearInterval(iv);
  }, [slowmo]);
}

function useSimLoop() {
  const running = useStore(editor, (s) => s.running);
  const speed = useStore(editor, (s) => s.speed);
  const screen = useStore(editor, (s) => s.screen);
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const hasClock = engine.hasClock();
  useEffect(() => {
    if (!running || !hasClock || screen !== "editor") return;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const loop = (now: number) => {
      acc += ((now - last) / 1000) * speed * 2;
      last = now;
      let n = 0;
      if (engine.slowmo) acc = Math.min(acc, 1);
      while (acc >= 1 && n < 64 && !(engine.slowmo && engine.busy)) {
        engine.tick();
        acc -= 1;
        n++;
      }
      if (n === 64) acc = 0;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running, speed, hasClock, screen]);
}

function useGlobalKeys() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest("input, textarea, select, [contenteditable]")) return;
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
        editor.set({ camera: zoomAt(s.camera, viewport.w / 2, viewport.h / 2, k === "-" ? 1 / 1.25 : 1.25) });
        return;
      }
      if (mod && k === "s") {
        e.preventDefault();
        toast("Saved on this device ✓", "ok");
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
        case "1":
          setView("2d");
          break;
        case "2":
          setView("iso");
          break;
        case "3":
          setView("3d");
          break;
        case "4":
          setView("pcb");
          break;
        case ".":
          engine.tick();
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
          const w = screenToWorld(s.camera, lastPointer.x, lastPointer.y);
          addNote(w.x / G, w.y / G);
          break;
        }
        case "/": {
          e.preventDefault();
          if (s.view !== "2d") setView("2d");
          const w = screenToWorld(s.camera, lastPointer.x, lastPointer.y);
          editor.set({ quickAdd: { sx: lastPointer.x, sy: lastPointer.y, wx: w.x / G, wy: w.y / G } });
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
          const sel = new Set(s.selection);
          commit((c) => ({
            ...c,
            parts: c.parts.map((p) => (sel.has(p.id) && !p.locked ? { ...p, x: p.x + dx, y: p.y + dy } : p)),
            notes: c.notes.map((n) => (sel.has(n.id) ? { ...n, x: n.x + dx, y: n.y + dy } : n)),
          }));
          break;
        }
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === " ") keyState.space = false;
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onUp);
    };
  }, []);
}
