import { Show, Suspense } from "solid-js";
import { BoardCoachOverlays, type BoardCoachOverlaysProps } from "./BoardCoachOverlays";
import { BoardDecisionOverlays, type BoardDecisionOverlaysProps } from "./BoardDecisionOverlays";
import { BoardWireBridgeCoach, type BoardWireBridgeCoachProps } from "./BoardWireBridgeCoach";
import { LabCoachDock, type LabCoachDockProps } from "./LabCoachDock";
import { SequentialCoachPanel, type SequentialCoachPanelProps } from "./SequentialCoachPanel";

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
      <BoardWireBridgeCoach {...props.wireBridge} />
      <BoardCoachOverlays {...props.overlays} />
      <BoardDecisionOverlays {...props.wallDecision} />
      <SequentialCoachPanel {...props.sequential} />
      <Show when={props.foundryFloor.visible}>
        <button
          type="button"
          class="pointer-events-auto absolute left-3 top-3 z-30 cs-btn cs-btn--xs"
          data-foundry-floor-nav
          data-foundry-palette
          data-foundry-bay
          onClick={props.foundryFloor.onOpen}
        >
          {props.foundryFloor.label}
        </button>
      </Show>
      <Suspense fallback={null}>
        <LabCoachDock {...props.labCoach} />
      </Suspense>
      <BoardDecisionOverlays {...props.pathDecision} />
    </>
  );
}
