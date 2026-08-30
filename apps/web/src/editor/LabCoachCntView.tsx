import { For } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { buildCounterSnap } from "../lib/counterCoach";
import { counterMask, counterNext } from "./labCoachPathRunModel";
import { bitChip, counterResetNote, counterWrapNote } from "./labCoachPathBackModel";
import type { LabCoachPathRunPanelsProps } from "./LabCoachPathRunPanels";

export function LabCoachCntView(p: LabCoachPathRunPanelsProps) {
  const localeId = () => p.locale;
  const snap = () => p.cntSnap()!;
  return (
    <div class="text-[12px]" data-counter-coach data-counter-width={snap().width}>
      <div class="mb-0.5 font-650">
        {p.faceLiving(snap().title)}
        <span class="cs-chip cs-chip--xs ml-1" data-counter-q>
          Q={snap().bits}
        </span>
        <span class="cs-chip cs-chip--xs ml-1" data-counter-next>
          →{snap().nextBits}
        </span>
      </div>
      <div class="mb-0.5 flex flex-wrap gap-0.5 font-mono text-[12px]" data-counter-bits>
        <For each={snap().bits.split("")}>
          {(b, i) => (
            <span class="cs-chip cs-chip--xs" data-counter-bit={i()}>
              {bitChip("b", i(), b)}
            </span>
          )}
        </For>
      </div>
      <p class="mb-0.5 font-mono text-[12px]" data-counter-formula>
        {p.faceLiving(snap().formula)}
      </p>
      <p class="mb-1 opacity-80" data-counter-blurb>
        {p.faceLiving(snap().blurb)}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs"
        data-counter-clock
        onClick={() => {
          const nq = counterNext(p.cntQ(), p.cntWidth());
          p.setCntQ(nq);
          p.status(
            t("coach.counterSnap", localeId()).replace(
              "{bits}",
              buildCounterSnap({ width: p.cntWidth(), q: nq, locale: localeId() }).bits,
            ),
          );
        }}
      >
        {t("coach.posedgePlus1", localeId())}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-counter-reset
        onClick={() => {
          p.setCntQ(0);
          p.status(counterResetNote());
        }}
      >
        {t("coach.reset0", localeId())}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-counter-wrap-demo
        onClick={() => {
          p.setCntQ(counterMask(p.cntWidth()));
          p.status(counterWrapNote());
        }}
      >
        {t("coach.armWrap", localeId())}
      </button>
    </div>
  );
}
