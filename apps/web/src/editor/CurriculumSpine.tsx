import { Show } from "solid-js";
import { certificationComplete } from "../lib/campaignPaths";
import {
  capsuleTitle,
  CURRICULUM_STAGES,
  labBeatForCapsule,
  labPathBeatChunks,
  remainingRequiredInCurrentStage,
  spineProgressLine,
  stageProgressSummary,
} from "../lib/curriculumStages";
import { markPathDelayedComplete } from "../lib/delayedRetrieval";
import { t, type LocaleId } from "../lib/i18n";
import { MISSIONS } from "../lib/missions";
import { missionTrackOf } from "../lib/missionTrack";
import { stageCopy } from "../lib/stageCopy";
import { syllabusSummary } from "../lib/syllabusHours";

export type CurriculumSpineProps = {
  locale: LocaleId;
  completedMissionIds: readonly string[];
  activeMissionId: string | null;
  full: boolean;
  delayedPathReady: boolean;
  labHint: { stageId: string; stepId: string } | null;
  onRailModeChange: (mode: "compact" | "full") => void;
  onSettingsSupportOpenChange: (open: boolean) => void;
  onSettingsOpenChange: (open: boolean) => void;
  onStatusChange: (status: string) => void;
  onOpenMission: (missionId: string) => void;
};

export function CurriculumSpine(props: CurriculumSpineProps) {
  const localeId = () => props.locale;
  const completedMissions = () => [...props.completedMissionIds];
  const activeMission = () => props.activeMissionId ? { id: props.activeMissionId } : null;
  const showFullRailChrome = () => props.full;
  const pathDelayedReady = () => props.delayedPathReady;
  const labHint = () => props.labHint;
  const setRailChromeMode = props.onRailModeChange;
  const setSettingsSupportOpen = props.onSettingsSupportOpenChange;
  const setSettingsOpen = props.onSettingsOpenChange;
  const setStatus = props.onStatusChange;
  const openMissionById = (missionId: string, _options?: { forceSeed: boolean }) => props.onOpenMission(missionId);

  return (
              <div class="mb-2 rounded-lg border border-primary/25 bg-primary/5 px-2.5 py-2" data-stage-spine>
                <div class="flex items-center justify-between gap-2">
                  <div class="text-[12px] font-700 uppercase tracking-wide text-primary">
                    {showFullRailChrome() ? t("rail.curriculumSpine", localeId()) : t("rail.certPath", localeId())}
                  </div>
                  <div class="flex items-center gap-2">
                    <div class="text-[12px] font-600 text-muted-foreground" data-spine-progress>
                      {spineProgressLine(
                        completedMissions(),
                        syllabusSummary(completedMissions(), undefined, localeId()).certDone,
                        syllabusSummary(completedMissions(), undefined, localeId()).certTotal,
                        {
                          certificationComplete: certificationComplete(completedMissions()),
                          locale: localeId()},
                      )}
                    </div>
                    <button
                      type="button"
                      class="text-[12px] text-muted-foreground underline"
                      data-rail-chrome-toggle
                      onClick={() => setRailChromeMode(showFullRailChrome() ? "compact" : "full")}
                    >
                      {showFullRailChrome() ? t("rail.less", localeId()) : t("rail.details", localeId())}
                    </button>
                  </div>
                </div>
                <div
                  class="mt-1.5 rounded border border-primary/20 bg-primary/5 px-2 py-1 text-[12px] leading-snug"
                  data-stage-spine-tip
                >
                  <div class="font-650 opacity-90" data-stage-spine-tip-goal>
                    {t("spine.tipGoal", localeId())}
                  </div>
                  <div class="opacity-85" data-stage-spine-tip-blurb>
                    {t("spine.tipBlurb", localeId())}
                  </div>
                  <button
                    type="button"
                    class="cs-btn cs-btn--xs mt-1 w-full"
                    data-stage-spine-support-faq
                    onClick={() => {
                      setSettingsSupportOpen(true);
                      setSettingsOpen(true);
                      setStatus(t("status.openSupportFaq", localeId()));
                      queueMicrotask(() => {
                        try {
                          document
                            .querySelector<HTMLElement>("[data-settings-support]")
                            ?.scrollIntoView({ block: "nearest" });
                          document
                            .querySelector<HTMLElement>('[data-support-faq="progress"]')
                            ?.scrollIntoView({ block: "nearest" });
                        } catch {
                          /* */
                        }
                      });
                    }}
                  >
                    {t("spine.tipSupport", localeId())}
                  </button>
                </div>
                <Show when={!showFullRailChrome()}>
                  <p class="mt-1 text-[12px] text-muted-foreground" data-rail-chrome-compact>
                    {t("rail.oneCapsule", localeId())}
                  </p>
                  <button
                    type="button"
                    class="cs-btn cs-btn--xs mt-1 w-full"
                    data-rail-compact-support-faq
                    onClick={() => {
                      setSettingsSupportOpen(true);
                      setSettingsOpen(true);
                      setStatus(t("status.openSupportFaq", localeId()));
                      queueMicrotask(() => {
                        try {
                          document
                            .querySelector<HTMLElement>("[data-settings-support]")
                            ?.scrollIntoView({ block: "nearest" });
                          document
                            .querySelector<HTMLElement>('[data-support-faq="softlock"]')
                            ?.scrollIntoView({ block: "nearest" });
                        } catch {
                          /* */
                        }
                      });
                    }}
                  >
                    {t("rail.compactSupport", localeId())}
                  </button>
                </Show>
                <Show when={showFullRailChrome()}>

                <Show when={certificationComplete(completedMissions())}>
                <div class="mt-0.5 text-[12px] font-600">{(() => { const s = stageProgressSummary(completedMissions(), localeId()); const cur = s.current; return cur ? stageCopy(cur.id, localeId(), cur).title : s.label; })()}</div>
                <Show when={stageProgressSummary(completedMissions(), localeId()).current}>
                  <p class="mt-0.5 text-[12px] font-600 leading-snug text-primary/90" data-stage-beat-label>
                    {stageProgressSummary(completedMissions(), localeId()).label}
                  </p>
                </Show>
                <p class="mt-0.5 text-[12px] text-muted-foreground leading-snug">
                  {stageProgressSummary(completedMissions(), localeId()).current ? stageCopy(stageProgressSummary(completedMissions(), localeId()).current!.id, localeId(), stageProgressSummary(completedMissions(), localeId()).current!).blurb : t("rail.allStagesClear", localeId())}
                </p>
                <Show when={stageProgressSummary(completedMissions(), localeId()).current ? stageCopy(stageProgressSummary(completedMissions(), localeId()).current!.id, localeId(), stageProgressSummary(completedMissions(), localeId()).current!).narrative : ""}>
                  <p class="mt-1 rounded border border-primary/20 bg-black/20 px-2 py-1 text-[12px] leading-snug text-foreground/90" data-stage-narrative>
                    {stageCopy(stageProgressSummary(completedMissions(), localeId()).current!.id, localeId(), stageProgressSummary(completedMissions(), localeId()).current!).narrative}
                  </p>
                </Show>
                <Show when={stageProgressSummary(completedMissions(), localeId()).current}>
                  <button
                    type="button"
                    class="cs-btn cs-btn--xs mt-1 w-full"
                    data-stage-narrative-support-faq
                    onClick={() => {
                      setSettingsSupportOpen(true);
                      setSettingsOpen(true);
                      setStatus(t("status.openSupportFaq", localeId()));
                      queueMicrotask(() => {
                        try {
                          document
                            .querySelector<HTMLElement>("[data-settings-support]")
                            ?.scrollIntoView({ block: "nearest" });
                          document
                            .querySelector<HTMLElement>('[data-support-faq="progress"]')
                            ?.scrollIntoView({ block: "nearest" });
                        } catch {
                          /* */
                        }
                      });
                    }}
                  >
                    {t("stage.narrativeSupport", localeId())}
                  </button>
                </Show>
                <Show when={stageProgressSummary(completedMissions(), localeId()).current?.id === "sequential"}>
                  <p class="mt-1 rounded border border-amber-500/25 bg-amber-500/10 px-2 py-1 text-[12px] leading-snug text-amber-50/95" data-seq-lab-coach title={t("coach.seqTitle", localeId())}>
                    {t("coach.seqBody", localeId())}
                  </p>
                </Show>
                <Show when={stageProgressSummary(completedMissions(), localeId()).current?.id === "boolean"}>
                  <p class="mt-1 rounded border border-sky-500/25 bg-sky-500/10 px-2 py-1 text-[12px] leading-snug text-sky-50/95" data-bool-lab-coach title={t("coach.boolTitle", localeId())}>
                    {t("coach.boolBody", localeId())}
                  </p>
                </Show>
                <Show when={stageProgressSummary(completedMissions(), localeId()).current?.id === "width"}>
                  <p class="mt-1 rounded border border-emerald-500/25 bg-emerald-500/10 px-2 py-1 text-[12px] leading-snug text-emerald-50/95" data-width-lab-coach title={t("coach.widthTitle", localeId())}>
                    {t("coach.widthBody", localeId())}
                  </p>
                </Show>
                <Show when={stageProgressSummary(completedMissions(), localeId()).current?.id === "structure"}>
                  <p class="mt-1 rounded border border-fuchsia-500/25 bg-fuchsia-500/10 px-2 py-1 text-[12px] leading-snug text-fuchsia-50/95" data-struct-lab-coach title={t("coach.structTitle", localeId())}>
                    {t("coach.structBody", localeId())}
                  </p>
                </Show>
                <Show when={stageProgressSummary(completedMissions(), localeId()).current?.id === "rv32i_build"}>
                  <p class="mt-1 rounded border border-orange-500/25 bg-orange-500/10 px-2 py-1 text-[12px] leading-snug text-orange-50/95" data-rv-lab-coach title={t("coach.rvTitle", localeId())}>
                    {t("coach.rvBody", localeId())}
                  </p>
                </Show>
                <Show when={stageProgressSummary(completedMissions(), localeId()).current?.id === "pipeline"}>
                  <p class="mt-1 rounded border border-rose-500/25 bg-rose-500/10 px-2 py-1 text-[12px] leading-snug text-rose-50/95" data-pipe-lab-coach title={t("coach.pipeTitle", localeId())}>
                    {t("coach.pipeBody", localeId())}
                  </p>
                </Show>
                <Show
                  when={
                    !!stageProgressSummary(completedMissions(), localeId()).current &&
                    [
                      "sequential",
                      "boolean",
                      "width",
                      "structure",
                      "rv32i_build",
                      "pipeline",
                    ].includes(stageProgressSummary(completedMissions(), localeId()).current!.id)
                  }
                >
                  <button
                    type="button"
                    class="cs-btn cs-btn--xs mt-1 w-full"
                    data-stage-lab-coach-support-faq
                    onClick={() => {
                      setSettingsSupportOpen(true);
                      setSettingsOpen(true);
                      setStatus(t("status.openSupportFaq", localeId()));
                      queueMicrotask(() => {
                        try {
                          document
                            .querySelector<HTMLElement>("[data-settings-support]")
                            ?.scrollIntoView({ block: "nearest" });
                          document
                            .querySelector<HTMLElement>('[data-support-faq="progress"]')
                            ?.scrollIntoView({ block: "nearest" });
                        } catch {
                          /* */
                        }
                      });
                    }}
                  >
                    {t("stage.labCoachSupport", localeId())}
                  </button>
                </Show>
                <Show when={pathDelayedReady()}>
                  <div class="mt-1 rounded border border-violet-500/30 bg-violet-500/10 px-2 py-1.5" data-path-delayed>
                    <p class="text-[12px] leading-snug text-violet-50/95">
                      {t("rail.pathDelayedReady", localeId())}
                    </p>
                    <p class="mt-1 text-[12px] leading-snug text-violet-50/90" data-path-delayed-gate2-tip>
                      {t("coach.gate2Transfer", localeId())}
                    </p>
                    <p class="mt-0.5 text-[12px] leading-snug text-violet-50/80" data-path-delayed-gate2-path>
                      {t("mission.gate2PathTip", localeId())}
                    </p>
                    <button
                      type="button"
                      class="cs-btn cs-btn--sm mt-1.5 w-full"
                      data-path-delayed-open
                      onClick={() => {
                        try {
                          markPathDelayedComplete();
                        } catch {
                          /* */
                        }
                        window.location.href = "/quiz?mode=path";
                      }}
                    >
                      {t("rail.openPathQuiz", localeId())}
                    </button>
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs mt-1 w-full"
                      data-path-delayed-support-faq
                      onClick={() => {
                        setSettingsSupportOpen(true);
                        setSettingsOpen(true);
                        setStatus(t("status.openSupportFaq", localeId()));
                        queueMicrotask(() => {
                          try {
                            document
                              .querySelector<HTMLElement>("[data-settings-support]")
                              ?.scrollIntoView({ block: "nearest" });
                            document
                              .querySelector<HTMLElement>('[data-support-faq="exam"]')
                              ?.scrollIntoView({ block: "nearest" });
                          } catch {
                            /* */
                          }
                        });
                      }}
                    >
                      {t("rail.pathDelayedSupport", localeId())}
                    </button>
                  </div>
                </Show>
                <Show when={remainingRequiredInCurrentStage(completedMissions(), localeId()).length}>
                  <div class="mt-1.5" data-stage-remaining>
                    <div class="text-[12px] font-700 text-amber-100/90">{t("rail.stillRequired", localeId())}</div>
                    <p class="mt-0.5 text-[12px] leading-snug text-amber-50/80" data-stage-required-tip>
                      {t("stage.requiredTip", localeId())}
                    </p>
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs mt-1 w-full"
                      data-stage-required-support-faq
                      onClick={() => {
                        setSettingsSupportOpen(true);
                        setSettingsOpen(true);
                        setStatus(t("status.openSupportFaq", localeId()));
                        queueMicrotask(() => {
                          try {
                            document
                              .querySelector<HTMLElement>("[data-settings-support]")
                              ?.scrollIntoView({ block: "nearest" });
                            document
                              .querySelector<HTMLElement>('[data-support-faq="progress"]')
                              ?.scrollIntoView({ block: "nearest" });
                          } catch {
                            /* */
                          }
                        });
                      }}
                    >
                      {t("stage.requiredSupport", localeId())}
                    </button>
                    <div class="mt-1 flex flex-wrap gap-1">
                      {remainingRequiredInCurrentStage(completedMissions(), localeId()).map((x) => (
                        <button
                          type="button"
                          class="rounded-full border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 text-[12px] font-600 text-amber-50 hover:border-amber-400/60"
                          data-stage-required-id={x.id}
                          data-stage-required-track={missionTrackOf(x) || undefined}
                          data-stage-required-beat={x.beat != null ? String(x.beat) : undefined}
                          data-still-required-chip
                          title={
                            x.beat != null
                              ? t("rail.requiredBeat", localeId())
                                  .replace("{beat}", String(x.beat))
                                  .replace("{beats}", String(x.beats ?? ""))
                                  .replace("{theme}", x.beatTheme ? ` · ${x.beatTheme}` : "")
                              : t("rail.stillRequired", localeId())
                          }
                          onClick={() => openMissionById(x.id, { forceSeed: true })}
                        >
                          <span class="block">{x.title}</span>
                          <Show when={x.beat != null}>
                            <span class="block text-[12px] font-700 uppercase tracking-wide opacity-80" data-stage-required-beat-label>
                              {t("rail.requiredBeat", localeId())
                                .replace("{beat}", String(x.beat))
                                .replace("{beats}", String(x.beats ?? ""))
                                .replace("{theme}", x.beatTheme ? ` · ${x.beatTheme}` : "")}
                            </span>
                          </Show>
                        </button>
                      ))}
                    </div>
                  </div>
                </Show>
                <Show when={(stageProgressSummary(completedMissions(), localeId()).current?.labPath?.length ?? 0) > 0}>
                  <div class="mt-1.5" data-stage-lab-path>
                    <div class="text-[12px] font-700 uppercase tracking-wide text-muted-foreground">{t("rail.labPath", localeId())}</div>
                    <p class="mt-0.5 text-[12px] leading-snug text-muted-foreground" data-stage-lab-path-tip>
                      {t("spine.labPathTip", localeId())}
                    </p>
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs mt-1 w-full"
                      data-stage-lab-path-tip-support-faq
                      onClick={() => {
                        setSettingsSupportOpen(true);
                        setSettingsOpen(true);
                        setStatus(t("status.openSupportFaq", localeId()));
                        queueMicrotask(() => {
                          try {
                            document
                              .querySelector<HTMLElement>("[data-settings-support]")
                              ?.scrollIntoView({ block: "nearest" });
                            document
                              .querySelector<HTMLElement>('[data-support-faq="progress"]')
                              ?.scrollIntoView({ block: "nearest" });
                          } catch {
                            /* */
                          }
                        });
                      }}
                    >
                      {t("spine.labPathSupport", localeId())}
                    </button>
                    <div class="mt-1 flex flex-col gap-1.5" data-stage-lab-beats>
                      {labPathBeatChunks(
                        stageProgressSummary(completedMissions(), localeId()).current,
                        localeId(),
                      ).map((chunk) => {
                        const beatDone = chunk.ids.every((id) => completedMissions().includes(id));
                        const beatActive = chunk.ids.some((id) => activeMission()?.id === id);
                        const themeBit = chunk.theme ? ` · ${chunk.theme}` : "";
                        return (
                          <div
                            class="rounded-md border px-1.5 py-1"
                            classList={{
                              "border-emerald-500/30 bg-emerald-500/5": beatDone,
                              "border-primary/35 bg-primary/5": beatActive && !beatDone,
                              "border-border/50 bg-black/15": !beatDone && !beatActive}}
                            data-lab-beat={chunk.beat}
                            data-lab-beat-done={beatDone ? "1" : "0"}
                          >
                            <div class="mb-1 text-[12px] font-700 uppercase tracking-wide text-muted-foreground" data-lab-beat-label>
                              {t("rail.labBeat", localeId())
                                .replace("{beat}", String(chunk.beat))
                                .replace("{beats}", String(chunk.beats))
                                .replace("{theme}", themeBit)}
                            </div>
                            <div class="flex flex-wrap items-center gap-1">
                              {chunk.ids.map((id, i, arr) => {
                                const done = completedMissions().includes(id);
                                const cur = activeMission()?.id === id;
                                const globalIdx =
                                  stageProgressSummary(completedMissions(), localeId()).current!.labPath.indexOf(id) + 1;
                                return (
                                  <>
                                    <button
                                      type="button"
                                      class="rounded-full border px-2 py-0.5 text-[12px] font-600"
                                      classList={{
                                        "border-emerald-500/40 bg-emerald-500/10 text-emerald-100": done,
                                        "border-primary/50 bg-primary/15 text-primary": cur && !done,
                                        "border-border/60 bg-black/25 text-muted-foreground": !done && !cur}}
                                      data-lab-step={id}
                                      data-lab-step-beat={chunk.beat}
                                      onClick={() => openMissionById(id, { forceSeed: true })}
                                    >
                                      {done ? "✓ " : `${globalIdx}. `}
                                      {capsuleTitle(id, localeId())}
                                    </button>
                                    <Show when={i < arr.length - 1}>
                                      <span class="text-[12px] text-muted-foreground">→</span>
                                    </Show>
                                  </>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <Show when={stageProgressSummary(completedMissions(), localeId()).current?.bossId}>
                      <div class="mt-1 text-[12px] text-muted-foreground">
                        {t("rail.labBoss", localeId())}{" "}
                        <button
                          type="button"
                          class="font-600 text-primary underline-offset-2 hover:underline"
                          onClick={() =>
                            openMissionById(stageProgressSummary(completedMissions(), localeId()).current!.bossId!, { forceSeed: true })
                          }
                        >
                          {capsuleTitle(stageProgressSummary(completedMissions(), localeId()).current!.bossId, localeId())}
                        </button>
                      </div>
                    </Show>
                    <Show when={labHint() && labHint()!.stageId === stageProgressSummary(completedMissions(), localeId()).current?.id}>
                      <div class="mt-1.5 flex flex-col gap-1 rounded border border-sky-500/30 bg-sky-500/10 px-2 py-1" data-lab-hint>
                        <Show
                          when={labBeatForCapsule(
                            stageProgressSummary(completedMissions(), localeId()).current,
                            labHint()!.stepId,
                            localeId(),
                          )}
                        >
                          {(b) => (
                            <span
                              class="text-[12px] font-700 uppercase tracking-wide text-sky-100/90"
                              data-lab-hint-beat
                              data-lab-hint-beat-n={String(b().beat)}
                            >
                              {t("rail.continueBeat", localeId())
                                .replace("{beat}", String(b().beat))
                                .replace("{beats}", String(b().beats))
                                .replace("{theme}", b().theme ? ` · ${b().theme}` : "")}
                            </span>
                          )}
                        </Show>
                        <div class="flex items-center justify-between gap-2">
                        <span class="text-[12px] text-sky-50/95">
                          {t("rail.continueLab", localeId())}{" "}
                          <span class="font-700">{capsuleTitle(labHint()!.stepId, localeId())}</span>
                        </span>
                        <Show when={missionTrackOf(MISSIONS.find((x) => x.id === labHint()!.stepId) || { id: labHint()!.stepId })}>
                          <span
                            class="rounded-full border border-violet-500/35 bg-violet-500/10 px-1.5 py-0.5 text-[12px] font-700 uppercase tracking-wide text-violet-100"
                            data-lab-hint-track
                            data-lab-hint-track-kind={missionTrackOf(MISSIONS.find((x) => x.id === labHint()!.stepId) || { id: labHint()!.stepId })!}
                          >
                            {missionTrackOf(MISSIONS.find((x) => x.id === labHint()!.stepId) || { id: labHint()!.stepId }) === "run"
                              ? t("track.run", localeId())
                              : missionTrackOf(MISSIONS.find((x) => x.id === labHint()!.stepId) || { id: labHint()!.stepId }) === "explain"
                                ? t("track.explain", localeId())
                                : t("track.build", localeId())}
                          </span>
                        </Show>
                        <span class="basis-full text-[12px] leading-snug text-sky-50/80" data-lab-hint-tip>
                          {missionTrackOf(MISSIONS.find((x) => x.id === labHint()!.stepId) || { id: labHint()!.stepId }) === "explain"
                            ? t("spine.nextExplainTip", localeId())
                            : missionTrackOf(MISSIONS.find((x) => x.id === labHint()!.stepId) || { id: labHint()!.stepId }) === "run"
                              ? t("spine.nextRunTip", localeId())
                              : t("spine.nextBuildTip", localeId())}
                        </span>
                        <button
                          type="button"
                          class="cs-btn cs-btn--xs mt-1 w-full"
                          data-lab-hint-tip-support-faq
                          onClick={() => {
                            setSettingsSupportOpen(true);
                            setSettingsOpen(true);
                            setStatus(t("status.openSupportFaq", localeId()));
                            queueMicrotask(() => {
                              try {
                                document
                                  .querySelector<HTMLElement>("[data-settings-support]")
                                  ?.scrollIntoView({ block: "nearest" });
                                document
                                  .querySelector<HTMLElement>('[data-support-faq="progress"]')
                                  ?.scrollIntoView({ block: "nearest" });
                              } catch {
                                /* */
                              }
                            });
                          }}
                        >
                          {t("lab.hintSupport", localeId())}
                        </button>
                        <button
                          type="button"
                          class="cs-btn cs-btn--sm shrink-0"
                          data-lab-hint-go
                          onClick={() => openMissionById(labHint()!.stepId, { forceSeed: true })}
                        >
                          {t("lab.resume", localeId())}
                        </button>
                        </div>
                      </div>
                    </Show>
                  </div>
                </Show>
                </Show>
                <Show when={!certificationComplete(completedMissions())}>
                  <p class="mt-0.5 text-[12px] leading-snug text-muted-foreground">
                    {t("rail.gate1First", localeId())}
                  </p>
                </Show>
                <div class="mt-1.5 flex flex-wrap gap-1">
                  {CURRICULUM_STAGES.map((st) => {
                    const cleared = stageProgressSummary(completedMissions(), localeId()).clearedIndex;
                    const cur = stageProgressSummary(completedMissions(), localeId()).current?.index ?? 99;
                    const state = st.index <= cleared ? "done" : st.index === cur ? "now" : "locked";
                    return (
                      <span
                        class="rounded-full border px-2 py-0.5 text-[12px] font-700 uppercase tracking-wide"
                        classList={{
                          "border-emerald-500/40 bg-emerald-500/10 text-emerald-100": state === "done",
                          "border-primary/50 bg-primary/15 text-primary": state === "now",
                          "border-border/50 bg-black/20 text-muted-foreground": state === "locked"}}
                        data-stage-chip={st.id}
                      >
                        {st.index}. {stageCopy(st.id, localeId(), st).title}
                      </span>
                    );
                  })}
                </div>
                </Show>
              </div>
  );
}
