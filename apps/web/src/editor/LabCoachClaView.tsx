import { For, Show, type JSX } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { toggleClaBit } from "../lib/claCoach";
import { labCoachClaBitLabel, labCoachClaDepth, labCoachPinLabel } from "./labCoachTimingView";
import type { LabCoachMidPanelsProps } from "./LabCoachMidPanels";

export function LabCoachClaView(p: LabCoachMidPanelsProps): JSX.Element {
  const localeId = () => p.locale;
  return (
    <Show when={p.tab === "cla" && p.claSnap()}>
      <div class="text-[12px]" data-cla-coach>
        <div class="mb-0.5 font-650">
          {p.faceLiving(p.claSnap()!.title)}
          <span class="cs-chip cs-chip--xs ml-1" data-cla-sum>
            {t("coach.chip.sum", localeId())} {p.claSnap()!.sumValue}
          </span>
        </div>
        <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[12px]" data-cla-depth>
          <span class="cs-chip cs-chip--xs">
            {t("coach.chip.rippleHops", localeId())} {p.claSnap()!.rippleDepth}
          </span>
          <span class="cs-chip cs-chip--xs" data-cla-cla-depth>
            {labCoachClaDepth(p.claSnap()!.claDepth)}
          </span>
          <span class="cs-chip cs-chip--xs" data-cla-group-g>
            {labCoachPinLabel("G", p.claSnap()!.groupG)}
          </span>
          <span class="cs-chip cs-chip--xs" data-cla-group-p>
            {labCoachPinLabel("P", p.claSnap()!.groupP)}
          </span>
        </div>
        <div class="mb-0.5 font-mono text-[12px]" data-cla-gp-line>
          {p.faceLiving(p.claSnap()!.gpLine)}
        </div>
        <div class="mb-1 grid grid-cols-4 gap-0.5 font-mono text-[12px]" data-cla-bits>
          <For each={p.claSnap()!.bits}>
            {(b) => (
              <span class="cs-chip cs-chip--xs" data-cla-bit={b.i}>
                {labCoachClaBitLabel(b)}
              </span>
            )}
          </For>
        </div>
        <p class="mb-1 opacity-80" data-cla-blurb>
          {p.faceLiving(p.claSnap()!.blurb)}
        </p>
        <button
          type="button"
          class="cs-btn cs-btn--xs"
          data-cla-a0
          onClick={() => p.setClaA(toggleClaBit(p.claA(), 0))}
        >
          {t("coach.toggleA0", localeId())}
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--xs ml-1"
          data-cla-b0
          onClick={() => p.setClaB(toggleClaBit(p.claB(), 0))}
        >
          {t("coach.toggleB0", localeId())}
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--xs ml-1"
          data-cla-a1
          onClick={() => p.setClaA(toggleClaBit(p.claA(), 1))}
        >
          A1
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--xs ml-1"
          data-cla-b1
          onClick={() => p.setClaB(toggleClaBit(p.claB(), 1))}
        >
          B1
        </button>
      </div>
    </Show>
  );
}
