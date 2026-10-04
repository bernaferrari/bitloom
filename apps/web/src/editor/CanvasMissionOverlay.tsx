import type { CircuitLayer } from "@signal-foundry/collab";
import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { MISSION_PROBE_WINDOW_NS, type Mission } from "../lib/missions";
import type { VizLens } from "../lib/productLenses";
import { CanvasFloorChip } from "./CanvasFloorChip";
import { CanvasLensBar } from "./CanvasLensBar";
import { CanvasMissionPin } from "./CanvasMissionPin";
import { BoardOverlayRegion } from "./BoardOverlayRegion";

export type CanvasMissionOverlayProps = {
  locale: LocaleId;
  mission: Mission | null;
  completed: boolean;
  predictionLocked: boolean;
  checkPassed: boolean;
  testStructureAvailable: boolean;
  primaryInstructionVisible: boolean;
  vizLens: VizLens;
  activeLayerId: string;
  layers: readonly CircuitLayer[];
  onSelectLayer?: (id: string) => void;
  onOpenMission: () => void;
  onNextMission: () => void;
  onTestStructure: () => void;
  onVizLensChange: (lens: VizLens) => void;
  onAskWhy: () => void;
  /** Live board throughput sample from the overlay bag; delivered count when measured. */
  throughput?: Readonly<{ delivered?: number }> | null;
};

function demandGoalLine(goal: number, locale: LocaleId): string {
  return t("mission.demandGoal", locale)
    .replace("{n}", String(goal))
    .replace("{window}", String(MISSION_PROBE_WINDOW_NS));
}

export function CanvasMissionOverlay(props: CanvasMissionOverlayProps) {
  return (
    <>
      <BoardOverlayRegion slot="mission">
        <div class="cs-board-overlay-stack cs-board-overlay-stack--mission">
          <Show when={props.mission?.throughputGoal != null}>
            <div class="cs-mission-demand" data-mission-demand>
              {demandGoalLine(props.mission!.throughputGoal!, props.locale)}
              <Show when={props.throughput?.delivered != null}>
                <span data-mission-demand-delivered>
                  {" · " +
                    t("mission.demandDelivered", props.locale).replace(
                      "{n}",
                      String(props.throughput!.delivered),
                    )}
                </span>
              </Show>
            </div>
          </Show>
          <CanvasMissionPin
            locale={props.locale}
            mission={props.mission}
            completed={props.completed}
            predictionLocked={props.predictionLocked}
            checkPassed={props.checkPassed}
            testStructureAvailable={props.testStructureAvailable}
            primaryInstructionVisible={props.primaryInstructionVisible}
            onOpenMission={props.onOpenMission}
            onNextMission={props.onNextMission}
            onTestStructure={props.onTestStructure}
          />
        </div>
      </BoardOverlayRegion>
      <BoardOverlayRegion slot="canvas-meta">
        <div class="cs-board-overlay-stack cs-board-overlay-stack--meta">
          <CanvasFloorChip
            locale={props.locale}
            activeLayerId={props.activeLayerId}
            layers={props.layers}
            {...(props.onSelectLayer ? { onSelectLayer: props.onSelectLayer } : {})}
          />
          <Show when={!props.mission || props.completed}>
            <CanvasLensBar
              locale={props.locale}
              vizLens={props.vizLens}
              onVizLensChange={props.onVizLensChange}
              onAskWhy={props.onAskWhy}
            />
          </Show>
        </div>
      </BoardOverlayRegion>
    </>
  );
}
