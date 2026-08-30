import { Show, type JSX } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { forceMetaSample, metaPhaseLabel, stepMetaClock, toggleAsync } from "../lib/metaCoach";
import { labCoachBoolBit, labCoachPinLabel } from "./labCoachLogicView";
import type { LabCoachMidPanelsProps } from "./LabCoachMidPanels";

export function LabCoachMetaView(p: LabCoachMidPanelsProps): JSX.Element {
  const localeId = () => p.locale;
  return (
    <Show when={p.tab === "meta" && p.metaSnap()}>
      <div class="text-[12px]" data-meta-coach data-meta-phase={p.metaSnap()!.phase}>
        <div class="mb-0.5 font-650">
          {t("coach.twoFlopSync", localeId())}
          <span class="cs-chip cs-chip--xs ml-1" data-meta-phase-chip>
            {metaPhaseLabel(p.metaSnap()!.phase, localeId())}
          </span>
        </div>
        <div class="mb-1 flex flex-wrap gap-1 font-mono text-[12px]" data-meta-chain>
          <span class="cs-chip cs-chip--xs">
            {labCoachPinLabel("async", labCoachBoolBit(!!p.metaSnap()!.asyncIn))}
          </span>
          <span class="cs-chip cs-chip--xs" data-meta-ff1>
            {labCoachPinLabel("FF1", p.metaSnap()!.ff1)}
          </span>
          <span class="cs-chip cs-chip--xs" data-meta-ff2>
            {labCoachPinLabel("FF2", p.metaSnap()!.ff2)}
          </span>
          <span class="cs-chip cs-chip--xs" data-meta-safe>
            {labCoachPinLabel("out", p.metaSnap()!.safeOut)}
          </span>
        </div>
        <p class="mb-0.5 opacity-80" data-meta-blurb>
          {p.faceLiving(p.metaSnap()!.blurb)}
        </p>
        <p class="mb-1 text-[12px] text-sky-100/90" data-meta-why>
          {p.faceLiving(p.metaSnap()!.whyTwo)}
        </p>
        <div class="mb-1 font-mono text-[12px] opacity-70" data-meta-stats>
          {t("coach.chip.beats", localeId())} {p.metaSnap()!.beats} ·{" "}
          {t("coach.chip.metaEvents", localeId())} {p.metaSnap()!.metaEvents}
        </div>
        <button
          type="button"
          class="cs-btn cs-btn--xs"
          data-meta-async
          onClick={() => p.setMetaState(toggleAsync(p.metaState()))}
        >
          {t("coach.toggleAsync", localeId())}
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--xs ml-1"
          data-meta-clock
          onClick={() => p.setMetaState(stepMetaClock(p.metaState()))}
        >
          {t("coach.clock", localeId())}
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--xs ml-1"
          data-meta-force
          onClick={() => p.setMetaState(forceMetaSample(p.metaState()))}
        >
          {t("coach.forceSample", localeId())}
        </button>
      </div>
    </Show>
  );
}
