import { For, Show } from "solid-js";
import { coachToastCopy } from "../lib/coachToastCopy";
import { t, type LocaleId } from "../lib/i18n";
import { ONBOARD_STEPS, type OnboardState } from "../lib/onboardingChecklist";
import { onboardStepCopy } from "../lib/onboardCopy";

export type FreePlayRailProps = {
  locale: LocaleId;
  spineComplete: boolean;
  firstLightComplete: boolean;
  onOpenSupport: () => void;
  onStartFirstLight: () => void;
  onContinueBasics: () => void;
  onOpenElective: () => void;
  onOpenArchitecture: () => void;
  onOpenResearch: () => void;
  onReplayFirstLight: () => void;
};

export function FreePlayRail(props: FreePlayRailProps) {
  return (
    <div class="flex h-full min-h-0 flex-col" data-free-play-rail="1">
      <div class="mb-1 text-[12px] font-700 uppercase tracking-[0.08em] text-muted-foreground">
        {t("rail.freePlay", props.locale)}
      </div>
      <div class="text-[15px] font-650 tracking-normal" data-free-play-title>
        {coachToastCopy(
          props.spineComplete ? "Spine cleared — sandbox open" : "Blank board",
          props.locale,
        )}
      </div>
      <p class="mt-2 text-[12px] leading-relaxed text-muted-foreground" data-free-play-blurb>
        {coachToastCopy(
          props.spineComplete
            ? "Build machines freely, open electives, or re-run any lab. Mission rail is optional now."
            : "Build anything. When you want the MIT-style loop, start Gate-1 with First light.",
          props.locale,
        )}
      </p>
      <div
        class="mt-2 rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1.5 text-[12px] leading-snug"
        data-free-play-tip
      >
        <div class="font-650 opacity-90" data-free-play-tip-goal>
          {t("rail.freePlayTip", props.locale)}
        </div>
        <div class="opacity-85" data-free-play-tip-blurb>
          {t("freePlay.tipBlurb", props.locale)}
        </div>
        <Show when={props.spineComplete}>
          <div class="mt-1 font-650 opacity-90" data-free-play-gate2-tip>
            {t("rail.gate2Tip", props.locale)}
          </div>
          <div class="opacity-85" data-free-play-gate2-blurb>
            {t("rail.freePlayGate2", props.locale)}
          </div>
          <div class="mt-0.5 opacity-85" data-free-play-gate2-elective>
            {t("living.gate2Elective", props.locale)}
          </div>
        </Show>
        <button
          type="button"
          class="cs-btn cs-btn--xs mt-1 w-full"
          data-free-play-tip-support-faq
          onClick={props.onOpenSupport}
        >
          {t("freePlay.tipSupport", props.locale)}
        </button>
      </div>
      <Show
        when={props.spineComplete}
        fallback={
          <>
            <button
              type="button"
              class="cs-btn mt-4 w-full"
              data-free-play-start-cert
              onClick={props.onStartFirstLight}
            >
              {t("rail.startFirstLight", props.locale)}
            </button>
            <Show
              when={props.firstLightComplete}
              fallback={
                <p class="mt-3 text-[12px] leading-snug text-muted-foreground" data-free-play-hint>
                  {t("studio.sandboxFirstLightHint", props.locale)} before free-building machines.
                </p>
              }
            >
              <button
                type="button"
                class="cs-btn cs-btn--sm mt-2 w-full"
                data-free-play-browse
                onClick={props.onContinueBasics}
              >
                {t("rail.continueBothAgree", props.locale)}
              </button>
            </Show>
          </>
        }
      >
        <div
          class="mt-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-2.5"
          data-free-play-sandbox
        >
          <div class="text-[12px] font-700 uppercase tracking-[0.08em] text-emerald-200/90">
            {t("rail.spineComplete", props.locale)}
          </div>
          <p class="mt-1 text-[12px] leading-snug text-muted-foreground">
            {t("share.sandboxMode", props.locale)}
          </p>
        </div>
        <button
          type="button"
          class="cs-btn mt-3 w-full"
          data-free-play-elective
          onClick={props.onOpenElective}
        >
          {t("rail.openElectiveRing", props.locale)}
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--sm mt-2 w-full"
          data-free-play-arch
          onClick={props.onOpenArchitecture}
        >
          {t("arch.title", props.locale)}
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--sm mt-2 w-full"
          data-free-play-tree
          onClick={props.onOpenResearch}
        >
          {t("research.title", props.locale)}
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--sm mt-2 w-full"
          data-free-play-replay
          onClick={props.onReplayFirstLight}
        >
          {t("rail.replayFirstLight", props.locale)}
        </button>
        <p class="mt-3 text-[12px] leading-snug text-muted-foreground" data-free-play-hint>
          {t("studio.freePlayHint", props.locale)}
        </p>
      </Show>
    </div>
  );
}

export type FirstSessionGuidanceProps = {
  locale: LocaleId;
  visible: boolean;
  tourStep: number;
  onboard: OnboardState;
  onTourStepChange: (step: number) => void;
  onDismissOnboarding: () => void;
  onOpenSupport: () => void;
};

export function FirstSessionGuidance(props: FirstSessionGuidanceProps) {
  const tourCopy = () =>
    [
      "Mission rail holds your brief — predict Y before you test.",
      "Place parts or use the seed skeleton on the Living Device board.",
      "Hit Test structure — green rows mean the bridge holds.",
      "Clear a Living Device beat, then Advance to the next capsule.",
    ][props.tourStep] ?? "";
  return (
    <Show when={props.visible}>
      <Show when={props.tourStep >= 0 && props.tourStep < 4}>
        <div
          class="mb-2 rounded-lg border border-sky-500/35 bg-sky-500/10 px-2.5 py-2"
          data-guided-tour
        >
          <div class="flex items-start justify-between gap-2">
            <div>
              <div class="text-[12px] font-700 uppercase tracking-wide text-sky-200">
                {t("rail.firstSession", props.locale)}
              </div>
              <p class="mt-0.5 text-[12px] text-sky-50/95">
                {coachToastCopy(tourCopy(), props.locale)}
              </p>
            </div>
            <div class="flex shrink-0 flex-col gap-1">
              <button
                type="button"
                class="cs-btn cs-btn--sm"
                data-tour-next
                onClick={() => props.onTourStepChange(Math.min(4, props.tourStep + 1))}
              >
                {props.tourStep >= 3 ? t("tour.done", props.locale) : t("tour.next", props.locale)}
              </button>
              <button
                type="button"
                class="text-[12px] text-muted-foreground underline"
                data-tour-skip
                onClick={() => props.onTourStepChange(4)}
              >
                {t("tour.skip", props.locale)}
              </button>
            </div>
          </div>
        </div>
      </Show>
      <div
        class="mb-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-2"
        data-onboard-checklist
      >
        <div class="flex items-center justify-between gap-2">
          <div class="text-[12px] font-700 uppercase tracking-wide text-emerald-200/90">
            {t("coach.firstHour", props.locale)}
          </div>
          <button
            type="button"
            class="text-[12px] text-muted-foreground underline"
            data-onboard-hide
            onClick={props.onDismissOnboarding}
          >
            {t("onboard.hide", props.locale)}
          </button>
        </div>
        <ul class="mt-1.5 space-y-1">
          <For each={ONBOARD_STEPS}>
            {(step) => (
              <li
                class="flex items-start gap-1.5 text-[12px]"
                classList={{ "opacity-45": props.onboard.done.includes(step.id) }}
              >
                <span class="mt-0.5 w-3 shrink-0 text-center text-[12px]">
                  {props.onboard.done.includes(step.id) ? "✓" : "·"}
                </span>
                <span>
                  <span class="font-600">{onboardStepCopy(step.id, props.locale, step).title}</span>
                  <span class="block text-[12px] text-muted-foreground">
                    {onboardStepCopy(step.id, props.locale, step).blurb}
                  </span>
                </span>
              </li>
            )}
          </For>
        </ul>
        <div
          class="mt-2 rounded border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-[12px] leading-snug"
          data-onboard-tip
        >
          <div class="font-650 opacity-90" data-onboard-tip-goal>
            {t("home.welcomeTipGoal", props.locale)}
          </div>
          <div class="opacity-85" data-onboard-tip-blurb>
            {t("home.welcomeTipBlurb", props.locale)}
          </div>
          <button
            type="button"
            class="cs-btn cs-btn--xs mt-1 w-full"
            data-onboard-tip-support-faq
            onClick={props.onOpenSupport}
          >
            {t("onboard.tipSupport", props.locale)}
          </button>
        </div>
      </div>
    </Show>
  );
}
