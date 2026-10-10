import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { G } from "../model/types";
import { Canvas2D, screenToWorld, zoomAt } from "../canvas/Canvas2D";
import { placeAt, viewport } from "../canvas/place";
import {
  activeCircuit,
  addNote,
  commit,
  nudgeSelection,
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
import { Scene3D, preload3D } from "../view3d/LazyScene3D";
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
import { Hotbar } from "./game/Hotbar";
import { OrderHud } from "./game/OrderHud";
import { PlacementGhost } from "./game/PlacementGhost";
import { WorkshopTopBar } from "./game/WorkshopTopBar";
import { cancelPlacing, cycleHotbarPage, placeHeld, rotatePlacing, selectHotbarSlot } from "./game/placing";

const lastPointer = { x: 0, y: 0 };

export function Editor() {
  const view = useStore(editor, (s) => s.view);
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  // The Workshop and the levels are the game: full-bleed canvas, hotbar, one goal card.
  // A blank circuit stays a pro editor with panels.
  const game = !!project.workshop || !!project.levelId;
  const workshop = !!project.workshop;
  const placing = useStore(editor, (s) => s.placing);
  const ready3d = useStore(editor, (s) => s.view3dReady);
  useEffect(() => preload3D(), []);
  const viewFrom = useStore(editor, (s) => s.viewFrom);
  const leaving2d = useStore(editor, (s) => s.viewLeaving === "2d");
  const drawer = useStore(editor, (s) => s.partsDrawer);
  const hasSelection = useStore(editor, (s) => s.selection.length > 0);
  const bottom = useStore(editor, (s) => s.bottom);
  useGlobalKeys();
  useSimLoop();
  useSlowmoLoop();
  const [bom, setBom] = useState<[string, number][]>([]);
  const stageRef = useRef<HTMLElement>(null);
  // order details: open on roomy screens, tucked away on phones
  // details start open only for brand-new players (they hold the how-to); the HUD covers the rest
  // details start closed: the order bar and the ghost on the floor say what to do; "!" opens them when needed
  const [dock, setDock] = useState(false);

  // leaving the workshop (or opening a level) drops whatever the hotbar was holding
  useEffect(() => {
    if (!game && editor.get().placing) editor.set({ placing: null, partsDrawer: false });
  }, [game]);

  const stageLocal = (e: { clientX: number; clientY: number }) => {
    const r = stageRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  return (
    <div className={`editor${game ? " gm" : ""}${game && placing ? " gm-placing" : ""}${!game && placing ? " ix-placing" : ""}`}>
      {game ? <WorkshopTopBar /> : <TopBar />}
      {game ? (
        drawer && (
          <div className="gm-drawer">
            <button className="gm-drawer-close icon-btn" aria-label={tr("gm.close")} onClick={() => editor.set({ partsDrawer: false })}>
              <I.x size={15} />
            </button>
            <LeftPanel />
          </div>
        )
      ) : (
        <LeftPanel />
      )}
      <main
        className="stage"
        ref={stageRef}
        onPointerMove={(e) => {
          const p = stageLocal(e);
          lastPointer.x = p.x;
          lastPointer.y = p.y;
        }}
        onPointerDownCapture={(e) => {
          // Holding a hotbar part: a left click on the canvas stamps it; middle-drag / space-drag still pan.
          const s = editor.get();
          if (!s.placing || s.view !== "2d" || keyState.space) return;
          if (!(e.target as Element).closest(".canvas")) return;
          if (e.button === 2) {
            e.stopPropagation();
            return;
          }
          if (e.button !== 0) return;
          e.stopPropagation();
          e.preventDefault();
          const p = stageLocal(e);
          const w = screenToWorld(s.camera, p.x, p.y);
          const id = placeHeld(w.x / G, w.y / G);
          // Editor (not the Workshop): click a part, click the canvas, done — like Logisim / Figma.
          // Hold Shift to keep stamping copies.
          if (!s.project.workshop && !s.project.levelId && !e.shiftKey) editor.set({ placing: null, selection: id ? [id] : [] });
        }}
        onDoubleClickCapture={(e) => {
          // stamping quickly must not open quick-add
          if (editor.get().placing) e.stopPropagation();
        }}
        onContextMenuCapture={(e) => {
          // in 2.5D/3D right-drag orbits the camera; the 3D view handles right-click itself
          if (!editor.get().placing || editor.get().view !== "2d") return;
          e.preventDefault();
          e.stopPropagation();
          cancelPlacing();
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
        {/* One world: the 2D canvas stays mounted (underneath) while the 3D view loads, and mounts early while the
            3D camera flies back to top-down, so a view switch never re-fits or flashes. Same tree slot either way. */}
        {(view === "2d" || leaving2d || (!ready3d && viewFrom === "2d" && view !== "pcb")) && <Canvas2D />}
        {view === "2d" ? (
          <>
            {!game && <EmptyState />}
            <QuickAdd />
            <Toolbar game={game} />
            {placing && <PlacementGhost stage={stageRef} />}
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
        {/* in the game layout the goal card / order bar carry the objective; the HUD would collide with the hotbar */}
        {view === "2d" && !game && <ObjectivesHUD />}
        {game ? (
          <>
            {workshop && active === project.main && <OrderHud dockOpen={dock} onToggleDock={() => setDock(!dock)} />}
            {/* HubPanel runs the factory, so it stays mounted; the dock only hides it */}
            {workshop && active === project.main && (
              <div className={`gm-hubdock${dock ? "" : " closed"}`} aria-hidden={!dock}>
                <HubPanel />
              </div>
            )}
            {bottom && (
              <div className="gm-bottom">
                <BottomPanel />
              </div>
            )}
            <Hotbar />
            {hasSelection && (
              <div className="gm-inspector">
                <button className="gm-inspector-close icon-btn" aria-label={tr("gm.close")} onClick={() => editor.set({ selection: [] })}>
                  <I.x size={14} />
                </button>
                <Inspector />
              </div>
            )}
          </>
        ) : null}
      </main>
      {!game && <Inspector />}
      {!game && <BottomPanel />}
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
      // Workshop = game controls: number keys pick hotbar slots, R spins the held part, Esc drops it.
      if (s.project.workshop) {
        if (e.altKey && /^Digit[1-4]$/.test(e.code)) {
          e.preventDefault();
          setView((["2d", "iso", "3d", "pcb"] as const)[Number(e.code.slice(5)) - 1]!);
          return;
        }
        if (s.placing && k === "escape") {
          cancelPlacing();
          return;
        }
        if (s.placing && k === "r") {
          rotatePlacing(e.shiftKey ? -1 : 1);
          return;
        }
        if (!e.shiftKey && !e.altKey && /^Digit[0-9]$/.test(e.code)) {
          const n = Number(e.code.slice(5));
          selectHotbarSlot(n === 0 ? 9 : n - 1);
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
          nudgeSelection(dx, dy);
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
