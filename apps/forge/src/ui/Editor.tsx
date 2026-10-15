import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { G } from "../model/types";
import { Canvas2D, screenToWorld } from "../canvas/Canvas2D";
import { placeAt } from "../canvas/place";
import { commit, editor, engine, requestFit, setView } from "../state/editor";
import { useStore } from "../state/store";
import { beginCanvasPointer, listenCanvasActivity } from "../state/canvasActivity";
import { Scene3D, preload3D } from "../view3d/LazyScene3D";
import { starterCircuit } from "../game/examples";
import { BottomPanel } from "./BottomPanel";
import { DND_TYPE, LeftPanel } from "./LeftPanel";
import { LevelPanel } from "./LevelPanel";
import { ProfessionalPanels, useProfessionalPanels } from "./ProfessionalPanels";
import { ObjectivesHUD } from "./Objectives";
import { HubPanel } from "./Hub";
import { ChipDialog, Palette, Shortcuts } from "./Overlays";
import { QuickAdd } from "./QuickAdd";
import { Toolbar, TopBar } from "./TopBar";
import { keyState } from "./keys";
import { listenEditorKeys } from "./editorShortcuts";
import { tr, useT } from "./useT";
import { levelById } from "../game/levels";
import { I } from "./icons";
import { Hotbar } from "./game/Hotbar";
import { OrderHud } from "./game/OrderHud";
import { PlacementGhost } from "./game/PlacementGhost";
import { WorkshopTopBar } from "./game/WorkshopTopBar";
import { cancelPlacing, placeHeld } from "./game/placing";
import { finishPlacement } from "./game/placementMode";
import { GameProperties } from "./game/GameProperties";
import { CircuitNavigator } from "./CircuitNavigator";
import { FirstPixelPanel } from "./FirstPixelPanel";
import { isFirstPixelProject } from "../game/firstPixel";

const lastPointer = { x: 0, y: 0 };

export function Editor() {
  const view = useStore(editor, (s) => s.view);
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  // The Workshop and the levels are the game: full-bleed canvas, hotbar, one goal card.
  // A blank circuit stays a pro editor with panels.
  const game = !!project.workshop || !!project.levelId;
  const workshop = !!project.workshop;
  const firstPixel = isFirstPixelProject(project);
  const panels = useProfessionalPanels(firstPixel);
  const panelsId = useId();
  const placing = useStore(editor, (s) => s.placing);
  const ready3d = useStore(editor, (s) => s.view3dReady);
  useEffect(() => preload3D(), []);
  const viewFrom = useStore(editor, (s) => s.viewFrom);
  const leaving2d = useStore(editor, (s) => s.viewLeaving === "2d");
  const drawer = useStore(editor, (s) => s.partsDrawer);
  const bottom = useStore(editor, (s) => s.bottom);
  useGlobalKeys();
  useEffect(() => listenCanvasActivity(), []);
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
    <div
      className={`editor${game ? " gm" : ""}${game && placing ? " gm-placing" : ""}${!game && placing ? " ix-placing" : ""}`}
      data-pro-panels={game ? undefined : panels.open ? "open" : "closed"}
    >
      {game ? <WorkshopTopBar /> : <TopBar panelsOpen={panels.open} onTogglePanels={panels.toggle} panelsId={panelsId} />}
      {game ? (
        drawer && (
          <div className="gm-drawer">
            <button
              className="gm-drawer-close icon-btn"
              aria-label={tr("gm.close")}
              onClick={() => editor.set({ partsDrawer: false })}
            >
              <I.x size={15} />
            </button>
            <LeftPanel />
          </div>
        )
      ) : (
        <ProfessionalPanels open={panels.open} id={panelsId} />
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
          beginCanvasPointer(e.pointerId);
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
          finishPlacement(id, e.shiftKey);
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
        {(view === "2d" || leaving2d || (!ready3d && viewFrom === "2d" && view !== "pcb")) && (
          <Canvas2D />
        )}
        {view === "2d" ? (
          <>
            {!game && <EmptyState />}
            <QuickAdd />
            <Toolbar game={game} />
            {placing && <PlacementGhost stage={stageRef} />}
          </>
        ) : (
          <>
            <Scene3D
              project={project}
              circuitId={active}
              engine={engine}
              mode={view}
              onStats={setBom}
            />
            {view === "pcb" && bom.length > 0 && (
              <div className="pcb-legend">
                <b>{tr("board.previewParts")}</b>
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
        <FirstPixelPanel />
        {/* in the game layout the goal card / order bar carry the objective; the HUD would collide with the hotbar */}
        {view === "2d" && !game && !firstPixel && <ObjectivesHUD />}
        {game ? (
          <>
            {workshop && active === project.main && (
              <OrderHud dockOpen={dock} onToggleDock={() => setDock(!dock)} />
            )}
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
            <GameProperties />
          </>
        ) : null}
      </main>
      {!game && <BottomPanel />}
      <ChipDialog />
      <Palette />
      <Shortcuts />
      <CircuitNavigator />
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
          commit((c) => ({
            ...c,
            parts: [...c.parts, ...s.parts],
            wires: [...c.wires, ...s.wires],
          }));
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
  useEffect(() => listenEditorKeys(() => lastPointer), []);
}
