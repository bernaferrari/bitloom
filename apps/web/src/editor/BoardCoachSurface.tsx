import { createSignal, lazy, Show, Suspense } from "solid-js";
import { BoardCoachOverlays, type BoardCoachOverlaysProps } from "./BoardCoachOverlays";
import { BoardDecisionOverlays, type BoardDecisionOverlaysProps } from "./BoardDecisionOverlays";
import { BoardOverlayRegion } from "./BoardOverlayRegion";
import { BoardWireBridgeCoach, type BoardWireBridgeCoachProps } from "./BoardWireBridgeCoach";
import type { LabCoachDockProps } from "./LabCoachDock";
import { SequentialCoachPanel, type SequentialCoachPanelProps } from "./SequentialCoachPanel";
import { uiText as t } from "../lib/i18n";
import { labCoachDockAllowed } from "../lib/labCoachPolicy";

const DeferredLabCoachDock = lazy(() =>
  import("./LabCoachDock").then((module) => ({ default: module.LabCoachDock })),
);

export type BoardCoachSurfaceProps = Readonly<{
  compact?: boolean;
  measuredOutputs?: Record<string, string>;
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
  const [expanded, setExpanded] = createSignal(false);
  return (
    <>
      <Show when={props.compact}>
        <button
          type="button"
          class="cs-btn absolute top-20 left-3 z-30 min-h-11"
          data-circuit-tools-toggle
          aria-expanded={expanded()}
          onClick={() => setExpanded(!expanded())}
        >
          {expanded()
            ? props.sequential.locale === "pt-BR"
              ? "Fechar ferramentas"
              : "Hide circuit tools"
            : t("status.moreCircuitTools", props.sequential.locale)}
        </button>
      </Show>
      <Show when={!props.compact || expanded()}>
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
                class="pointer-events-none absolute bottom-3 left-3 z-30 min-h-20 ui-w-panel rounded-lg border border-border/40 bg-background/70 motion-reduce:animate-none"
                data-lab-coach-loading
                aria-hidden="true"
              />
            }
          >
            <DeferredLabCoachDock {...props.labCoach} />
          </Suspense>
        </Show>
        <BoardDecisionOverlays {...props.pathDecision} />
      </Show>
      <SequentialCoachPanel {...props.sequential} values={props.measuredOutputs} />
    </>
  );
}
