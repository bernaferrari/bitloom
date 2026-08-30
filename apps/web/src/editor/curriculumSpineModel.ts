import { certificationComplete } from "../lib/campaignPaths";
import { markPathDelayedComplete } from "../lib/delayedRetrieval";
import {
  capsuleTitle,
  CURRICULUM_STAGES,
  labBeatForCapsule,
  labPathBeatChunks,
  remainingRequiredInCurrentStage,
  spineProgressLine,
  stageProgressSummary,
  type CurriculumStage,
} from "../lib/curriculumStages";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { MISSIONS } from "../lib/missions";
import { missionTrackOf } from "../lib/missionTrack";
import { stageCopy } from "../lib/stageCopy";
import { syllabusSummary } from "../lib/syllabusHours";
import {
  allStagesClearBlurb,
  formatBeatTemplate,
  nextLabHintTip,
  requiredChipTitle,
  spineChromeTitle,
  spineChromeToggle,
  stageCoachCopy,
  trackKindLabel,
} from "./curriculumSpineCopy";

export { beatThemeBit, formatBeatTemplate } from "./curriculumSpineCopy";

export const PATH_QUIZ_HREF = "/quiz?mode=path";

export function labBeatChunkClasses(
  beatDone: boolean,
  beatActive: boolean,
): Record<string, boolean> {
  return {
    "border-emerald-500/30 bg-emerald-500/5": beatDone,
    "border-primary/35 bg-primary/5": beatActive && !beatDone,
    "border-border/50 bg-black/15": !beatDone && !beatActive,
  };
}

export function labStepClasses(done: boolean, current: boolean): Record<string, boolean> {
  return {
    "border-emerald-500/40 bg-emerald-500/10 text-emerald-100": done,
    "border-primary/50 bg-primary/15 text-primary": current && !done,
    "border-border/60 bg-black/25 text-muted-foreground": !done && !current,
  };
}

export function stageChipClasses(state: StageChipState): Record<string, boolean> {
  return {
    "border-emerald-500/40 bg-emerald-500/10 text-emerald-100": state === "done",
    "border-primary/50 bg-primary/15 text-primary": state === "now",
    "border-border/50 bg-black/20 text-muted-foreground": state === "locked",
  };
}

export function remainingBeatAttr(beat: number | null | undefined): string | undefined {
  return beat != null ? String(beat) : undefined;
}

export function labBeatDoneAttr(done: boolean): "1" | "0" {
  return done ? "1" : "0";
}

export function spineSupportTopic(): "progress" {
  return "progress";
}

export function labPathStepArrow(index: number, length: number): boolean {
  return index < length - 1;
}

export function labHintBeatN(beat: number | undefined): string | undefined {
  return beat != null ? String(beat) : undefined;
}

export function labPathHasChunks(length: number): boolean {
  return length > 0;
}

export function labPathArrowGlyph(): string {
  return "→";
}

export function coachAttrSpread(attr: string): Record<string, string> {
  return { [attr]: "" };
}

export function openPathQuiz(): void {
  try {
    markPathDelayedComplete();
  } catch {
    /* */
  }
  window.location.href = PATH_QUIZ_HREF;
}

export type StageChipState = "done" | "now" | "locked";

export type StageLabCoachMeta = {
  id: string;
  attr: string;
  titleKey: Parameters<typeof t>[0];
  bodyKey: Parameters<typeof t>[0];
  className: string;
};

export const STAGE_LAB_COACHES: readonly StageLabCoachMeta[] = [
  {
    id: "sequential",
    attr: "data-seq-lab-coach",
    titleKey: "coach.seqTitle",
    bodyKey: "coach.seqBody",
    className:
      "mt-1 rounded border border-amber-500/25 bg-amber-500/10 px-2 py-1 text-[12px] leading-snug text-amber-50/95",
  },
  {
    id: "boolean",
    attr: "data-bool-lab-coach",
    titleKey: "coach.boolTitle",
    bodyKey: "coach.boolBody",
    className:
      "mt-1 rounded border border-sky-500/25 bg-sky-500/10 px-2 py-1 text-[12px] leading-snug text-sky-50/95",
  },
  {
    id: "width",
    attr: "data-width-lab-coach",
    titleKey: "coach.widthTitle",
    bodyKey: "coach.widthBody",
    className:
      "mt-1 rounded border border-emerald-500/25 bg-emerald-500/10 px-2 py-1 text-[12px] leading-snug text-emerald-50/95",
  },
  {
    id: "structure",
    attr: "data-struct-lab-coach",
    titleKey: "coach.structTitle",
    bodyKey: "coach.structBody",
    className:
      "mt-1 rounded border border-fuchsia-500/25 bg-fuchsia-500/10 px-2 py-1 text-[12px] leading-snug text-fuchsia-50/95",
  },
  {
    id: "rv32i_build",
    attr: "data-rv-lab-coach",
    titleKey: "coach.rvTitle",
    bodyKey: "coach.rvBody",
    className:
      "mt-1 rounded border border-orange-500/25 bg-orange-500/10 px-2 py-1 text-[12px] leading-snug text-orange-50/95",
  },
  {
    id: "pipeline",
    attr: "data-pipe-lab-coach",
    titleKey: "coach.pipeTitle",
    bodyKey: "coach.pipeBody",
    className:
      "mt-1 rounded border border-rose-500/25 bg-rose-500/10 px-2 py-1 text-[12px] leading-snug text-rose-50/95",
  },
];

export function nextRailChromeMode(full: boolean): "compact" | "full" {
  return full ? "compact" : "full";
}

export function stageChipState(
  stageIndex: number,
  clearedIndex: number,
  currentIndex: number,
): StageChipState {
  if (stageIndex <= clearedIndex) return "done";
  if (stageIndex === currentIndex) return "now";
  return "locked";
}

export function labStepPrefix(done: boolean, globalIdx: number): string {
  return done ? "✓ " : `${globalIdx}. `;
}

export function supportFaqSelector(topic: string): string {
  return `[data-support-faq="${topic}"]`;
}

export function stageLabCoach(stageId: string | undefined): StageLabCoachMeta | null {
  return STAGE_LAB_COACHES.find((c) => c.id === stageId) ?? null;
}

export function missionTrackKind(missionId: string): string | undefined {
  return missionTrackOf(MISSIONS.find((x) => x.id === missionId) || { id: missionId }) ?? undefined;
}

export function scrollSupportFaq(topic: string): void {
  try {
    document
      .querySelector<HTMLElement>("[data-settings-support]")
      ?.scrollIntoView({ block: "nearest" });
    document
      .querySelector<HTMLElement>(supportFaqSelector(topic))
      ?.scrollIntoView({ block: "nearest" });
  } catch {
    /* */
  }
}

export function openSpineSupport(
  ports: {
    onSettingsSupportOpenChange: (open: boolean) => void;
    onSettingsOpenChange: (open: boolean) => void;
    onStatusChange: (status: string) => void;
  },
  statusText: string,
  topic: string,
): void {
  ports.onSettingsSupportOpenChange(true);
  ports.onSettingsOpenChange(true);
  ports.onStatusChange(statusText);
  queueMicrotask(() => scrollSupportFaq(topic));
}

export type LabBeatStepView = {
  id: string;
  done: boolean;
  current: boolean;
  prefix: string;
  title: string;
};

export type LabBeatChunkView = {
  beat: number;
  beats: number;
  theme: string | null;
  label: string;
  beatDone: boolean;
  beatActive: boolean;
  steps: LabBeatStepView[];
};

export type RemainingRequiredView = {
  id: string;
  title: string;
  beat: number | null;
  beats: number | null;
  beatTheme: string | null;
  track: string | undefined;
  chipTitle: string;
  beatLabel: string | null;
};

export type LabHintView = {
  stepId: string;
  title: string;
  beat: { beat: number; beats: number; theme: string | null; label: string } | null;
  track: string | undefined;
  trackLabel: string | null;
  tip: string;
};

export type SpineStageChipView = {
  id: string;
  index: number;
  label: string;
  state: StageChipState;
};

export type CurriculumSpineView = {
  full: boolean;
  certComplete: boolean;
  progressLine: string;
  chromeTitle: string;
  chromeToggle: string;
  currentTitle: string;
  beatLabel: string | null;
  currentBlurb: string;
  narrative: string;
  showNarrative: boolean;
  coach: { meta: StageLabCoachMeta; title: string; body: string } | null;
  showLabCoachSupport: boolean;
  remaining: RemainingRequiredView[];
  labPath: LabBeatChunkView[];
  bossId: string | null;
  bossTitle: string | null;
  labHint: LabHintView | null;
  chips: SpineStageChipView[];
};

export function buildLabBeatChunks(
  stage: CurriculumStage | null,
  completed: readonly string[],
  activeMissionId: string | null,
  locale: LocaleId,
): LabBeatChunkView[] {
  if (!stage) return [];
  return labPathBeatChunks(stage, locale).map((chunk) => {
    const beatDone = chunk.ids.every((id) => completed.includes(id));
    const beatActive = chunk.ids.some((id) => activeMissionId === id);
    return {
      beat: chunk.beat,
      beats: chunk.beats,
      theme: chunk.theme,
      label: formatBeatTemplate(
        // filled by copy at call site — keep raw theme here; label set below
        "",
        chunk.beat,
        chunk.beats,
        chunk.theme,
      ),
      beatDone,
      beatActive,
      steps: chunk.ids.map((id) => {
        const done = completed.includes(id);
        return {
          id,
          done,
          current: activeMissionId === id,
          prefix: labStepPrefix(done, stage.labPath.indexOf(id) + 1),
          title: capsuleTitle(id, locale),
        };
      }),
    };
  });
}

function withBeatLabels(
  chunks: LabBeatChunkView[],
  locale: LocaleId,
  template: string,
): LabBeatChunkView[] {
  return chunks.map((chunk) => ({
    ...chunk,
    label: formatBeatTemplate(template, chunk.beat, chunk.beats, chunk.theme),
  }));
}

export function buildCurriculumSpineView(input: {
  locale: LocaleId;
  completedMissionIds: readonly string[];
  activeMissionId: string | null;
  full: boolean;
  labHint: { stageId: string; stepId: string } | null;
}): CurriculumSpineView {
  const locale = input.locale;
  const completed = [...input.completedMissionIds];
  const certComplete = certificationComplete(completed);
  const syllabus = syllabusSummary(completed, undefined, locale);
  const summary = stageProgressSummary(completed, locale);
  const current = summary.current;
  const copy = current ? stageCopy(current.id, locale, current) : null;
  const coachMeta = stageLabCoach(current?.id);
  const remainingRaw = remainingRequiredInCurrentStage(completed, locale);
  const requiredBeatTemplate = t("rail.requiredBeat", locale);
  const stillRequiredLabel = t("rail.stillRequired", locale);
  const labPath = withBeatLabels(
    buildLabBeatChunks(current, completed, input.activeMissionId, locale),
    locale,
    t("rail.labBeat", locale),
  );
  const hintMatches = !!input.labHint && input.labHint.stageId === current?.id;
  const hintBeat = hintMatches ? labBeatForCapsule(current, input.labHint!.stepId, locale) : null;
  const hintTrack = hintMatches ? missionTrackKind(input.labHint!.stepId) : undefined;

  return {
    full: input.full,
    certComplete,
    progressLine: spineProgressLine(completed, syllabus.certDone, syllabus.certTotal, {
      certificationComplete: certComplete,
      locale,
    }),
    chromeTitle: spineChromeTitle(input.full, locale),
    chromeToggle: spineChromeToggle(input.full, locale),
    currentTitle: current && copy ? copy.title : summary.label,
    beatLabel: current ? summary.label : null,
    currentBlurb: current && copy ? copy.blurb : allStagesClearBlurb(locale),
    narrative: current && copy ? copy.narrative : "",
    showNarrative: !!(current && copy?.narrative),
    coach: coachMeta ? { meta: coachMeta, ...stageCoachCopy(coachMeta, locale) } : null,
    showLabCoachSupport: !!coachMeta,
    remaining: remainingRaw.map((x) => ({
      ...x,
      track: missionTrackOf(x) || undefined,
      chipTitle: requiredChipTitle(x, requiredBeatTemplate, stillRequiredLabel),
      beatLabel:
        x.beat != null
          ? formatBeatTemplate(requiredBeatTemplate, x.beat, x.beats, x.beatTheme)
          : null,
    })),
    labPath,
    bossId: current?.bossId ?? null,
    bossTitle: current?.bossId ? capsuleTitle(current.bossId, locale) : null,
    labHint:
      hintMatches && input.labHint
        ? {
            stepId: input.labHint.stepId,
            title: capsuleTitle(input.labHint.stepId, locale),
            beat: hintBeat
              ? {
                  ...hintBeat,
                  label: formatBeatTemplate(
                    t("rail.continueBeat", locale),
                    hintBeat.beat,
                    hintBeat.beats,
                    hintBeat.theme,
                  ),
                }
              : null,
            track: hintTrack,
            trackLabel: hintTrack ? trackKindLabel(hintTrack, locale) : null,
            tip: nextLabHintTip(hintTrack, locale),
          }
        : null,
    chips: CURRICULUM_STAGES.map((st) => ({
      id: st.id,
      index: st.index,
      label: `${st.index}. ${stageCopy(st.id, locale, st).title}`,
      state: stageChipState(st.index, summary.clearedIndex, summary.current?.index ?? 99),
    })),
  };
}
