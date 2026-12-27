import {isDuo} from "../game/duoPrograms";
import { isPixelComputer } from "../game/pixelComputer";
import { isCoreArray } from "../game/coreArray";
import {isPipelineCpu} from "../game/pipelineCpu";
import { isMips } from "../game/mips";
import { MultiplayerPanel } from "../multiplayer/MultiplayerPanel";
import { MultiplayerOverlay } from "../multiplayer/MultiplayerOverlay";
import { lazy, Suspense, useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { G } from "../model/types";
import { validNandRealization } from "../model/nandPackage";
import type { ScreenBox } from "../canvas/signalLayout";
import { Canvas2D, screenToWorld } from "../canvas/Canvas2D";
import { openPartPicker, placeAt, placeHeldFree } from "../canvas/place";
import { PlacementCues2D } from "../canvas/PlacementCues2D";
import { editor, engine, requestFit, setView } from "../state/editor";
import { useStore } from "../state/store";
import { beginCanvasPointer, listenCanvasActivity } from "../state/canvasActivity";
import { Scene3D } from "../view3d/LazyScene3D";
import { ComponentShelf } from "./ComponentShelf";
import { BottomPanel } from "./BottomPanel";
import { DND_TYPE, LeftPanel } from "./LeftPanel";
import { LiveHandheld } from "./LiveHandheld";
import { ProfessionalPanels, useProfessionalPanels, useDockedInspector } from "./ProfessionalPanels";
import { HubPanel, useWorkshopLocked } from "./Hub";
import { WorkshopTeaser } from "./WorkshopTeaser";
import { WireDialog } from "./WireDialog";
import { ChipDialog, Palette, Shortcuts } from "./Overlays";
import { QuickAdd } from "./QuickAdd";
import { Toolbar, TopBar } from "./TopBar";
import { keyState } from "./keys";
import { listenEditorKeys } from "./editorShortcuts";
import { tr } from "./useT";
import { I } from "./icons";
import { Hotbar } from "./game/Hotbar";
import { CostReadout } from "./game/CostReadout";
import { OrderHud } from "./game/OrderHud";
import { PlacementGhost } from "./game/PlacementGhost";
import { WorkshopTopBar } from "./game/WorkshopTopBar";
import { cancelPlacing } from "./game/placing";
import { finishPlacement } from "./game/placementMode";
import { GameProperties } from "./game/GameProperties";
import { CircuitNavigator } from "./CircuitNavigator";
import { FirstPixelPanel } from "./FirstPixelPanel";
import { PicturePanel } from "./PicturePanel";
import { DemoPanel } from "./DemoPanel";
import { isFirstPixelProject } from "../game/firstPixel";
import { isFirstControllerProject } from "../state/firstPixelSession";
import { WorkbenchEmptyState } from "./WorkbenchEmptyState";
import { PlacementActions } from "./PlacementActions";
import { Nudges } from "./nudges/Nudges";
import { shareView } from "../state/share";
import { SharedBanner } from "./share/SharedBanner";
import { ChallengeCard } from "./share/ChallengeCard";
import "./studio.css";

const lastPointer = { x: 0, y: 0 };
const LevelPanel = lazy(() => import("./LevelPanel").then(m => ({default: m.LevelPanel})));
const PhysicalBoardPreview = lazy(() => import("../view3d/PhysicalBoardPreview").then((module) => ({ default: module.PhysicalBoardPreview })));

export function Editor() {
  const view = useStore(editor, (s) => s.view);
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const liveSelection = useStore(editor, (s) => s.selection);
  const liveCamera = useStore(editor, (s) => s.camera);
  // The Workshop and the levels are the game: full-bleed canvas, hotbar, one goal card.
  // A blank circuit stays a pro editor with panels.
  const machineLevel=useStore(editor,s=>s.machineMode==="level");
  const game = !!project.workshop || !!project.levelId;
  const workshop = !!project.workshop;
  // Before its first order opens, the Workshop shows what it is instead of an empty floor.
  const workshopLocked = useWorkshopLocked();
  // A shared link on screen: read-only, so no building chrome, and a banner instead of the top bar.
  const shared = useStore(shareView, (s) => (s.view?.project.id === project.id ? s.view : null));
  const viewing = !!shared;
  const firstPixel = isFirstPixelProject(project) || isFirstControllerProject(project);
  const physical = validNandRealization(project.nandRealization) ? project.nandRealization : null;
  const panels = useProfessionalPanels();
  const wideStudio = useDockedInspector(!game && !viewing && !firstPixel);
  const [focusMode, setFocusMode] = useState(false);
  const focused = wideStudio && focusMode;
  const dockedInspector = wideStudio && !focused;
  const previousLayout = useRef(dockedInspector);
  useEffect(() => {
    if (previousLayout.current === dockedInspector) return;
    previousLayout.current = dockedInspector;
    if (!game && !viewing && !firstPixel) requestFit();
  }, [dockedInspector, game, viewing, firstPixel]);
  useEffect(() => {
    if (!wideStudio) return;
    const toggle = (event: KeyboardEvent) => {
      if (event.code !== "Backslash" || !(event.metaKey || event.ctrlKey) || event.repeat ||
          document.querySelector("dialog[open]") || (event.target instanceof Element && event.target.closest("input, textarea, [contenteditable]"))) return;
      event.preventDefault();
      setFocusMode(value => !value);
    };
    window.addEventListener("keydown", toggle);
    return () => window.removeEventListener("keydown", toggle);
  }, [wideStudio]);
  const [inspectedParts, setInspectedParts] = useState<string[]>([]);
  const [selectionBounds, setSelectionBounds] = useState<ScreenBox | null>(null);
  const report2DSelection = useCallback((bounds: ScreenBox | null) => {
    if (editor.get().view === "2d") setSelectionBounds(bounds);
  }, []);
  const report3DSelection = useCallback((bounds: ScreenBox | null) => {
    if (editor.get().view !== "2d") setSelectionBounds(bounds);
  }, []);
  const panelsId = useId();
  const placing = useStore(editor, (s) => s.placing);
  const ready3d = useStore(editor, (s) => s.view3dReady);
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
  const pointerStartedOnCanvas = useRef(false);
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
      data-machine-level={machineLevel||undefined}
      data-processor={(isMips(project) || isPipelineCpu(project) || isDuo(project) || isCoreArray(project) || isPixelComputer(project)) || undefined}
      data-studio={!game && !viewing && !firstPixel || undefined}
      data-focused={focused || undefined}
      data-docked-inspector={dockedInspector}
      data-pro-panels={game ? undefined : panels.open ? "open" : "closed"}
      data-inspected-parts={game || !inspectedParts.length ? undefined : inspectedParts.join(" ")}
      data-selection-bounds={game || !selectionBounds ? undefined : JSON.stringify(selectionBounds)}
      data-shared={shared?.kind}
    >
      {game ? <WorkshopTopBar /> : shared ? <SharedBanner view={shared} /> : <TopBar focused={focused} onFocusMode={wideStudio ? () => setFocusMode(!focused) : undefined} panelsOpen={panels.open} onTogglePanels={panels.toggle} onShowCircuitDetails={panels.showDetails} panelsId={panelsId} collaboration={<MultiplayerPanel project={project} circuitId={active} selection={liveSelection} viewport={liveCamera}
          onProject={next => editor.set(state => ({ project: next, active: next.circuits[state.active] ? state.active : next.main }))}
          onFollow={camera => editor.set({ camera })} />} />}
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
      ) : null}
      {dockedInspector && <ComponentShelf key={project.id} onBrowse={panels.show} />}
      <main
        className="stage"
        ref={stageRef}
        onPointerMove={(e) => {
          const p = stageLocal(e);
          lastPointer.x = p.x;
          lastPointer.y = p.y;
        }}
        onPointerDownCapture={(e) => {
          pointerStartedOnCanvas.current = !!(e.target as Element).closest(".canvas, .scene3d-gl");
          // Floating cards (goal card, inspector, parts bar) are not canvas activity.
          if ((e.target as Element).closest(".canvas, .canvas-wrap, .scene3d-gl")) beginCanvasPointer(e.pointerId);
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
          const id = placeHeldFree(w.x / G, w.y / G);
          finishPlacement(id, e.shiftKey);
        }}
        onClickCapture={(e) => {
          const fromCanvas = pointerStartedOnCanvas.current;
          pointerStartedOnCanvas.current = false;
          // A selection can reveal its Inspector under a lifted finger. Its compatibility click
          // still belongs to the canvas gesture, rather than a newly exposed panel control.
          if (fromCanvas && e.detail > 0 && !(e.target as Element).closest(".canvas, .scene3d-gl")) {
            e.preventDefault();
            e.stopPropagation();
          }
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
        {!game && !viewing && <ProfessionalPanels focused={focused} docked={dockedInspector} open={panels.open} detailsOpen={panels.detailsOpen} id={panelsId} onClose={panels.close} onShowParts={panels.show} onInspectorSelectionChange={setInspectedParts} selectionBounds={selectionBounds} />}
        {/* One world: the 2D canvas stays mounted (underneath) while the 3D view loads, and mounts early while the
            3D camera flies back to top-down, so a view switch never re-fits or flashes. Same tree slot either way. */}
        {(view === "2d" || leaving2d || (!ready3d && viewFrom === "2d" && view !== "pcb")) && (
          <Canvas2D explainedParts={inspectedParts} onSelectionBoundsChange={report2DSelection} />
        )}
        {view === "2d" && !game && !viewing && <MultiplayerOverlay camera={liveCamera} circuitId={active} />}
        {view === "2d" ? (
          <>
            {!game && !viewing && <WorkbenchEmptyState onAllParts={panels.show} />}
            {!viewing && <QuickAdd />}
            <PlacementCues2D stage={stageRef} />
            {placing && <PlacementGhost stage={stageRef} />}
          </>
        ) : (
          <>
            {view === "pcb" && physical ? <Suspense fallback={null}><PhysicalBoardPreview board={physical.board} /></Suspense> : <Scene3D
              project={project}
              circuitId={active}
              engine={engine}
              mode={view}
              onStats={setBom}
              explainedParts={inspectedParts}
              onSelectionBoundsChange={report3DSelection}
              toolbar={!game && !viewing && view !== "pcb" ? <Toolbar onAdd={panels.show} /> : undefined}
            />}
            {view === "pcb" && !physical && bom.length > 0 && (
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
        {!game && !viewing && view === "2d" && <Toolbar onAdd={firstPixel ? openPartPicker : panels.show} />}
        {!game && !viewing && <PlacementActions />}
        {!game && <ChallengeCard />}
        {project.levelId && <Suspense fallback={null}><LevelPanel /></Suspense>}
        {machineLevel && active === project.main && view === "2d" && <LiveHandheld />}
        {!viewing && <Nudges />}
        <FirstPixelPanel />
        <PicturePanel />
        <DemoPanel />
        {/* in the game layout the goal card / order bar carry the objective; the HUD would collide with the hotbar */}
        {game ? (
          <>
            {/* The order card and its details stack in one column, so a taller card never covers them. */}
            {workshopLocked && active === project.main && <WorkshopTeaser />}
            {workshop && !workshopLocked && active === project.main && (
              <div className="cs-order-column">
                <OrderHud dockOpen={dock} onToggleDock={() => setDock(!dock)} />
                {/* HubPanel runs the factory, so it stays mounted; the dock only hides it */}
                <div className={`gm-hubdock${dock ? "" : " closed"}`} aria-hidden={!dock}>
                  <HubPanel />
                </div>
              </div>
            )}
            {bottom && (
              <div className="gm-bottom">
                <BottomPanel />
              </div>
            )}
            <Hotbar />
            <CostReadout />
            <GameProperties />
          </>
        ) : null}
      </main>
      {!game && <BottomPanel />}
      <ChipDialog />
      {!viewing && <WireDialog />}
      <Palette />
      <Shortcuts />
      <CircuitNavigator />
    </div>
  );
}

function useSlowmoLoop() {
  const slowmo = useStore(editor, (s) => s.slowmo);
  const running = useStore(editor, (s) => s.running);
  const screen = useStore(editor, (s) => s.screen);
  useEffect(() => {
    if (!slowmo || !running || screen !== "editor") return;
    const iv = setInterval(() => {
      if (!document.hidden) engine.stepWave();
    }, 260);
    return () => clearInterval(iv);
  }, [slowmo, running, screen]);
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
      while (acc >= 1 && n < 64 && editor.get().running && !(engine.slowmo && engine.busy)) {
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
