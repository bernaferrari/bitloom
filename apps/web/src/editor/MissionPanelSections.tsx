import { lazy, Show, Suspense } from "solid-js";
import { showAssessmentPanel } from "./missionPanelModel";
import type { MissionPanelBodyProps } from "./missionPanelTypes";
import { MissionBlueprintDesk } from "./MissionBlueprintDesk";
import { MissionPanelProgress } from "./MissionPanelProgress";
import { MissionPredCoach } from "./MissionPredCoach";

const DeferredAssessmentPanel = lazy(() =>
  import("./AssessmentPanel").then((module) => ({ default: module.AssessmentPanel })),
);
const DeferredVoltagePanel = lazy(() =>
  import("./AssessmentPanel").then((module) => ({ default: module.VoltagePanel })),
);

export function MissionPanelSections(props: MissionPanelBodyProps) {
  return (
    <div class="cs-scroll min-h-0 flex-1 overflow-auto px-3 py-3">
      <MissionPredCoach
        check={props.check}
        locale={props.locale}
        mission={props.mission}
        predLocal={props.predLocal}
        prediction={props.prediction}
        canLock={props.canLock}
        locked={props.locked}
        showFull={props.showFull}
        showLite={props.showLite}
        showLocked={props.showLocked}
        showFillHint={props.showFillHint}
        onPredChange={props.onPredChange}
        onLock={props.onLock}
      />
      <Show when={props.isBlueprint}>
        <MissionBlueprintDesk
          locale={props.locale}
          mission={props.mission}
          answer={props.bpAnswer}
          result={props.bpResult}
          onAnswerChange={props.onAnswerChange}
          onSubmit={props.onSubmit}
        />
      </Show>
      <Show when={props.mission.id === "sf.voltage"}>
        <div class="mb-3">
          <Suspense fallback={null}>
            <DeferredVoltagePanel />
          </Suspense>
        </div>
      </Show>
      <MissionPanelProgress
        searchActive={props.searchActive}
        locale={props.locale}
        mission={props.mission}
        check={props.check}
        pct={props.pct}
        failCoach={props.failCoach}
        readiness={props.readiness}
        mastery={props.mastery}
        frontier={props.frontier}
        completedIds={props.completedIds}
        completed={props.completed}
        primaryCoachOwns={props.primaryCoachOwns}
        capsules={props.capsules}
        onSelect={props.onSelect}
      />
      <Show when={showAssessmentPanel(props.mission.kind, props.mission.id)}>
        <Suspense fallback={null}>
          <DeferredAssessmentPanel />
        </Suspense>
      </Show>
    </div>
  );
}
