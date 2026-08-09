import { onCleanup, onMount, Show } from "solid-js";
import { t, configuredLocale, type LocaleId } from "../lib/i18n";
import { coachToastCopy } from "../lib/coachToastCopy";
import { render } from "solid-js/web";
import { MissionDock } from "./MissionDock";
import type { Mission, MissionCheck } from "../lib/missions";
import {
  highestClearedStageIndex,
  teachingSpineComplete,
} from "../lib/curriculumStages";
import { MISSIONS, loadMissionProgress } from "../lib/missions";
import type { MasteryState } from "../lib/mastery";
import type { OwnershipState } from "../lib/ownership";
import { getStudioSession } from "../lib/studioSession";

type HostProps = {
  mission: Mission | null;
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
  onPathChosen?: () => void;
  /** Center cleared toast owns Next CTAs. */
  celebrateActive?: boolean;
  epoch: number;
  onOpenArch?: () => void;
};

export function MissionRailHost(props: HostProps) {
  const localeId = () => configuredLocale() as LocaleId;
  let host!: HTMLDivElement;
  let dispose: (() => void) | undefined;

  const mount = (reason: string) => {
    try {
      if (!host) {
        
        return;
      }
      const session = getStudioSession();
      // dataset is written by patchSession; prefer it if store graph drifts
      const mid =
        document.documentElement.dataset.sessionMid ||
        session.missionId ||
        props.mission?.id ||
        null;
      if (mid && session.missionId !== mid) {
        session.missionId = mid;
      }
      const okBit = document.documentElement.dataset.sessionOk;
      if (okBit === "0" && session.check?.ok) {
        session.check = null;
      }
      const mission =
        (mid && MISSIONS.find((m) => m.id === mid)) || props.mission;
      // remount rail for session/mission changes
      if (!mission) {
        dispose?.();
        dispose = undefined;
        host.replaceChildren();
        // Free-play / blank canvas: don't leave Quest empty (Steam first-hour soft-confuse)
        dispose = render(
          () => (
            <div class="flex h-full min-h-0 flex-col px-3 py-4" data-free-play-rail="1" role="complementary" aria-label={t("rail.freePlayPlain", localeId())}>
              <div class="mb-1 text-[10px] font-700 uppercase tracking-[0.08em] text-muted-foreground">
                {t("rail.freePlayPlain", localeId())}
              </div>
              <div class="text-[15px] font-650 tracking-tight" data-free-play-title>
                {(() => {
                  const done = [
                    ...props.completedIds,
                    ...getStudioSession().completedIds,
                    ...loadMissionProgress().completed,
                  ];
                  return teachingSpineComplete(done) || highestClearedStageIndex(done) >= 6
                    ? coachToastCopy("Spine cleared — sandbox open · Living Device free build", localeId())
                    : coachToastCopy("Blank board · Living Device", localeId());
                })()}
              </div>
              <p class="mt-2 text-[12px] leading-relaxed text-muted-foreground" data-free-play-blurb>
                {(() => {
                  const done = [
                    ...props.completedIds,
                    ...getStudioSession().completedIds,
                    ...loadMissionProgress().completed,
                  ];
                  return teachingSpineComplete(done) || highestClearedStageIndex(done) >= 6
                    ? coachToastCopy("Build machines freely, open electives, or re-run any lab on Living Device. Mission rail is optional now.", localeId())
                    : coachToastCopy("Build anything on Living Device. When you want the MIT-style loop, start Gate-1 with First light.", localeId());
                })()}
              </p>
              <p class="mt-2 text-[11px] leading-snug text-muted-foreground" data-free-play-rail-tip>
                {t("rail.freePlayTip", localeId())}
              </p>
              <Show
                when={(() => {
                  const done = [
                    ...props.completedIds,
                    ...getStudioSession().completedIds,
                    ...loadMissionProgress().completed,
                  ];
                  return teachingSpineComplete(done) || highestClearedStageIndex(done) >= 6;
                })()}
              >
                <p class="mt-1.5 text-[11px] leading-snug text-muted-foreground" data-free-play-gate2-tip>
                  {t("rail.gate2Tip", localeId())}
                </p>
                <p class="mt-1 text-[10px] leading-snug text-muted-foreground/90" data-free-play-gate2-blurb>
                  {t("rail.freePlayGate2", localeId())}
                </p>
                <p class="mt-1 text-[10px] leading-snug text-muted-foreground/90" data-free-play-gate2-elective>
                  {t("living.gate2Elective", localeId())}
                </p>
                <a
                  class="cs-btn cs-btn--xs mt-1.5 w-full text-center"
                  href="/quiz?mode=path"
                  data-free-play-path-quiz
                >
                  {t("rail.openPathQuiz", localeId())}
                </a>
              </Show>
              <button
                type="button"
                class="cs-btn cs-btn--xs mt-1.5 w-full"
                data-free-play-support-faq
                onClick={() => {
                  const done = [
                    ...props.completedIds,
                    ...getStudioSession().completedIds,
                    ...loadMissionProgress().completed,
                  ];
                  const topic =
                    teachingSpineComplete(done) || highestClearedStageIndex(done) >= 6
                      ? "emptyEndgame"
                      : "softlock";
                  window.dispatchEvent(
                    new CustomEvent("cs:open-support", { detail: { topic } }),
                  );
                }}
              >
                {t("rail.freePlaySupport", localeId())}
              </button>
              <Show
                when={(() => {
                  const done = [
                    ...props.completedIds,
                    ...getStudioSession().completedIds,
                    ...loadMissionProgress().completed,
                  ];
                  return teachingSpineComplete(done) || highestClearedStageIndex(done) >= 6;
                })()}
                fallback={
                  <>
                    <button
                      type="button"
                      class="cs-btn mt-4 w-full"
                      data-free-play-start-cert
                      onClick={() => {
                        const m = MISSIONS.find((x) => x.id === "sf.blink");
                        if (m) props.onSelect(m);
                      }}
                    >
                      {t("rail.startFirstLight", localeId())}
                    </button>
                    <Show
                      when={
                        props.completedIds.includes("sf.blink") ||
                        getStudioSession().completedIds.includes("sf.blink") ||
                        loadMissionProgress().completed.includes("sf.blink")
                      }
                    >
                      <button
                        type="button"
                        class="cs-btn cs-btn--sm mt-2 w-full"
                        data-free-play-browse
                        onClick={() => {
                          const m = MISSIONS.find((x) => x.id === "sf.and") || MISSIONS[0];
                          if (m) props.onSelect(m);
                        }}
                      >
                        {t("rail.continueBothAgree", localeId())}
                      </button>
                    </Show>
                    <Show
                      when={
                        !props.completedIds.includes("sf.blink") &&
                        !getStudioSession().completedIds.includes("sf.blink") &&
                        !loadMissionProgress().completed.includes("sf.blink")
                      }
                    >
                      <p
                        class="mt-3 text-[11px] leading-snug text-muted-foreground"
                        data-free-play-hint
                      >
                        
                        {coachToastCopy("Sandbox is open on Living Device. First light teaches predict → build → test — start there before free-building machines.", localeId())}
                      </p>
                    </Show>
                  </>
                }
              >
                <button
                  type="button"
                  class="cs-btn mt-4 w-full"
                  data-free-play-elective
                  onClick={() => {
                    const done = new Set([
                      ...props.completedIds,
                      ...getStudioSession().completedIds,
                      ...loadMissionProgress().completed,
                    ]);
                    const m =
                      MISSIONS.find((x) => x.id === "sf.ring3") ||
                      MISSIONS.find((x) => x.id === "sf.meta-sync") ||
                      MISSIONS.find((x) => !done.has(x.id));
                    if (m) props.onSelect(m);
                  }}
                >
                  {t("rail.openElectiveRing", localeId())}
                </button>
                <Show when={typeof props.onOpenArch === "function"}>
                  <button
                    type="button"
                    class="cs-btn cs-btn--sm mt-2 w-full"
                    data-free-play-arch
                    onClick={() => props.onOpenArch?.()}
                  >
                    {t("railHost.archWorkbench", localeId())}
                  </button>
                </Show>
                <button
                  type="button"
                  class="cs-btn cs-btn--sm mt-2 w-full"
                  data-free-play-start-cert
                  onClick={() => {
                    const m = MISSIONS.find((x) => x.id === "sf.blink");
                    if (m) props.onSelect(m);
                  }}
                >
                  {t("rail.replayFirstLight", localeId())}
                </button>
                <p class="mt-3 text-[11px] leading-snug text-muted-foreground" data-free-play-hint>
                  {t("railHost.spineDone", localeId())}
                </p>
              </Show>
            </div>
          ),
          host,
        );
        return;
      }
      const check =
        (window as unknown as { __csLastCheck?: typeof session.check }).__csLastCheck ??
        session.check ??
        props.check;
      const completedIds =
        session.completedIds.length > 0 ? session.completedIds : props.completedIds;

      dispose?.();
      dispose = undefined;
      host.replaceChildren();
      dispose = render(
        () => (
          <MissionDock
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
            {...(props.onPathChosen ? { onPathChosen: props.onPathChosen } : {})}
            {...(props.celebrateActive !== undefined
              ? { celebrateActive: props.celebrateActive }
              : {})}
          />
        ),
        host,
      );
    } catch (e) {
      console.error("Mission rail mount failed", e);
      if (host) {
        host.innerHTML = `<div class="p-3 text-[12px] text-red-300">${t("rail.error", configuredLocale())}</div>`;
      }
    }
  };

  onMount(() => {
    mount("onMount");
    const onSession = () => mount("session");
    window.addEventListener("cs:session", onSession);
    // Fallback poll — parent props/session can move without a solid update path
    const timer = window.setInterval(() => {
      const mark = `${document.documentElement.dataset.sessionMid || getStudioSession().missionId}|${document.documentElement.dataset.sessionOk || "0"}|${props.epoch}|${props.celebrateActive ? "1" : "0"}`;
      if (host.dataset.mark !== mark) {
        host.dataset.mark = mark;
        mount("poll");
      }
    }, 200);
    onCleanup(() => {
      window.clearInterval(timer);
      window.removeEventListener("cs:session", onSession);
      dispose?.();
      dispose = undefined;
    });
  });

  return (
    <div
      class="flex h-full min-h-0 flex-col"
      ref={(el) => {
        host = el;
      }}
      data-mission-rail="1"
    />
  );
}
