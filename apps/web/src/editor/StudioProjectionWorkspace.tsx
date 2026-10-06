import { createMemo, createSignal, ErrorBoundary, lazy, Show, Suspense, type JSX } from "solid-js";
import { componentCopy } from "../lib/componentCopy";
import type { StudioShellPort } from "./studioShellPort";
import type { StudioRailPort } from "./studioRailPort";
import { StudioViewSwitcher, type StudioViewMode } from "./StudioViewSwitcher";

const SpatialWorkspace = lazy(() => import("./SpatialWorkspace"));
const BoardWorkspace = lazy(() => import("./BoardWorkspace"));
type PlacementResolver = (client: { x: number; y: number }) => { x: number; y: number } | null;

export function createStudioProjectionController(shell: StudioShellPort, rail: StudioRailPort) {
  const [mode, setMode] = createSignal<StudioViewMode>("2d");
  const [spatialMode, setSpatialMode] = createSignal<"2.5d" | "3d">("2.5d");
  const [loaded, setLoaded] = createSignal(false);
  const [boardOpen, setBoardOpen] = createSignal(false);
  const [boardLoaded, setBoardLoaded] = createSignal(false);
  const [debugMount, setDebugMount] = createSignal<HTMLElement>();
  let epoch = 0;
  let placementResolver: PlacementResolver | null = null;
  const revision = createMemo(() => {
    shell.documentRevision();
    shell.simValues();
    shell.packedSimValues();
    shell.selectedIds();
    shell.selectedWireIds();
    shell.circuitLayers();
    shell.cameraRevision?.();
    return String(++epoch);
  });
  const change = (next: StudioViewMode) => {
    if (next === mode()) return;
    shell.cancelSpatialTransition?.();
    shell.clearPlacePreview();
    shell.setTool("select");
    shell.setSelectionMenu(null);
    shell.setDockMoreOpen(false);
    if (next !== "2d") {
      setSpatialMode(next);
      setLoaded(true);
      shell.renderer()?.stop();
    }
    setMode(next);
    if (next === "2d") {
      shell.renderer()?.start();
      queueMicrotask(shell.focusCanvas);
    }
  };
  return {
    shell,
    rail,
    mode,
    spatialMode,
    loaded,
    boardOpen,
    boardLoaded,
    openBoard: () => {
      shell.cancelSpatialTransition?.();
      shell.clearPlacePreview();
      shell.setTool("select");
      shell.setSelectionMenu(null);
      shell.renderer()?.stop();
      setBoardLoaded(true);
      setBoardOpen(true);
      queueMicrotask(() => document.querySelector<HTMLElement>("[data-pcb-workspace]")?.focus());
    },
    closeBoard: () => {
      setBoardOpen(false);
      if (mode() === "2d") shell.renderer()?.start();
      queueMicrotask(shell.focusCanvas);
    },
    debugMount,
    setDebugMount,
    revision,
    registerPlacement: (resolve: PlacementResolver | null) => {
      placementResolver = resolve;
    },
    dropPalettePart: (typeId: string, point: Parameters<StudioRailPort["dropPalettePart"]>[1]) => {
      if (mode() === "2d") return rail.dropPalettePart(typeId, point);
      const world = placementResolver?.({ x: point.clientX, y: point.clientY });
      if (!world) return false;
      rail.choosePlaceType(typeId);
      const placed = shell.spatialActions?.placePart(world) ?? false;
      if (placed) queueMicrotask(shell.focusCanvas);
      return placed;
    },
    change,
    switcher: (
      <div class="flex items-center gap-1">
        <StudioViewSwitcher locale={shell.localeId()} mode={mode()} onChange={change} />
        <Show when={shell.savePhysicalBoard && shell.props.project.metadata.experience !== "play"}>
          <button
            type="button"
            class="cs-view-option"
            data-open-board-layout
            title={
              shell.localeId() === "pt-BR" ? "Layout físico da placa" : "Physical board layout"
            }
            onClick={() => {
              shell.cancelSpatialTransition?.();
              shell.clearPlacePreview();
              shell.setTool("select");
              shell.setSelectionMenu(null);
              shell.renderer()?.stop();
              setBoardLoaded(true);
              setBoardOpen(true);
            }}
          >
            {shell.localeId() === "pt-BR" ? "Placa" : "Board"}
          </button>
        </Show>
      </div>
    ),
  };
}

export function StudioProjectionWorkspace(props: {
  controller: ReturnType<typeof createStudioProjectionController>;
  children: JSX.Element;
}) {
  const view = props.controller;
  const actions = () => view.shell.spatialActions;
  const inspect = (id: string) => {
    actions()?.selectPart(id);
    view.shell.editSelectedProperties();
  };
  return (
    <>
      <div
        ref={view.setDebugMount}
        class="pointer-events-none absolute inset-0 z-40"
        data-projection-debug-overlay
        hidden={view.boardOpen()}
      />
      <div
        class="cs-board-2d"
        data-view-active={view.mode() === "2d" && !view.boardOpen() ? "true" : "false"}
        inert={view.mode() !== "2d" || view.boardOpen()}
        aria-hidden={view.mode() !== "2d" || view.boardOpen()}
      >
        {props.children}
      </div>
      <Show when={view.loaded()}>
        <div
          class="cs-spatial-layer"
          data-view-active={view.mode() !== "2d" && !view.boardOpen() ? "true" : "false"}
          inert={view.mode() === "2d" || view.boardOpen()}
          aria-hidden={view.mode() === "2d" || view.boardOpen()}
        >
          <ErrorBoundary
            fallback={() => (
              <div class="cs-spatial-recovery" role="alert">
                <p>
                  {view.shell.localeId() === "pt-BR"
                    ? "Não foi possível abrir esta vista."
                    : "This view could not open."}
                </p>
                <button type="button" class="cs-btn" onClick={() => view.change("2d")}>
                  2D
                </button>
              </div>
            )}
          >
            <Suspense
              fallback={
                <div class="cs-spatial-recovery" role="status">
                  {view.shell.localeId() === "pt-BR"
                    ? "Preparando a vista…"
                    : "Preparing your view…"}
                </div>
              }
            >
              <SpatialWorkspace
                active={view.mode() !== "2d" && !view.boardOpen()}
                mode={view.spatialMode()}
                locale={view.shell.localeId()}
                getScene={() => view.shell.projectionScene?.() ?? view.shell.renderer()?.getScene()}
                revisionKey={view.revision}
                wires={view.shell.wires}
                layers={view.shell.circuitLayers}
                canMutate={view.shell.canMutate?.() ?? false}
                placing={view.shell.tool() === "place"}
                activeLayerId={view.shell.activeLayerId()}
                placeLabel={
                  componentCopy(view.rail.placeType(), view.shell.localeId(), {
                    name: view.rail.placeType().replace(/^C-/, ""),
                  }).name
                }
                onPlacePart={(world) => actions()?.placePart(world) ?? false}
                onCanMovePart={(id) => actions()?.canMovePart(id) ?? false}
                onMoveParts={(moves) => actions()?.moveParts(moves) ?? false}
                onSelectPart={(id) => actions()?.selectPart(id)}
                onSelectWire={(id) => actions()?.selectWire(id)}
                onClearSelection={() => actions()?.clearSelection()}
                onToggleInput={view.shell.toggleInputDrive}
                onInspectPart={inspect}
                onConnectPins={(from, to) => actions()?.connectPins(from, to) ?? false}
                onRunSimulation={() => {
                  if (view.shell.simRunning()) view.shell.pauseSimulation?.();
                  else view.shell.runSim();
                }}
                simRunning={view.shell.simRunning()}
                clockStepPending={view.shell.clockStepPending?.() ?? false}
                onStepClock={() => {
                  if (view.shell.hydrationState() === "ready" && !view.shell.clockStepPending?.())
                    void view.shell.stepClockEdge?.();
                }}
                onReturnTo2d={() => view.change("2d")}
                onOpenParts={() => {
                  view.rail.setLeftPanel("assets");
                  view.shell.setLeftPanelOpen(true);
                }}
                onActiveLayerChange={view.rail.selectLayer}
                onRegisterPlacement={view.registerPlacement}
                setStatus={view.shell.setStatus}
              />
            </Suspense>
          </ErrorBoundary>
        </div>
      </Show>
      <Show when={view.boardLoaded() && view.shell.savePhysicalBoard}>
        <div hidden={!view.boardOpen()} inert={!view.boardOpen()} aria-hidden={!view.boardOpen()}>
          <ErrorBoundary
            fallback={() => (
              <div class="cs-spatial-recovery" role="alert">
                <p>
                  {view.shell.localeId() === "pt-BR"
                    ? "Não foi possível abrir a placa."
                    : "This board could not open."}
                </p>
                <button type="button" class="cs-btn" onClick={view.closeBoard}>
                  {view.shell.localeId() === "pt-BR" ? "Voltar ao circuito" : "Return to circuit"}
                </button>
              </div>
            )}
          >
            <Suspense
              fallback={
                <div class="cs-spatial-recovery" role="status">
                  {view.shell.localeId() === "pt-BR"
                    ? "Preparando a placa…"
                    : "Preparing your board…"}
                </div>
              }
            >
              <BoardWorkspace
                active={view.boardOpen()}
                locale={view.shell.localeId()}
                project={() => view.shell.physicalBoardProject?.() ?? view.shell.props.project}
                canMutate={
                  (view.shell.canMutate?.() ?? false) &&
                  view.shell.collaborationState().mode === "local"
                }
                onSave={view.shell.savePhysicalBoard!}
                onClose={view.closeBoard}
              />
            </Suspense>
          </ErrorBoundary>
        </div>
      </Show>
    </>
  );
}
