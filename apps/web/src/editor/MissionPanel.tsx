import { t, configuredLocale, type LocaleId } from "../lib/i18n";
import { missionCopy, scaffoldHintCopy } from "../lib/missionCopy";
import { notTipForMission } from "../lib/notTip";
import { blueprintCopy, blueprintKeyPhrases } from "../lib/blueprintCopy";
import { createEffect, createMemo, createSignal, For, lazy, onCleanup, onMount, Show, Suspense } from "solid-js";
import { Button } from "@signal-foundry/ui";
import { hasPrimaryAssembleCoach } from "../lib/firstHour";
import {
  MISSIONS,
  scoreBlueprintAnswer,
  modelBlueprintAnswer,
  coachFirstFail,
  buildScaffoldHint,
  type Mission,
  type MissionCheck,
} from "../lib/missions";
import { missionCheckMessageCopy } from "../lib/missionCheckCopy";
import { blueprintMisses } from "../lib/steamBridge";
import { computeReadiness, type MasteryState, type ReadinessSnapshot } from "../lib/mastery";
import { ownershipFrontier, type OwnershipState } from "../lib/ownership";
import { getStudioSession } from "../lib/studioSession";
import { inferScaleRung, scaleProgressLabel } from "../lib/scaleLadder";
import { scaleProgressLabelCopy } from "../lib/scaleCopy";
import {
  CERTIFICATION_CAPSULE_IDS,
  certificationProgress,
  loadCampaign,
  unlockedCapsuleIds,
} from "../lib/campaignPaths";
import { currentStage, labBeatForCapsule } from "../lib/curriculumStages";
import { defaultUnlockedCapsuleIds, distinctMasteryProgress, nextDistinctLab } from "../lib/distinctLabs";
import { missionTrackI18nKey, missionTrackOf } from "../lib/missionTrack";
import {
  getPredictionLocked,
  getMissionCheck,
  setPredLocked,
  setPredDraft,
  setMissionCheckGate,
  subscribePredGate,
  type MissionCheckLike,
} from "../lib/predGate";

const DeferredAssessmentPanel = lazy(() => import("./AssessmentPanel").then((module) => ({ default: module.AssessmentPanel })));
const DeferredVoltagePanel = lazy(() => import("./AssessmentPanel").then((module) => ({ default: module.VoltagePanel })));

export function MissionPanel(props: {
  mission: Mission;
  locale?: LocaleId;
  check?: MissionCheck | null;
  checkEpoch?: number;
  completedIds?: string[];
  mastery?: MasteryState;
  ownership?: OwnershipState;
  prediction?: Record<string, "0" | "1"> | null;
  predictionLocked?: boolean;
  onPredictionChange?: (next: Record<string, "0" | "1">) => void;
  onCommitPrediction?: (draft?: Record<string, "0" | "1">) => void;
  onCheck?: () => MissionCheck | void | null | undefined;
  onNext?: () => void;
  onSelect?: (m: Mission) => void;
  onBlueprintSubmit?: (
    answer: string,
    result: { ok: boolean; score: number; hits?: string[] },
    mission?: Mission,
  ) => void;
  blueprintMode?: boolean;
  onToggleBlueprint?: (on: boolean) => void;
  /** When true, omit outer chrome used by dock host. */
  embedded?: boolean;
}) {
  const localeId = () => (props.locale ?? configuredLocale()) as LocaleId;

  const [gateTick, setGateTick] = createSignal(0);
  onMount(() => {
    const bump = () => setGateTick((n) => n + 1);
    onCleanup(subscribePredGate(bump));
    const onSession = () => bump();
    window.addEventListener("cs:session", onSession);
    onCleanup(() => window.removeEventListener("cs:session", onSession));
    bump();
  });

  const liveMission = () => {
    gateTick();
    const id = getStudioSession().missionId;
    if (id) {
      const found = MISSIONS.find((m) => m.id === id);
      if (found) return found;
    }
    return props.mission;
  };
  const copy = createMemo(() => {
    const m = liveMission();
    return missionCopy(m.id, localeId(), {
      title: m.title,
      ...(m.desire ? { desire: m.desire } : {}),
      goal: m.goal,
      blurb: m.blurb,
    });
  });
  const completed = () =>
    new Set(
      getStudioSession().completedIds.length
        ? getStudioSession().completedIds
        : (props.completedIds ?? []),
    );
  const [mountedCheck] = createSignal<MissionCheck | null>(
    (getMissionCheck() as MissionCheck | null) ?? props.check ?? null,
  );
  const effectiveCheck = (): MissionCheck | MissionCheckLike | null => {
    gateTick();
    return (
      (getStudioSession().check as MissionCheck | null) ??
      mountedCheck() ??
      (getMissionCheck() as MissionCheck | null) ??
      props.check ??
      null
    );
  };
  const pct = () => {
    const c = effectiveCheck();
    if (!c || !c.total) return 0;
    return Math.round((c.passed / c.total) * 100);
  };
  const readiness = createMemo<ReadinessSnapshot | null>(() =>
    props.mastery ? computeReadiness(props.mastery) : null,
  );
  const frontier = createMemo(() =>
    props.ownership ? ownershipFrontier(props.ownership) : null,
  );

  const [bpAnswer, setBpAnswer] = createSignal("");
  const [bpResult, setBpResult] = createSignal<{ ok: boolean; hits: string[]; score: number } | null>(
    null,
  );
  const [predLocal, setPredLocal] = createSignal<Record<string, "0" | "1">>({});
  let predMissionId = "";
  createEffect(() => {
    const id = liveMission().id;
    if (id === predMissionId) return;
    predMissionId = id;
    setPredLocal({});
    setBpResult(null);
    setBpAnswer("");
  });
  const locked = () => {
    gateTick();
    try {
      if (typeof document !== "undefined" && document.documentElement.dataset.predLocked === "1") {
        return true;
      }
    } catch {
      /* ignore */
    }
    try {
      const g = (globalThis as unknown as { __csPredGate?: { locked?: boolean } }).__csPredGate;
      if (g?.locked) return true;
    } catch {
      /* ignore */
    }
    return (
      getPredictionLocked() ||
      !!props.predictionLocked ||
      (!!liveMission().requirePrediction && getStudioSession().predictionLocked)
    );
  };
  const canLockPrediction = createMemo(() => {
    const p = predLocal();
    const outs = liveMission().outputs ?? [];
    return outs.length > 0 && outs.every((k) => p[k] === "0" || p[k] === "1");
  });
  function setPred(next: Record<string, "0" | "1">) {
    setPredLocal({ ...next });
    setPredDraft(next);
    props.onPredictionChange?.(next);
  }

  const isBlueprint = () =>
    props.blueprintMode ||
    liveMission().scaffold === "blueprint" ||
    liveMission().kind === "static_cert";

  const primaryCoachOwns = () => hasPrimaryAssembleCoach(liveMission().id);
  const showPredCoach = () =>
    !!liveMission().requirePrediction && !locked() && !isBlueprint() && !primaryCoachOwns();
  const showPredCoachLite = () =>
    !!liveMission().requirePrediction && !locked() && !isBlueprint() && primaryCoachOwns();

  function submitBlueprint() {
    const m = liveMission();
    const bp = m.blueprint;
    if (!bp) return;
    const phrases = blueprintKeyPhrases(liveMission().id, localeId(), bp.keyPhrases);
    const scored = scoreBlueprintAnswer(bpAnswer(), bp, phrases);
    setBpResult({ ok: scored.ok, hits: scored.hits ?? [], score: scored.score });
    props.onBlueprintSubmit?.(bpAnswer(), scored, m);
    try {
      if (m.blueprint?.keyPhrases) {
        blueprintMisses(bpAnswer(), blueprintKeyPhrases(m.id, localeId(), m.blueprint.keyPhrases));
      }
    } catch {
      /* optional analytics */
    }
  }

  const camp = () => loadCampaign();
  const certProg = createMemo(() =>
    certificationProgress(
      getStudioSession().completedIds.length
        ? getStudioSession().completedIds
        : (props.completedIds ?? camp().completed ?? []),
    ),
  );
  const failCoach = createMemo(() => {
    const c = effectiveCheck();
    if (!c || c.ok !== false) return "";
    try {
      const tip = coachFirstFail(c as MissionCheck, liveMission(), localeId());
      if (tip) return tip;
      // Structure checker messages stay EN in the engine — localize at display time.
      const msg = missionCheckMessageCopy(
        (c as MissionCheck).message,
        localeId(),
      );
      return msg || t("coach.genericFail", localeId());
    } catch {
      return t("coach.genericFail", localeId());
    }
  });
  const scaffoldHint = createMemo(() => {
    try {
      return buildScaffoldHint(liveMission());
    } catch {
      return "";
    }
  });

  const [labSearch, setLabSearch] = createSignal("");
  const missionList = createMemo(() => {
    const q = labSearch().trim().toLowerCase();
    // Full unlock when searching archive; default rail hides reskin electives.
    const unlocked = q
      ? unlockedCapsuleIds(camp())
      : defaultUnlockedCapsuleIds(unlockedCapsuleIds(camp()));
    const base = MISSIONS.filter(
      (m) => unlocked.has(m.id) || completed().has(m.id) || m.id === liveMission().id,
    );
    if (!q) return base;
    return base.filter((m) => {
      const title = (m.title || "").toLowerCase();
      return m.id.toLowerCase().includes(q) || title.includes(q);
    });
  });

  return (
    <div class="flex h-full min-h-0 flex-col" data-mission-panel data-mission-id={liveMission().id} data-mission-domain={liveMission().domainId} data-layout={props.embedded ? "embedded" : "full"} aria-labelledby="mission-panel-title">
      <div class="border-b border-border/70 px-3 py-3">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="text-[12px] font-700 uppercase tracking-[0.08em] text-muted-foreground">
              {t("mission.signalFoundry", localeId())}
              <Show when={liveMission().scaffold === "living" ? t("mission.scaffoldLiving", localeId()) : liveMission().scaffold === "blueprint" ? t("mission.scaffoldBlueprint", localeId()) : liveMission().scaffold}>
                <span class="ml-1.5 rounded bg-muted/60 px-1.5 py-0.5 font-mono text-[12px] normal-case tracking-normal">
                  {liveMission().scaffold === "living" ? t("mission.scaffoldLiving", localeId()) : liveMission().scaffold === "blueprint" ? t("mission.scaffoldBlueprint", localeId()) : liveMission().scaffold}
                </span>
              </Show>
              <Show when={(certProg()?.done ?? 0) > 0}>
                <span class="ml-1.5 font-mono text-[12px] text-muted-foreground" data-mission-cert-count>
                  {t("mission.certCount", localeId())
                    .replace("{done}", String(certProg()?.done ?? 0))
                    .replace("{total}", String(certProg()?.total ?? CERTIFICATION_CAPSULE_IDS.length))}
                </span>
              </Show>
            </div>
            <div id="mission-panel-title" class="mt-1 text-[15px] font-semibold tracking-normal text-foreground">
              {copy().title}
            </div>
            <label class="mt-2 block">
              <span class="sr-only">{t("mission.searchLabs", localeId())}</span>
              <input
                type="search"
                class="cs-input w-full text-[12px]"
                data-lab-search
                placeholder={t("mission.searchLabsPh", localeId())}
                value={labSearch()}
                onInput={(e) => setLabSearch(e.currentTarget.value)}
              />
            </label>
            <Show
              when={labBeatForCapsule(
                currentStage(Array.from(completed())),
                liveMission().id,
                localeId(),
              )}
            >
              {(b) => (
                <p
                  class="mt-0.5 text-[12px] font-700 uppercase tracking-wide text-primary/90"
                  data-mission-beat
                  data-mission-beat-n={String(b().beat)}
                >
                  {t("mission.labBeat", localeId())
                    .replace("{beat}", String(b().beat))
                    .replace("{beats}", String(b().beats))
                    .replace("{theme}", b().theme ? ` · ${b().theme}` : "")}
                </p>
              )}
            </Show>
            <Show when={missionTrackOf(liveMission())}>
              {(tr) => (
                <p
                  class="mt-0.5 text-[12px] font-700 uppercase tracking-wide text-emerald-200/90"
                  data-mission-track
                  data-mission-track-kind={tr()}
                >
                  {t(missionTrackI18nKey(tr()), localeId())}
                </p>
              )}
            </Show>
            <Show when={copy().goal}>
              <p class="mt-0.5 font-mono text-[12px] text-primary/90" data-mission-goal>
                {copy().goal}
              </p>
            </Show>
          </div>
          <Show when={completed().has(liveMission().id)}>
            <span class="shrink-0 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[12px] font-700 text-emerald-400">{t("mission.done", localeId())}</span>
          </Show>
        </div>
        <Show when={copy().desire}>
          <p class="mt-2 rounded-lg border border-primary/20 bg-primary/5 px-2.5 py-2 text-[12px] leading-snug text-foreground/90">
            <span class="font-600 text-primary">{t("mission.desireLabel", localeId())} </span>
            {copy().desire}
          </p>
        </Show>
        <p class="mt-1.5 text-[12px] leading-snug text-muted-foreground">{copy().blurb}</p>
        <Show when={!!scaffoldHint()}>
          <p class="mt-2 text-[12px] leading-snug text-sky-100/90" data-scaffold-hint>
            {scaffoldHintCopy(liveMission().id, localeId(), scaffoldHint())}
          </p>
          <button
            type="button"
            class="cs-btn cs-btn--xs mt-1.5 w-full"
            data-scaffold-support-faq
            onClick={() => {
              window.dispatchEvent(
                new CustomEvent("cs:open-support", { detail: { topic: "testStructure" } }),
              );
            }}
          >
            {t("mission.scaffoldSupport", localeId())}
          </button>
        </Show>
      </div>

      <div class="cs-scroll min-h-0 flex-1 overflow-auto px-3 py-3">
        <Show when={showPredCoachLite()}>
          <div
            class="mb-3 rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-2"
            data-pred-coach-lite
          >
            <div class="text-[12px] font-700 uppercase tracking-wide text-amber-100/90">
              {t("mission.predictBefore", localeId())}
            </div>
            <p class="mt-1 text-[12px] text-muted-foreground">
              {t("mission.centerCoach", localeId())}
            </p>
            <button
              type="button"
              class="cs-btn cs-btn--xs mt-1.5 w-full"
              data-pred-coach-lite-support-faq
              onClick={() => {
                window.dispatchEvent(
                  new CustomEvent("cs:open-support", { detail: { topic: "testStructure" } }),
                );
              }}
            >
              {t("mission.predSupport", localeId())}
            </button>
          </div>
        </Show>

        <Show when={showPredCoach()}>
          <div
            class="mb-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5"
            data-pred-coach
            role="region"
            aria-label={t("mission.predBeforeTest", localeId())}
          >
            <div class="text-[12px] font-700 uppercase tracking-[0.08em] text-amber-200/90">
              {t("mission.predictBefore", localeId())}
            </div>
            <p class="mt-1 text-[12px] leading-snug text-muted-foreground" data-pred-coach-blurb>
              {t("mission.predCommitVerify", localeId())}
            </p>
            <button
              type="button"
              class="cs-btn cs-btn--xs mt-1.5 w-full"
              data-pred-coach-support-faq
              onClick={() => {
                window.dispatchEvent(
                  new CustomEvent("cs:open-support", { detail: { topic: "testStructure" } }),
                );
              }}
            >
              {t("mission.predSupport", localeId())}
            </button>
            <Show when={notTipForMission(liveMission().id, localeId())}>
              <div
                class="mt-1.5 rounded border border-amber-500/25 bg-amber-500/10 px-2 py-1 text-[12px] leading-snug"
                data-pred-tip
                data-pred-tip-mission={liveMission().id}
              >
                <div class="font-650 opacity-90" data-pred-tip-goal>
                  {notTipForMission(liveMission().id, localeId())!.goal}
                </div>
                <div class="font-mono opacity-80" data-pred-tip-truth>
                  {notTipForMission(liveMission().id, localeId())!.truth}
                </div>
              </div>
            </Show>
            <div class="mt-2 rounded-lg border border-border/50 bg-background/40 px-2 py-1.5" data-pred-stimulus>
              <div class="mb-1 text-[12px] font-600 uppercase tracking-wide text-muted-foreground">
                {t("mission.firstStimulus", localeId())}
              </div>
              <div class="font-mono text-[12px] text-foreground/90">
                <For each={liveMission().inputs}>
                  {(k) => {
                    const v = liveMission().rows[0]?.in[k];
                    return (
                      <span class="mr-2 inline-block">
                        {k}=<span class="text-primary">{v ?? "?"}</span>
                      </span>
                    );
                  }}
                </For>
              </div>
            </div>
            <div class="mt-2 space-y-1.5" data-pred-outputs>
              <div class="text-[12px] font-600 uppercase tracking-wide text-muted-foreground">
                {t("mission.yourOutputs", localeId())}
              </div>
              <Show when={liveMission().id === "sf.blink" && liveMission().outputs[0] === "Y"}>
                              <div class="mb-1 flex flex-wrap gap-1.5" data-pred-suggest>
                                <button
                                  type="button"
                                  class="rounded-md border border-primary/40 bg-primary/10 px-2 py-1 font-mono text-[12px] text-primary"
                                  data-pred-suggest-y1
                                  onClick={() => {
                                    const out = liveMission().outputs[0] ?? "Y";
                                    setPred({ ...predLocal(), [out]: "1" });
                                  }}
                                >
                                  {t("pred.y_1_if_a_0_not", localeId())}
                                </button>
                                <button
                                  type="button"
                                  class="rounded-md border border-border/70 px-2 py-1 font-mono text-[12px] text-muted-foreground"
                                  data-pred-suggest-y0
                                  onClick={() => {
                                    const out = liveMission().outputs[0] ?? "Y";
                                    setPred({ ...predLocal(), [out]: "0" });
                                  }}
                                >
                                  {t("pred.y_0_if_a_0", localeId())}
                                </button>
                              </div>
                            </Show>
              <Show when={liveMission().id === "sf.and" && liveMission().outputs[0] === "Y"}>
                              <div class="mb-1 flex flex-wrap gap-1.5" data-pred-suggest data-pred-suggest-and>
                                <button
                                  type="button"
                                  class="rounded-md border border-primary/40 bg-primary/10 px-2 py-1 font-mono text-[12px] text-primary"
                                  data-pred-suggest-y0
                                  onClick={() => {
                                    const out = liveMission().outputs[0] ?? "Y";
                                    setPred({ ...predLocal(), [out]: "0" });
                                  }}
                                >
                                  {t("pred.y_0_if_a_b_0_and", localeId())}
                                </button>
                                <button
                                  type="button"
                                  class="rounded-md border border-border/70 px-2 py-1 font-mono text-[12px] text-muted-foreground"
                                  data-pred-suggest-y1
                                  onClick={() => {
                                    const out = liveMission().outputs[0] ?? "Y";
                                    setPred({ ...predLocal(), [out]: "1" });
                                  }}
                                >
                                  {t("pred.y_1_if_a_b_0", localeId())}
                                </button>
                              </div>
                            </Show>
              <Show when={liveMission().id === "sf.mux21" && liveMission().outputs[0] === "Y"}>
                              <div class="mb-1 flex flex-wrap gap-1.5" data-pred-suggest data-pred-suggest-mux>
                                <button
                                  type="button"
                                  class="rounded-md border border-primary/40 bg-primary/10 px-2 py-1 font-mono text-[12px] text-primary"
                                  data-pred-suggest-y0
                                  onClick={() => {
                                    const out = liveMission().outputs[0] ?? "Y";
                                    setPred({ ...predLocal(), [out]: "0" });
                                  }}
                                >
                                  {t("pred.y_0_if_s_0_selects_a_0", localeId())}
                                </button>
                                <button
                                  type="button"
                                  class="rounded-md border border-border/70 px-2 py-1 font-mono text-[12px] text-muted-foreground"
                                  data-pred-suggest-y1
                                  onClick={() => {
                                    const out = liveMission().outputs[0] ?? "Y";
                                    setPred({ ...predLocal(), [out]: "1" });
                                  }}
                                >
                                  {t("pred.y_1_if_s_0_selects_a_0", localeId())}
                                </button>
                              </div>
                            </Show>
              <Show when={liveMission().id === "sf.half-add"}>
                              <div class="mb-1 flex flex-wrap gap-1.5" data-pred-suggest data-pred-suggest-half>
                                <button
                                  type="button"
                                  class="rounded-md border border-primary/40 bg-primary/10 px-2 py-1 font-mono text-[12px] text-primary"
                                  data-pred-suggest-half-ok
                                  onClick={() => {
                                    setPred({ ...predLocal(), Sum: "0", Carry: "0" });
                                  }}
                                >
                                  {t("pred.sum_0_carry_0_if_a_b_0", localeId())}
                                </button>
                                <button
                                  type="button"
                                  class="rounded-md border border-border/70 px-2 py-1 font-mono text-[12px] text-muted-foreground"
                                  data-pred-suggest-half-bad
                                  onClick={() => {
                                    setPred({ ...predLocal(), Sum: "1", Carry: "1" });
                                  }}
                                >
                                  {t("pred.sum_1_carry_1_if_a_b_0", localeId())}
                                </button>
                              </div>
                            </Show>
              <Show when={liveMission().id === "sf.full-add"}>
                              <div class="mb-1 flex flex-wrap gap-1.5" data-pred-suggest data-pred-suggest-full>
                                <button
                                  type="button"
                                  class="rounded-md border border-primary/40 bg-primary/10 px-2 py-1 font-mono text-[12px] text-primary"
                                  data-pred-suggest-full-ok
                                  onClick={() => {
                                    setPred({ ...predLocal(), Sum: "0", Cout: "0" });
                                  }}
                                >
                                  {t("pred.sum_0_cout_0_if_all_inputs_0", localeId())}
                                </button>
                                <button
                                  type="button"
                                  class="rounded-md border border-border/70 px-2 py-1 font-mono text-[12px] text-muted-foreground"
                                  data-pred-suggest-full-bad
                                  onClick={() => {
                                    setPred({ ...predLocal(), Sum: "1", Cout: "1" });
                                  }}
                                >
                                  {t("pred.sum_1_cout_1_if_all_inputs_0", localeId())}
                                </button>
                              </div>
                            </Show>
              <Show when={liveMission().id === "sf.cmp-eq" && liveMission().outputs[0] === "Y"}>
                              <div class="mb-1 flex flex-wrap gap-1.5" data-pred-suggest data-pred-suggest-cmp>
                                <button
                                  type="button"
                                  class="rounded-md border border-primary/40 bg-primary/10 px-2 py-1 font-mono text-[12px] text-primary"
                                  data-pred-suggest-y1
                                  onClick={() => {
                                    const out = liveMission().outputs[0] ?? "Y";
                                    setPred({ ...predLocal(), [out]: "1" });
                                  }}
                                >
                                  {t("pred.y_1_if_a_b_0_equal", localeId())}
                                </button>
                                <button
                                  type="button"
                                  class="rounded-md border border-border/70 px-2 py-1 font-mono text-[12px] text-muted-foreground"
                                  data-pred-suggest-y0
                                  onClick={() => {
                                    const out = liveMission().outputs[0] ?? "Y";
                                    setPred({ ...predLocal(), [out]: "0" });
                                  }}
                                >
                                  {t("pred.y_0_if_a_b_0", localeId())}
                                </button>
                              </div>
                            </Show>
              <Show when={liveMission().id === "sf.gate1-boss" && liveMission().outputs[0] === "Y"}>
                              <div class="mb-1 flex flex-wrap gap-1.5" data-pred-suggest data-pred-suggest-boss>
                                <button
                                  type="button"
                                  class="rounded-md border border-primary/40 bg-primary/10 px-2 py-1 font-mono text-[12px] text-primary"
                                  data-pred-suggest-y1
                                  onClick={() => {
                                    const out = liveMission().outputs[0] ?? "Y";
                                    setPred({ ...predLocal(), [out]: "1" });
                                  }}
                                >
                                  {t("pred.y_1_if_a_b_0_nand", localeId())}
                                </button>
                                <button
                                  type="button"
                                  class="rounded-md border border-border/70 px-2 py-1 font-mono text-[12px] text-muted-foreground"
                                  data-pred-suggest-y0
                                  onClick={() => {
                                    const out = liveMission().outputs[0] ?? "Y";
                                    setPred({ ...predLocal(), [out]: "0" });
                                  }}
                                >
                                  {t("pred.y_0_if_a_b_0", localeId())}
                                </button>
                              </div>
                            </Show>
              <Show when={liveMission().id === "sf.cmos-inv" && liveMission().outputs[0] === "Y"}>
                              <div class="mb-1 flex flex-wrap gap-1.5" data-pred-suggest data-pred-suggest-cmos>
                                <button
                                  type="button"
                                  class="rounded-md border border-primary/40 bg-primary/10 px-2 py-1 font-mono text-[12px] text-primary"
                                  data-pred-suggest-y1
                                  onClick={() => {
                                    const out = liveMission().outputs[0] ?? "Y";
                                    setPred({ ...predLocal(), [out]: "1" });
                                  }}
                                >
                                  {t("pred.y_1_if_a_0_cmos_inv", localeId())}
                                </button>
                                <button
                                  type="button"
                                  class="rounded-md border border-border/70 px-2 py-1 font-mono text-[12px] text-muted-foreground"
                                  data-pred-suggest-y0
                                  onClick={() => {
                                    const out = liveMission().outputs[0] ?? "Y";
                                    setPred({ ...predLocal(), [out]: "0" });
                                  }}
                                >
                                  {t("pred.y_0_if_a_0", localeId())}
                                </button>
                              </div>
                            </Show>
              <Show when={liveMission().id === "sf.code-and" && liveMission().outputs[0] === "Y"}>
                              <div class="mb-1 flex flex-wrap gap-1.5" data-pred-suggest data-pred-suggest-code>
                                <button
                                  type="button"
                                  class="rounded-md border border-primary/40 bg-primary/10 px-2 py-1 font-mono text-[12px] text-primary"
                                  data-pred-suggest-y0
                                  onClick={() => {
                                    const out = liveMission().outputs[0] ?? "Y";
                                    setPred({ ...predLocal(), [out]: "0" });
                                  }}
                                >
                                  {t("pred.y_0_if_a_b_0_and_in_code", localeId())}
                                </button>
                                <button
                                  type="button"
                                  class="rounded-md border border-border/70 px-2 py-1 font-mono text-[12px] text-muted-foreground"
                                  data-pred-suggest-y1
                                  onClick={() => {
                                    const out = liveMission().outputs[0] ?? "Y";
                                    setPred({ ...predLocal(), [out]: "1" });
                                  }}
                                >
                                  {t("pred.y_1_if_a_b_0", localeId())}
                                </button>
                              </div>
                            </Show>
              <Show when={liveMission().id === "sf.reg-hold" && liveMission().outputs[0] === "Q"}>
                              <div class="mb-1 flex flex-wrap gap-1.5" data-pred-suggest data-pred-suggest-reghold>
                                <button
                                  type="button"
                                  class="rounded-md border border-primary/40 bg-primary/10 px-2 py-1 font-mono text-[12px] text-primary"
                                  data-pred-suggest-y0
                                  onClick={() => setPred({ ...predLocal(), Q: "0" })}
                                >
                                  {t("pred.q_0_before_first_rise", localeId())}
                                </button>
                                <button
                                  type="button"
                                  class="rounded-md border border-border/70 px-2 py-1 font-mono text-[12px] text-muted-foreground"
                                  data-pred-suggest-y1
                                  onClick={() => setPred({ ...predLocal(), Q: "1" })}
                                >
                                  {t("pred.q_1_before_first_rise", localeId())}
                                </button>
                              </div>
                            </Show>
              <Show when={liveMission().id === "sf.timing-delay" && liveMission().outputs[0] === "Y"}>
                              <div class="mb-1 flex flex-wrap gap-1.5" data-pred-suggest data-pred-suggest-timing>
                                <button
                                  type="button"
                                  class="rounded-md border border-primary/40 bg-primary/10 px-2 py-1 font-mono text-[12px] text-primary"
                                  data-pred-suggest-y1
                                  onClick={() => setPred({ ...predLocal(), Y: "1" })}
                                >
                                  {t("pred.y_1_if_a_0_after_delay", localeId())}
                                </button>
                                <button
                                  type="button"
                                  class="rounded-md border border-border/70 px-2 py-1 font-mono text-[12px] text-muted-foreground"
                                  data-pred-suggest-y0
                                  onClick={() => setPred({ ...predLocal(), Y: "0" })}
                                >
                                  {t("pred.y_0_if_a_0", localeId())}
                                </button>
                              </div>
                            </Show>
              <Show when={liveMission().id === "sf.fsm-toggle" && liveMission().outputs[0] === "Q"}>
                              <div class="mb-1 flex flex-wrap gap-1.5" data-pred-suggest data-pred-suggest-tff>
                                <button
                                  type="button"
                                  class="rounded-md border border-primary/40 bg-primary/10 px-2 py-1 font-mono text-[12px] text-primary"
                                  data-pred-suggest-y0
                                  onClick={() => {
                                    const out = liveMission().outputs[0] ?? "Q";
                                    setPred({ ...predLocal(), [out]: "0" });
                                  }}
                                >
                                  {t("pred.q_0_at_start_t0_clk0", localeId())}
                                </button>
                                <button
                                  type="button"
                                  class="rounded-md border border-border/70 px-2 py-1 font-mono text-[12px] text-muted-foreground"
                                  data-pred-suggest-y1
                                  onClick={() => {
                                    const out = liveMission().outputs[0] ?? "Q";
                                    setPred({ ...predLocal(), [out]: "1" });
                                  }}
                                >
                                  {t("pred.q_1_at_start", localeId())}
                                </button>
                              </div>
                            </Show>
              <Show when={liveMission().id === "sf.shift-reg"}>
                              <div class="mb-1 flex flex-wrap gap-1.5" data-pred-suggest data-pred-suggest-shift>
                                <button
                                  type="button"
                                  class="rounded-md border border-primary/40 bg-primary/10 px-2 py-1 font-mono text-[12px] text-primary"
                                  data-pred-suggest-shift-ok
                                  onClick={() => {
                                    setPred({ ...predLocal(), Q0: "0", Q1: "0" });
                                  }}
                                >
                                  {t("pred.q0_q1_0_before_first_edge", localeId())}
                                </button>
                                <button
                                  type="button"
                                  class="rounded-md border border-border/70 px-2 py-1 font-mono text-[12px] text-muted-foreground"
                                  data-pred-suggest-shift-bad
                                  onClick={() => {
                                    setPred({ ...predLocal(), Q0: "1", Q1: "1" });
                                  }}
                                >
                                  {t("pred.q0_q1_1_before_first_edge", localeId())}
                                </button>
                              </div>
                            </Show>
              <Show when={liveMission().id === "sf.alu-or" && liveMission().outputs[0] === "Y"}>
                              <div class="mb-1 flex flex-wrap gap-1.5" data-pred-suggest data-pred-suggest-aluor>
                                <button
                                  type="button"
                                  class="rounded-md border border-primary/40 bg-primary/10 px-2 py-1 font-mono text-[12px] text-primary"
                                  data-pred-suggest-y0
                                  onClick={() => setPred({ ...predLocal(), Y: "0" })}
                                >
                                  {t("pred.y_0_if_a_b_op_0_xor_path", localeId())}
                                </button>
                                <button
                                  type="button"
                                  class="rounded-md border border-border/70 px-2 py-1 font-mono text-[12px] text-muted-foreground"
                                  data-pred-suggest-y1
                                  onClick={() => setPred({ ...predLocal(), Y: "1" })}
                                >
                                  {t("pred.y_1_if_a_b_op_0", localeId())}
                                </button>
                              </div>
                            </Show>
              <div class="flex flex-wrap gap-2">
                <For each={liveMission().outputs}>
                  {(out) => (
                    <div class="flex items-center gap-1.5 text-[12px]" data-pred-out={out}>
                      <span class="font-mono text-muted-foreground">{out}</span>
                      <div class="inline-flex overflow-hidden rounded-md border border-border">
                        <button
                          type="button"
                          class="h-9 w-10 font-mono text-[12px] font-650"
                          classList={{
                            "bg-primary text-primary-foreground": predLocal()[out] === "0",
                            "bg-background text-muted-foreground hover:bg-muted/50":
                              predLocal()[out] !== "0",
                          }}
                          onClick={() => setPred({ ...predLocal(), [out]: "0" })}
                        >
                          0
                        </button>
                        <button
                          type="button"
                          class="h-9 w-10 font-mono text-[12px] font-650"
                          classList={{
                            "bg-primary text-primary-foreground": predLocal()[out] === "1",
                            "bg-background text-muted-foreground hover:bg-muted/50":
                              predLocal()[out] !== "1",
                          }}
                          onClick={() => setPred({ ...predLocal(), [out]: "1" })}
                        >
                          1
                        </button>
                      </div>
                    </div>
                  )}
                </For>
              </div>
            </div>
            <button
              type="button"
              class="cs-btn cs-btn--sm mt-2 w-full"
              data-pred-lock
              disabled={!canLockPrediction()}
              onClick={() => {
                if (!canLockPrediction()) return;
                const draft = { ...predLocal() };
                setPred(draft);
                setPredDraft(draft);
                setPredLocked(true);
                props.onCommitPrediction?.(draft);
              }}
            >
              {t("mission.lockPredict", localeId())}
            </button>
            <Show when={!!effectiveCheck() && effectiveCheck()!.ok === false}>
              <button
                type="button"
                class="cs-btn cs-btn--ghost cs-btn--sm mt-1.5 w-full"
                data-pred-hint
                onClick={() => {
                  const row = liveMission().rows[0];
                  const next: Record<string, "0" | "1"> = { ...predLocal() };
                  for (const k of liveMission().outputs) {
                    const exp = row?.out[k];
                    next[k] = exp === "0" || exp === "1" ? exp : "0";
                  }
                  setPred(next);
                }}
              >
                {t("mission.fillFirstRow", localeId())}
              </button>
            </Show>
            <Show when={!canLockPrediction()}>
              <p class="mt-1 text-[12px] text-amber-100/80" data-pred-need>
                Pick 0/1 for every output ({liveMission().outputs.join(", ")}) before locking.
              </p>
            </Show>
          </div>
        </Show>

        <Show when={locked() && liveMission().requirePrediction && !isBlueprint()}>
          <div class="mb-3 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-2" data-pred-locked>
            <div class="text-[12px] font-700 uppercase tracking-wide text-emerald-200/90">
              {t("mission.predLocked", localeId())}
            </div>
            <p class="mt-1 font-mono text-[12px] text-foreground/90">
              <For each={liveMission().outputs}>
                {(k) => (
                  <span class="mr-2">
                    {k}=
                    <span class="text-emerald-300">
                      {predLocal()[k] ?? props.prediction?.[k] ?? "?"}
                    </span>
                  </span>
                )}
              </For>
            </p>
          </div>
        </Show>

        <Show when={isBlueprint()}>
          <div class="mb-3 rounded-xl border border-violet-500/30 bg-violet-500/10 p-2.5" data-blueprint-desk>
            <div class="text-[12px] font-700 uppercase tracking-[0.08em] text-violet-200/90">
              {t("mission.blueprintDesk", localeId())}
            </div>
            <p class="mt-1 text-[12px] leading-snug text-muted-foreground" data-blueprint-help>
              {t("mission.blueprintHelp", localeId())}
            </p>
            <button
              type="button"
              class="cs-btn cs-btn--xs mt-1.5 w-full"
              data-blueprint-support-faq
              onClick={() => {
                window.dispatchEvent(
                  new CustomEvent("cs:open-support", { detail: { topic: "testStructure" } }),
                );
              }}
            >
              {t("mission.blueprintSupport", localeId())}
            </button>
            <Show when={blueprintCopy(liveMission().id, localeId(), liveMission().blueprint).prompt}>
              {(prompt) => (
                <div class="mt-2 rounded-lg border border-violet-400/20 bg-black/20 p-2" data-blueprint-prompt>
                  <div class="text-[12px] font-700 uppercase tracking-[0.08em] text-violet-200/70">
                    {t("mission.blueprintPromptLabel", localeId())}
                  </div>
                  <p class="mt-1 text-[12px] leading-snug text-foreground/90">{prompt()}</p>
                  <Show when={blueprintCopy(liveMission().id, localeId(), liveMission().blueprint).hint}>
                    {(hint) => (
                      <p class="mt-1.5 text-[12px] leading-snug text-muted-foreground" data-blueprint-hint>
                        <span class="font-600 text-violet-200/80">{t("mission.blueprintHintLabel", localeId())}: </span>
                        {hint()}
                      </p>
                    )}
                  </Show>
                </div>
              )}
            </Show>
            <Show when={notTipForMission(liveMission().id, localeId())}>
              <div
                class="mt-2 rounded border border-violet-500/25 bg-violet-500/10 px-2 py-1.5 text-[12px] leading-snug"
                data-blueprint-tip
                data-blueprint-tip-mission={liveMission().id}
              >
                <div class="font-650 opacity-90" data-blueprint-tip-goal>
                  {t("mission.blueprintTipGoal", localeId())} — {notTipForMission(liveMission().id, localeId())!.goal}
                </div>
                <div class="opacity-85" data-blueprint-tip-blurb>
                  {t("mission.blueprintTipBlurb", localeId())}
                </div>
                <div class="mt-0.5 font-mono opacity-80" data-blueprint-tip-truth>
                  {notTipForMission(liveMission().id, localeId())!.truth}
                </div>
              </div>
            </Show>
            <textarea
              class="mt-2 min-h-[120px] w-full rounded-lg border border-border/70 bg-background/60 p-2 font-mono text-[12px]"
              data-blueprint-answer
              value={bpAnswer()}
              onInput={(e) => setBpAnswer(e.currentTarget.value)}
              placeholder={t("mission.teachingNotesPh", localeId())}
            />
            <Button
              class="mt-2 w-full"
              size="sm"
              data-blueprint-model
              variant="soft"
              onClick={() => {
                const bp = liveMission().blueprint;
                if (!bp) return;
                const phrases = blueprintKeyPhrases(liveMission().id, localeId(), bp.keyPhrases);
                setBpAnswer(modelBlueprintAnswer(bp, { locale: localeId(), phrases }));
              }}
            >
              {t("mission.fillNotes", localeId())}
            </Button>
            <Button class="mt-2 w-full" size="sm" data-blueprint-submit onClick={submitBlueprint}>
              {t("mission.submitStatic", localeId())}
            </Button>
            <Show when={bpResult()}>
              <p
                class="mt-2 text-[12px]"
                classList={{
                  "text-emerald-300": !!bpResult()?.ok,
                  "text-rose-300": !bpResult()?.ok,
                }}
              >
                {bpResult()?.ok
                  ? t("mission.staticPass", localeId()).replace("{score}", String(bpResult()!.score))
                  : t("mission.staticNotYet", localeId()).replace("{score}", String(bpResult()?.score ?? 0))}
              </p>
            </Show>
          </div>
        </Show>

        <Show when={liveMission().id === "sf.voltage"}>
          <div class="mb-3">
            <Suspense fallback={null}>
              <DeferredVoltagePanel />
            </Suspense>
          </div>
        </Show>

        <Show when={!!effectiveCheck()}>
          <div class="mb-3 rounded-lg border border-border/70 bg-muted/20 px-2.5 py-2" data-truth-progress>
            <div class="flex items-center justify-between gap-2 text-[12px]">
              <span class="font-600">{t("mission.truthTable", localeId())}</span>
              <span class="font-mono text-muted-foreground">
                {effectiveCheck()!.passed}/{effectiveCheck()!.total} · {pct()}%
              </span>
            </div>
            <div class="mt-1.5 h-1.5 overflow-hidden rounded-full bg-background/50">
              <div
                class="h-full rounded-full bg-emerald-500/80 transition-[width]"
                style={{ width: `${pct()}%` }}
              />
            </div>
            <Show when={!!failCoach()}>
              <p class="mt-2 text-[12px] leading-snug text-amber-100/90" data-fail-coach>
                {failCoach()}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs mt-1.5 w-full"
                data-fail-coach-support-faq
                onClick={() => {
                  window.dispatchEvent(
                    new CustomEvent("cs:open-support", { detail: { topic: "testStructure" } }),
                  );
                }}
              >
                {t("mission.failCoachSupport", localeId())}
              </button>
            </Show>
            <p class="mt-1 text-[12px] leading-snug text-muted-foreground" data-mission-fail-rebuild>
              {t("mission.failRebuild", localeId())}
            </p>
          </div>
        </Show>

        <Show when={readiness() && !primaryCoachOwns()}>
          <div class="mb-3 rounded-lg border border-border/60 px-2.5 py-2 text-[12px]" data-readiness>
            <div class="font-600">{t("mission.readiness", localeId())}</div>
            <p class="mt-1 text-muted-foreground">
              {t("mission.skillsLine", localeId()).replace("{ready}", String(readiness()!.skillReady)).replace("{total}", String(readiness()!.skillTotal))}
              {props.mastery
                ? ` · ${scaleProgressLabelCopy(
                    inferScaleRung({ completedMissionIds: props.mastery.completedCapsules }),
                    localeId(),
                  )}`
                : ""}
            </p>
            <p class="mt-1 text-[12px] text-muted-foreground/90">{t("readiness.disclaimer", localeId())}</p>
            <button
              type="button"
              class="cs-btn cs-btn--xs mt-1.5 w-full"
              data-readiness-support-faq
              onClick={() => {
                window.dispatchEvent(
                  new CustomEvent("cs:open-support", { detail: { topic: "progress" } }),
                );
              }}
            >
              {t("mission.readinessSupport", localeId())}
            </button>
          </div>
        </Show>

        <Show when={props.completedIds && !primaryCoachOwns()}>
          <div class="mb-3 rounded-lg border border-border/60 px-2.5 py-2 text-[12px]" data-distinct-mastery>
            <div class="font-600">{t("mission.distinctMastery", localeId())}</div>
            <p class="mt-1 text-muted-foreground" data-distinct-mastery-line>
              {(() => {
                const prog = distinctMasteryProgress(props.completedIds ?? []);
                return t("mission.distinctMasteryLine", localeId())
                  .replace("{done}", String(prog.done))
                  .replace("{total}", String(prog.total));
              })()}
            </p>
            <Show when={nextDistinctLab(props.completedIds ?? [], liveMission().id)}>
              {(nid) => (
                <p class="mt-1 text-[12px] text-sky-300/90" data-distinct-mastery-next>
                  {t("mission.distinctMasteryNext", localeId()).replace("{id}", nid())}
                </p>
              )}
            </Show>
            <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-black/40" aria-hidden="true">
              <div
                class="h-full rounded-full bg-sky-500/80"
                style={{
                  width: `${Math.min(
                    100,
                    Math.round(
                      (distinctMasteryProgress(props.completedIds ?? []).done /
                        Math.max(1, distinctMasteryProgress(props.completedIds ?? []).total)) *
                        100,
                    ),
                  )}%`,
                }}
              />
            </div>
          </div>
        </Show>

        <Show when={frontier() && !primaryCoachOwns()}>
          <div class="mb-3 rounded-lg border border-border/60 px-2.5 py-2 text-[12px]" data-ownership>
            <div class="font-600">{t("mission.ownership", localeId())}</div>
            <p class="mt-1 text-muted-foreground">
              {t("mission.ownedBorrowed", localeId()).replace("{owned}", String(frontier()!.owned)).replace("{total}", String(frontier()!.total)).replace("{borrowed}", String(frontier()!.borrowed))}
            </p>
            <button
              type="button"
              class="cs-btn cs-btn--xs mt-1.5 w-full"
              data-ownership-support-faq
              onClick={() => {
                window.dispatchEvent(
                  new CustomEvent("cs:open-support", { detail: { topic: "hierarchy" } }),
                );
              }}
            >
              {t("mission.ownershipSupport", localeId())}
            </button>
          </div>
        </Show>

        <Show when={liveMission().kind === "assessment" || liveMission().id.includes("quiz")}>
          <Suspense fallback={null}>
            <DeferredAssessmentPanel />
          </Suspense>
        </Show>

        <div class="mt-2" data-capsule-list>
          <div class="mb-1 text-[12px] font-700 uppercase tracking-wide text-muted-foreground">
            {t("mission.capsules", localeId())}
          </div>
          <ul class="space-y-1">
            <For each={primaryCoachOwns() ? missionList().filter((m) => m.id === liveMission().id || completed().has(m.id)).slice(0, 4) : missionList()}>
              {(m) => (
                <li>
                  <button
                    type="button"
                    class="flex w-full items-center justify-between gap-2 rounded-md border border-transparent px-2 py-1.5 text-left text-[12px] hover:border-border/70 hover:bg-muted/30"
                    classList={{
                      "border-primary/40 bg-primary/10": m.id === liveMission().id,
                    }}
                    onClick={() => props.onSelect?.(m)}
                  >
                    <span class="truncate font-medium">{missionCopy(m.id, localeId(), m).title}</span>
                    <span class="flex items-center gap-1">
                      <Show when={m.scaffold === "blueprint"}>
                        <span class="text-[12px] text-violet-300">{t("mission.staticBadge", localeId())}</span>
                      </Show>
                      <Show when={completed().has(m.id)}>
                        <span class="text-emerald-400">✓</span>
                      </Show>
                    </span>
                  </button>
                </li>
              )}
            </For>
          </ul>
        </div>
      </div>

      <div class="flex gap-2 border-t border-border/70 px-3 py-2">
        <Show when={!isBlueprint()}>
          <Button
            class="flex-1"
            disabled={!!liveMission().requirePrediction && !locked()}
            onClick={() => {
              const r = props.onCheck?.();
              if (r) {
                try {
                  setMissionCheckGate(r as MissionCheckLike);
                } catch {
                  /* */
                }
              }
            }}
          >
            {t("mission.testStructure", localeId())}
          </Button>
        </Show>
        <Show when={effectiveCheck()?.ok || bpResult()?.ok || completed().has(liveMission().id)}>
          <Button variant="soft" onClick={() => props.onNext?.()}>
            {t("mission.next", localeId())}
          </Button>
        </Show>
      </div>
    </div>
  );
}
