import { For, Show, type JSX } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { buildDelaySnap, stepDelayTime } from "../lib/delayCoach";
import { delayFlipA } from "./labCoachMidModel";
import { labCoachDelayMark, labCoachPinLabel } from "./labCoachTimingView";
import type { LabCoachMidPanelsProps } from "./LabCoachMidPanels";

export function LabCoachDelayView(p: LabCoachMidPanelsProps): JSX.Element {
  const localeId = () => p.locale;
  return (
    <Show when={p.tab === "delay" && p.delaySnap()}>
      <div class="text-[12px]" data-delay-coach data-delay-phase={p.delaySnap()!.phase}>
        <div class="mb-0.5 font-650">
          {p.faceLiving(p.delaySnap()!.title)}
          <span class="cs-chip cs-chip--xs ml-1" data-delay-y>
            {labCoachPinLabel("Y", p.delaySnap()!.yNow)}
          </span>
          <span class="cs-chip cs-chip--xs ml-1" data-delay-phase-chip>
            {p.delaySnap()!.phase}
          </span>
        </div>
        <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[12px]" data-delay-params>
          <span class="cs-chip cs-chip--xs">{labCoachPinLabel("A", p.delaySnap()!.a)}</span>
          <span class="cs-chip cs-chip--xs" data-delay-t>
            {labCoachPinLabel("t", p.delaySnap()!.t)}
          </span>
          <span class="cs-chip cs-chip--xs" data-delay-tcd>
            {labCoachPinLabel("tcd", p.delaySnap()!.tcd)}
          </span>
          <span class="cs-chip cs-chip--xs" data-delay-tpd>
            {labCoachPinLabel("tpd", p.delaySnap()!.tpd)}
          </span>
        </div>
        <div class="mb-1 flex flex-wrap gap-1 text-[12px]" data-delay-timeline>
          <For each={p.delaySnap()!.timeline}>
            {(pt) => (
              <span class="cs-chip cs-chip--xs" data-delay-mark={pt.label}>
                {labCoachDelayMark(pt)}
              </span>
            )}
          </For>
        </div>
        <p class="mb-1 opacity-80" data-delay-blurb>
          {p.faceLiving(p.delaySnap()!.blurb)}
        </p>
        <button
          type="button"
          class="cs-btn cs-btn--xs"
          data-delay-flip
          onClick={() => {
            const flip = delayFlipA(p.delayA());
            p.setDelayA(flip.a);
            p.setDelayT(flip.t);
            p.status(flip.status);
          }}
        >
          {t("coach.flipA", localeId())}
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--xs ml-1"
          data-delay-step
          onClick={() => {
            const n = stepDelayTime(p.delayT(), p.delaySnap()!.tpd);
            p.setDelayT(n);
            p.status(buildDelaySnap({ a: p.delayA(), t: n, locale: localeId() }).blurb);
          }}
        >
          +t
        </button>
      </div>
    </Show>
  );
}
