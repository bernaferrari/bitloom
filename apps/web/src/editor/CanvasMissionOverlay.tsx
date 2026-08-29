import type { CircuitLayer } from "@signal-foundry/collab";
import { Show } from "solid-js";
import { t, type LocaleId } from "../lib/i18n";
import { MISSION_PROBE_WINDOW_NS, type Mission } from "../lib/missions";
import type { VizLens } from "../lib/productLenses";
import { CanvasFloorChip } from "./CanvasFloorChip";
import { CanvasLensBar } from "./CanvasLensBar";
import { CanvasMissionPin } from "./CanvasMissionPin";

export type CanvasMissionOverlayProps = {
  locale: LocaleId;
  mission: Mission | null;
  completed: boolean;
  predictionLocked: boolean;
  checkPassed: boolean;
  vizLens: VizLens;
  activeLayerId: string;
  layers: readonly CircuitLayer[];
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
      <Show when={props.mission?.throughputGoal != null}>
        <div
          class="cs-pill pointer-events-none absolute left-1/2 top-14 z-10 -translate-x-1/2 px-3 py-1.5 text-[12px] font-medium text-muted-foreground"
          data-mission-demand
        >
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
        onOpenMission={props.onOpenMission}
        onNextMission={props.onNextMission}
        onTestStructure={props.onTestStructure}
      />
      <CanvasLensBar
        locale={props.locale}
        vizLens={props.vizLens}
        onVizLensChange={props.onVizLensChange}
        onAskWhy={props.onAskWhy}
      />
      <CanvasFloorChip
        locale={props.locale}
        activeLayerId={props.activeLayerId}
        layers={props.layers}
      />
    </>
  );
}
