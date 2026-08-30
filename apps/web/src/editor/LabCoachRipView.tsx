import { For } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { hexNibble, rippleNextA, rippleNextB } from "./labCoachPathRunModel";
import { bitChip, rippleMaxNote } from "./labCoachPathBackModel";
import type { LabCoachPathRunPanelsProps } from "./LabCoachPathRunPanels";

export function LabCoachRipView(p: LabCoachPathRunPanelsProps) {
  const localeId = () => p.locale;
  const snap = () => p.ripSnap()!;
  return (
    <div class="text-[12px]" data-ripple-coach data-ripple-demo data-ripple-depth={snap().depth}>
      <div class="mb-0.5 font-650">
        {p.faceLiving(snap().title)}
        <span class="cs-chip cs-chip--xs ml-1" data-ripple-sum>
          {p.faceLiving(snap().formula)}
        </span>
        <span class="cs-chip cs-chip--xs ml-1" data-ripple-depth-chip>
          {t("coach.chip.depth", localeId())} {snap().depth}
        </span>
      </div>
      <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[12px]" data-ripple-carries>
        <For each={snap().carries}>
          {(c, i) => (
            <span class="cs-chip cs-chip--xs" data-ripple-c={i()}>
              {bitChip("c", i(), String(c))}
            </span>
          )}
        </For>
      </div>
      <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[12px]" data-ripple-bits>
        <For each={snap().bitSums}>
          {(s, i) => (
            <span class="cs-chip cs-chip--xs" data-ripple-s={i()}>
              {bitChip("s", i(), String(s))}
            </span>
          )}
        </For>
      </div>
      <p class="mb-1 opacity-80" data-ripple-blurb>
        {p.faceLiving(snap().blurb)}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs"
        data-ripple-a
        onClick={() => p.setRipA((v) => rippleNextA(v))}
      >
        A=0x{hexNibble(p.ripA())}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-ripple-b
        onClick={() => p.setRipB((v) => rippleNextB(v))}
      >
        B=0x{hexNibble(p.ripB())}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-ripple-max
        onClick={() => {
          p.setRipA(15);
          p.setRipB(15);
          p.status(rippleMaxNote());
        }}
      >
        A=B=F
      </button>
    </div>
  );
}
