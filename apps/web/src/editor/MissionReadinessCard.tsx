import { For, Show } from "solid-js";
import { t, type LocaleId } from "../lib/i18n";

export type MissionTrack = "build" | "run" | "explain";
export type SupportTopic = "exam" | "testStructure" | "progress";

export type MissionReadinessModel = {
  certDone: number;
  certTotal: number;
  hoursDone: number;
  hoursLeft: number;
  currentHours: number;
  pathLabel: string;
  pathHours: number;
  pathId: string | null;
  readiness: number;
  track: MissionTrack | null;
  difficulty: number | null;
  failTrace: { row: number; inputs: Record<string, string>; outputs: string[] } | null;
  prerequisites: string[];
  related: Array<{ id: string; title: string; open: boolean; reason: string }>;
  sequentialTip: boolean;
  gateReadiness: number | null;
  pathMode: {
    id: string;
    epoch: number;
    difficulty: string;
    difficultyTitle: string;
    title: string;
    requirePrediction: boolean;
    challengeScore: number | null;
  } | null;
  mastery: Array<{ id: string; title: string; blurb: string; score: number }>;
};

export type MissionReadinessCardProps = {
  locale: LocaleId;
  visible: boolean;
  model: MissionReadinessModel;
  onOpenSupport: (topic: SupportTopic) => void;
  onOpenRelated: (missionId: string) => void;
  onRelatedLocked: (reason: string) => void;
  onCycleDifficulty: () => void;
};

export function MissionReadinessCard(props: MissionReadinessCardProps) {
  const trackLabel = () => props.model.track === "run"
    ? t("track.run", props.locale)
    : props.model.track === "explain"
      ? t("track.explain", props.locale)
      : t("track.build", props.locale);

  return (
    <Show when={props.visible}>
      <div class="mb-2 rounded-lg border border-border/60 bg-black/20 px-2.5 py-2" data-syllabus-hours>
        <div class="text-[12px] font-700 uppercase tracking-wide text-muted-foreground">
          {t("syllabus.pace", props.locale)}
        </div>
        <div class="mt-0.5 font-mono text-[12px] text-foreground/90">
          {t("syllabus.certLine", props.locale)
            .replace("{done}", String(props.model.certDone))
            .replace("{total}", String(props.model.certTotal))
            .replace("{doneH}", String(props.model.hoursDone))
            .replace("{leftH}", String(props.model.hoursLeft))}
        </div>
        <div class="text-[12px] text-muted-foreground">
          {t("syllabus.thisBeat", props.locale).replace("{h}", String(props.model.currentHours))}
        </div>
        <div class="mt-0.5 text-[12px] text-muted-foreground/90" data-path-hours>
          {t("syllabus.pathHours", props.locale)
            .replace("{label}", props.model.pathLabel)
            .replace("{h}", String(props.model.pathHours))}
          <Show when={props.model.pathId}>
            <span class="block">Path track ~{props.model.pathLabel}</span>
          </Show>
        </div>
        <div class="mt-1 flex items-center justify-between gap-2 text-[12px]" data-exam-readiness>
          <span class="text-muted-foreground">{t("exam.readyLabel", props.locale)}</span>
          <span class="font-700 text-emerald-300/95">{props.model.readiness}%</span>
        </div>
        <div class="mt-0.5 h-1.5 overflow-hidden rounded-full bg-black/40" aria-hidden="true">
          <div class="h-full rounded-full bg-emerald-500/80" style={{ width: `${props.model.readiness}%` }} />
        </div>
        <button type="button" class="cs-btn cs-btn--xs mt-1 w-full" data-exam-readiness-support-faq onClick={() => props.onOpenSupport("exam")}>
          {t("exam.readinessSupport", props.locale)}
        </button>

        <Show when={props.model.track}>
          <div
            class="mt-1 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[12px] font-700 uppercase tracking-wide"
            data-mission-track
            data-mission-track-kind={props.model.track!}
            classList={{
              "border-sky-500/40 bg-sky-500/10 text-sky-100": props.model.track === "build",
              "border-emerald-500/40 bg-emerald-500/10 text-emerald-100": props.model.track === "run",
              "border-violet-500/40 bg-violet-500/10 text-violet-100": props.model.track === "explain",
            }}
          >
            {trackLabel()}
          </div>
        </Show>
        <Show when={props.model.difficulty}>
          <div class="mt-1 inline-flex items-center gap-1 rounded-full border border-border/60 bg-black/25 px-2 py-0.5 text-[12px] font-600" data-mission-difficulty>
            {t("mission.difficultyLabel", props.locale)} {"★".repeat(props.model.difficulty!)}
            <span class="font-400 text-muted-foreground">{"☆".repeat(5 - props.model.difficulty!)}</span>
          </div>
        </Show>
        <Show when={props.model.failTrace}>
          {(trace) => (
            <div class="mt-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2 py-1.5" data-fail-wave>
              <div class="text-[12px] font-700 uppercase tracking-wide text-rose-100/90">
                {t("status.failingVectorRow", props.locale).replace("{n}", String(trace().row + 1))}
              </div>
              <div class="mt-1 flex flex-wrap gap-1" aria-label={t("props.inputWave", props.locale)}>
                <For each={Object.entries(trace().inputs)}>{([key, value]) => (
                  <span class="inline-flex items-center gap-1 rounded border border-border/50 bg-black/30 px-1.5 py-0.5 font-mono text-[12px]">
                    <span class="text-muted-foreground">{key}</span>
                    <span classList={{ "text-emerald-300": value === "1", "text-rose-200": value === "0", "text-amber-200": value !== "0" && value !== "1" }}>{value}</span>
                    <span class="text-muted-foreground" aria-hidden="true">{value === "1" ? "▮" : "▯"}</span>
                  </span>
                )}</For>
              </div>
              <Show when={trace().outputs.length}>
                <p class="mt-1 text-[12px] text-rose-100/85">{t("status.mismatchedOuts", props.locale).replace("{outs}", trace().outputs.join(", "))}</p>
              </Show>
              <button type="button" class="cs-btn cs-btn--xs mt-1 w-full" data-fail-wave-support-faq onClick={() => props.onOpenSupport("testStructure")}>
                {t("status.failWaveSupport", props.locale)}
              </button>
            </div>
          )}
        </Show>
        <Show when={props.model.prerequisites.length}>
          <div class="mt-1.5 rounded border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-[12px] text-amber-50/95" data-prereq-warn>
            <span class="font-700">{t("mission.prereqSoftGap", props.locale)}</span>{" "}
            {props.model.prerequisites.join(" · ")}
            <span class="text-muted-foreground"> — {t("mission.prereqSoftGapHint", props.locale)}</span>
            <button type="button" class="cs-btn cs-btn--xs mt-1 w-full" data-prereq-support-faq onClick={() => props.onOpenSupport("progress")}>
              {t("mission.prereqSupport", props.locale)}
            </button>
          </div>
        </Show>
        <Show when={props.model.related.length}>
          <div class="mt-1.5 flex flex-wrap items-center gap-1" data-concept-graph>
            <span class="text-[12px] font-700 uppercase tracking-wide text-muted-foreground">{t("rail.related", props.locale)}</span>
            <For each={props.model.related}>{(related) => (
              <button
                type="button"
                class="rounded-full border border-border/60 bg-black/25 px-2 py-0.5 text-[12px] hover:border-primary/40"
                classList={{ "opacity-45 cursor-not-allowed": !related.open }}
                data-related-chip={related.id}
                data-related-locked={related.open ? "0" : "1"}
                title={related.open ? related.title : related.reason}
                disabled={!related.open}
                onClick={() => related.open ? props.onOpenRelated(related.id) : props.onRelatedLocked(related.reason)}
              >
                {related.open ? related.title : `🔒 ${related.title}`}
              </button>
            )}</For>
            <Show when={props.model.related.some((related) => !related.open)}>
              <span class="basis-full text-[12px] leading-snug text-amber-100/85" data-related-lock-tip>{t("related.lockTip", props.locale)}</span>
            </Show>
            <button type="button" class="cs-btn cs-btn--xs basis-full" data-related-support-faq onClick={() => props.onOpenSupport("progress")}>
              {t("mission.relatedSupport", props.locale)}
            </button>
          </div>
        </Show>
        <Show when={props.model.sequentialTip}>
          <div class="mt-1 rounded border border-amber-500/25 bg-amber-500/10 px-1.5 py-1 text-[12px] text-amber-100/95" data-seq-tip>
            {t("seq.tip", props.locale)}
            <button type="button" class="cs-btn cs-btn--xs mt-1 w-full" data-seq-tip-support-faq onClick={() => props.onOpenSupport("testStructure")}>
              {t("seq.tipSupport", props.locale)}
            </button>
          </div>
        </Show>
        <Show when={props.model.gateReadiness !== null}>
          <div class="mt-1 text-[12px] text-muted-foreground" data-gate1-readiness data-gate1-readiness-pct={props.model.gateReadiness!}>
            {t("status.gate1Readiness", props.locale).replace("{pct}", String(props.model.gateReadiness))}
          </div>
          <Show when={props.model.pathMode}>
            {(mode) => (
              <div class="mt-0.5 flex flex-wrap items-center gap-1 font-mono text-[12px] text-muted-foreground" data-studio-path-mode data-studio-path-id={mode().id} data-studio-path-epoch={mode().epoch} data-studio-path-difficulty={mode().difficulty} data-studio-require-pred={mode().requirePrediction ? "1" : "0"}>
                <span>{mode().title}</span><span aria-hidden="true">·</span>
                <button type="button" class="rounded border border-border/60 px-1 py-0.5 text-[12px] hover:border-teal-500/50 hover:text-foreground" data-studio-difficulty-cycle title={t("status.cycleDifficultyTip", props.locale)} aria-label={t("status.cycleDifficultyTip", props.locale)} onClick={props.onCycleDifficulty}>{mode().difficultyTitle}</button>
                <span aria-hidden="true">·</span>
                <span>{mode().requirePrediction ? t("status.pathModePredictFirst", props.locale) : t("status.pathModeLiving", props.locale)}</span>
                <Show when={mode().challengeScore !== null}>
                  <span aria-hidden="true">·</span>
                  <span data-studio-path-score title={t("status.pathChallengeTip", props.locale)}>{t("status.pathChallenge", props.locale).replace("{score}", String(mode().challengeScore))}</span>
                </Show>
              </div>
            )}
          </Show>
          <div class="mt-1.5 flex flex-wrap gap-1" data-mastery-chips>
            <For each={props.model.mastery}>{(dimension) => (
              <span class="rounded border border-border/50 bg-black/30 px-1.5 py-0.5 text-[12px] uppercase tracking-wide" classList={{ "text-emerald-300 border-emerald-500/40": dimension.score >= 0.6, "text-muted-foreground": dimension.score < 0.6 }} title={`${dimension.title}: ${dimension.blurb}`}>
                {dimension.title.slice(0, 3)} {dimension.score >= 0.6 ? "●" : "○"}
              </span>
            )}</For>
            <button type="button" class="cs-btn cs-btn--xs" data-mastery-support-faq onClick={() => props.onOpenSupport("exam")}>{t("mission.masterySupport", props.locale)}</button>
          </div>
        </Show>
      </div>
    </Show>
  );
}
