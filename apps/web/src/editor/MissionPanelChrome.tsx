import { Show } from "solid-js";
import { taskCopy } from "../lib/presentationCopy";
import { uiText as t } from "../lib/i18n";
import { CERTIFICATION_CAPSULE_IDS } from "../lib/campaignPaths";
import { checkDisabled, panelLayout, showFillHint, showPredLocked } from "./missionPanelModel";
import type { MissionPanelViewProps } from "./missionPanelTypes";
import { MissionPanelBody } from "./MissionPanelBody";
import { MissionPanelFooter } from "./MissionPanelFooter";
import { MissionPanelHeader } from "./MissionPanelHeader";

export function MissionPanelChrome(props: MissionPanelViewProps) {
  const mission = () => props.mission;
  return (
    <div
      class="flex h-full min-h-0 flex-col"
      data-mission-panel
      data-mission-id={mission().id}
      data-mission-domain={mission().domainId}
      data-layout={panelLayout(props.embedded)}
      aria-labelledby="mission-panel-title"
    >
      <Show
        when={props.presentation === "play"}
        fallback={
          <MissionPanelHeader
            locale={props.locale}
            mission={mission()}
            copy={props.copy}
            completed={props.completed}
            certDone={props.certDone}
            certTotal={props.certTotal ?? CERTIFICATION_CAPSULE_IDS.length}
            labSearch={props.labSearch}
            scaffoldHint={props.scaffoldHint}
            onSearch={props.onSearch}
          />
        }
      >
        <div class="border-b border-border/70 px-3 py-3" data-play-mission-goal>
          <h2 id="mission-panel-title" class="ui-text-15 font-semibold">
            {props.copy.title}
          </h2>
          <p class="mt-2 ui-text-13 leading-relaxed" data-mission-goal>
            {taskCopy(mission().goal || props.copy.goal)}
          </p>
          <details class="mt-2 text-xs leading-relaxed text-muted-foreground">
            <summary class="cursor-pointer">{t("play.howItWorks", props.locale)}</summary>
            <p class="mt-2">{props.copy.blurb}</p>
          </details>
        </div>
      </Show>
      <MissionPanelBody
        searchActive={!!props.labSearch.trim()}
        locale={props.locale}
        mission={mission()}
        predLocal={props.predLocal}
        prediction={props.prediction}
        canLock={props.canLock}
        locked={props.locked}
        showFull={props.predKind === "full"}
        showLite={props.predKind === "lite"}
        showLocked={showPredLocked({
          locked: props.locked,
          requirePrediction: mission().requirePrediction,
          blueprint: props.isBlueprint,
        })}
        showFillHint={showFillHint(props.check)}
        onPredChange={props.onPredChange}
        onLock={props.onLock}
        isBlueprint={props.isBlueprint}
        bpAnswer={props.bpAnswer}
        bpResult={props.bpResult}
        onAnswerChange={props.onAnswerChange}
        onSubmit={props.onSubmit}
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
      <MissionPanelFooter
        locale={props.locale}
        isBlueprint={props.isBlueprint}
        checkDisabled={checkDisabled(mission().requirePrediction, props.locked)}
        checkOk={props.check?.ok}
        blueprintOk={props.bpResult?.ok}
        completed={props.completed.has(mission().id)}
        onCheck={props.onCheck}
        onNext={props.onNext}
      />
    </div>
  );
}
