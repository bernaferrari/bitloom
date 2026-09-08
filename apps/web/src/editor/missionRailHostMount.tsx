import { render } from "solid-js/web";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { MissionDock } from "./MissionDock";
import { MISSIONS, loadMissionProgress } from "../lib/missions";
import { getStudioSession } from "../lib/studioSession";
import { MissionRailFreePlay } from "./MissionRailFreePlay";
import {
  railCompletedIds,
  railErrorHtml,
  railSessionMid,
  railShouldClearCheck,
} from "./missionRailModel";
import type { MissionRailHostProps } from "./missionRailHostTypes";

export type { MissionRailHostProps } from "./missionRailHostTypes";

export function mountMissionRail(opts: {
  host: HTMLDivElement | undefined;
  localeId: () => LocaleId;
  props: MissionRailHostProps;
  dispose: (() => void) | undefined;
}): (() => void) | undefined {
  const { host, localeId, props } = opts;
  let dispose = opts.dispose;
  try {
    if (!host) return dispose;
    const session = getStudioSession();
    const mid = railSessionMid(
      document.documentElement.dataset.sessionMid,
      session.missionId,
      props.mission?.id,
    );
    if (mid && session.missionId !== mid) session.missionId = mid;
    if (railShouldClearCheck(document.documentElement.dataset.sessionOk, !!session.check?.ok)) {
      session.check = null;
    }
    const mission =
      props.mission?.id === mid
        ? props.mission
        : (mid && MISSIONS.find((m) => m.id === mid)) || props.mission;
    if (!mission) {
      dispose?.();
      host.replaceChildren();
      return render(
        () => (
          <MissionRailFreePlay
            locale={localeId()}
            completedIds={props.completedIds}
            sessionCompletedIds={getStudioSession().completedIds}
            progressCompleted={loadMissionProgress().completed}
            onSelect={props.onSelect}
            {...(props.onOpenArch ? { onOpenArch: props.onOpenArch } : {})}
          />
        ),
        host,
      );
    }
    const check =
      (window as unknown as { __csLastCheck?: typeof session.check }).__csLastCheck ??
      session.check ??
      props.check;
    const completedIds = [...railCompletedIds(session.completedIds, props.completedIds)];
    dispose?.();
    host.replaceChildren();
    return render(
      () => (
        <MissionDock
          playCampaign={props.playCampaign}
          presentation={props.presentation}
          mission={mission}
          check={check}
          completedIds={completedIds}
          mastery={props.mastery}
          ownership={props.ownership}
          prediction={props.prediction}
          predictionLocked={session.predictionLocked || props.predictionLocked}
          blueprintMode={session.blueprintMode || props.blueprintMode}
          onPredictionChange={props.onPredictionChange}
          onCommitPrediction={props.onCommitPrediction}
          onToggleBlueprint={props.onToggleBlueprint}
          onBlueprintSubmit={props.onBlueprintSubmit}
          onCheck={props.onCheck}
          onNext={props.onNext}
          onSelect={props.onSelect}
          onReview={props.onReview}
          {...(props.onPathChosen !== undefined ? { onPathChosen: props.onPathChosen } : {})}
          celebrateActive={props.celebrateActive}
        />
      ),
      host,
    );
  } catch (e) {
    console.error("Mission rail mount failed", e);
    if (host) host.innerHTML = railErrorHtml(t("rail.error", localeId()));
    return dispose;
  }
}
