import { lazy, Show, Suspense } from "solid-js";
import { BoardCoachOverlays, type BoardCoachOverlaysProps } from "./BoardCoachOverlays";
import { BoardDecisionOverlays, type BoardDecisionOverlaysProps } from "./BoardDecisionOverlays";
import { BoardOverlayRegion } from "./BoardOverlayRegion";
import { BoardWireBridgeCoach, type BoardWireBridgeCoachProps } from "./BoardWireBridgeCoach";
import type { LabCoachDockProps } from "./LabCoachDock";
import { SequentialCoachPanel, type SequentialCoachPanelProps } from "./SequentialCoachPanel";
import { labCoachDockAllowed } from "../lib/labCoachPolicy";

const DeferredLabCoachDock = lazy(() =>
  import("./LabCoachDock").then((module) => ({ default: module.LabCoachDock })),
);

export type BoardCoachSurfaceProps = Readonly<{
  wireBridge: BoardWireBridgeCoachProps;
  overlays: BoardCoachOverlaysProps;
  wallDecision: BoardDecisionOverlaysProps;
  sequential: SequentialCoachPanelProps;
  foundryFloor: Readonly<{
    visible: boolean;
    label: string;
    onOpen: () => void;
  }>;
  labCoach: LabCoachDockProps;
  pathDecision: BoardDecisionOverlaysProps;
}>;

/** Composes board guidance without owning document state or editor mutations. */
export function BoardCoachSurface(props: BoardCoachSurfaceProps) {
  return (
    <>
      <BoardOverlayRegion slot="coach-nav">
        <div class="cs-board-overlay-stack">
          <Show when={props.wireBridge.visible}>
            <BoardWireBridgeCoach {...props.wireBridge} />
          </Show>
          <Show when={props.foundryFloor.visible}>
            <button
              type="button"
              class="cs-btn cs-btn--xs"
              data-foundry-floor-nav
              data-foundry-palette
              data-foundry-bay
              onClick={props.foundryFloor.onOpen}
            >
              {props.foundryFloor.label}
            </button>
          </Show>
        </div>
      </BoardOverlayRegion>
      <BoardCoachOverlays {...props.overlays} />
      <BoardDecisionOverlays {...props.wallDecision} />
      <SequentialCoachPanel {...props.sequential} />
      <Show
        when={labCoachDockAllowed(
          props.labCoach.missionId,
          props.labCoach.completedCount ?? 0,
          props.labCoach.pathDifficulty,
        )}
      >
        <Suspense
          fallback={
            <div
              class="pointer-events-none absolute bottom-3 left-3 z-30 min-h-20 w-[min(22rem,92vw)] rounded-lg border border-border/40 bg-background/70 motion-reduce:animate-none"
              data-lab-coach-loading
              aria-hidden="true"
            />
          }
        >
          <DeferredLabCoachDock {...props.labCoach} />
        </Suspense>
      </Show>
      <BoardDecisionOverlays {...props.pathDecision} />
    </>
  );
}
