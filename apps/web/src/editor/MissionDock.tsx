import { t, configuredLocale, type LocaleId } from "../lib/i18n";
import { missionCopy } from "../lib/missionCopy";
import { Show } from "solid-js";
import { MissionPanel } from "./MissionPanel";
import { PathPicker } from "./PathPicker";
import type { Mission, MissionCheck } from "../lib/missions";
import type { MasteryState } from "../lib/mastery";
import type { OwnershipState } from "../lib/ownership";
import { getStudioSession } from "../lib/studioSession";
import { MISSIONS } from "../lib/missions";
import {
  loadCampaign,
  needsPathChoice,
  unlockedCapsuleIds,
  nextCertificationId,
} from "../lib/campaignPaths";

export function MissionDock(props: {
  mission: Mission;
  check: MissionCheck | null;
  completedIds: string[];
  mastery: MasteryState;
  ownership: OwnershipState;
  prediction: Record<string, "0" | "1">;
  predictionLocked: boolean;
  blueprintMode: boolean;
  onPredictionChange: (next: Record<string, "0" | "1">) => void;
  onCommitPrediction: () => void;
  onToggleBlueprint: (on: boolean) => void;
  onBlueprintSubmit: (
    answer: string,
    result: { ok: boolean; score: number },
  ) => void;
  onCheck: () => MissionCheck | void | null | undefined;
  onNext: () => void;
  onSelect: (m: Mission) => void;
  onReview: () => void;
  /** Remount after path choice. */
  onPathChosen?: () => void;
  /** Center cleared toast owns Next while visible. */
  celebrateActive?: boolean;
}) {
  const localeId = () => configuredLocale() as LocaleId;
  const session = getStudioSession();
  const camp = loadCampaign();
  const mission =
    (session.missionId && MISSIONS.find((m) => m.id === session.missionId)) || props.mission;
  const check = session.check ?? props.check;
  const completedIds =
    session.completedIds.length > 0 ? session.completedIds : props.completedIds;
  const cleared = completedIds.includes(mission.id);

  if (needsPathChoice({ ...camp, completed: completedIds })) {
    return (
      <PathPicker
        onChosen={() => {
          props.onPathChosen?.();
          // Jump into first newly unlocked capsule if any
          const nextCamp = loadCampaign();
          const unlocked = unlockedCapsuleIds(nextCamp);
          const next =
            MISSIONS.find(
              (m) => unlocked.has(m.id) && !completedIds.includes(m.id) && !["sf.blink","sf.and","sf.half-add"].includes(m.id),
            ) || MISSIONS.find((m) => unlocked.has(m.id) && !completedIds.includes(m.id));
          if (next) props.onSelect(next);
        }}
      />
    );
  }

  if (cleared) {
    const nextCamp = { ...camp, completed: completedIds };
    const showPathHint = needsPathChoice(nextCamp);
    return (
      <div class="flex h-full min-h-0 flex-col px-3 py-4" data-mission-dock="cleared">
        <div class="mb-2 text-[12px] font-700 uppercase tracking-[0.08em] text-emerald-400/90">
          {t("dock.missionCleared", localeId())}
        </div>
        <div class="text-[15px] font-650 tracking-normal">{missionCopy(mission.id, localeId(), mission).title}</div>
        <p class="mt-2 text-[12px] leading-relaxed text-muted-foreground">
          {showPathHint
            ? t("dock.certTrackDone", localeId())
            : t("dock.clearedWarm", localeId())}
        </p>
        <p class="mt-2 text-[12px] leading-snug text-muted-foreground" data-dock-cleared-tip>
          {showPathHint
            ? t("dock.clearedPathTip", localeId())
            : t("dock.clearedTip", localeId())}
        </p>
        <button
          type="button"
          class="cs-btn cs-btn--xs mt-1.5 w-full"
          data-dock-cleared-support-faq
          onClick={() => {
            window.dispatchEvent(
              new CustomEvent("cs:open-support", {
                detail: { topic: showPathHint ? "pathChoice" : "progress" },
              }),
            );
          }}
        >
          {t("dock.clearedSupport", localeId())}
        </button>
        <Show when={!props.celebrateActive}>
          <div class="mt-4 flex gap-2" data-dock-clear-actions>
            <button type="button" class="cs-btn flex-1" data-next-mission onClick={() => props.onNext()}>
              {showPathHint ? t("dock.choosePath", localeId()) : t("dock.nextMission", localeId())}
            </button>
            <button type="button" class="cs-btn cs-btn--ghost flex-1" data-review-circuit onClick={() => props.onReview()}>
              {t("dock.reviewCircuit", localeId())}
            </button>
          </div>
        </Show>
        <Show when={!!props.celebrateActive}>
          <p class="mt-4 text-[12px] text-muted-foreground" data-dock-clear-defer>
            {t("dock.centerToastNext", localeId())}
          </p>
        </Show>
      </div>
    );
  }

  return (
    <MissionPanel
      embedded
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
    />
  );
}
