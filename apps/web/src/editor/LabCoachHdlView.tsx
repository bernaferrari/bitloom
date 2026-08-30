import { For } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { buildHdlSnap, nextHdlCase } from "../lib/hdlCoach";
import type { LabCoachPathRunPanelsProps } from "./LabCoachPathRunPanels";

export function LabCoachHdlView(p: LabCoachPathRunPanelsProps) {
  const localeId = () => p.locale;
  const snap = () => p.hdlSnap()!;
  return (
    <div class="text-[12px]" data-hdl-coach data-hdl-case={snap().caseId}>
      <div class="mb-0.5 font-650">
        {t("coach.sec.hdl", localeId())} · {p.faceLiving(snap().title)}
        <span class="cs-chip cs-chip--xs ml-1" data-hdl-pins>
          {p.faceLiving(snap().pinLine)}
        </span>
      </div>
      <pre
        class="mb-1 max-h-24 overflow-auto rounded bg-black/30 p-1 font-mono text-[12px] leading-snug"
        data-hdl-source
      >
        {snap().source}
      </pre>
      <div class="mb-1 flex flex-wrap gap-1" data-hdl-port-list>
        <For each={snap().inputs}>
          {(pin) => (
            <span class="cs-chip cs-chip--xs" data-hdl-in={pin}>
              {t("coach.chip.in", localeId())} {pin}
            </span>
          )}
        </For>
        <For each={snap().outputs}>
          {(pin) => (
            <span class="cs-chip cs-chip--xs" data-hdl-out={pin}>
              {t("coach.chip.out", localeId())} {pin}
            </span>
          )}
        </For>
      </div>
      <p class="mb-0.5 opacity-80" data-hdl-blurb>
        {p.faceLiving(snap().blurb)}
      </p>
      <p class="mb-1 text-[12px] text-sky-100/90" data-hdl-takeaway>
        {p.faceLiving(snap().takeaway)}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs"
        data-hdl-next
        onClick={() => {
          const n = nextHdlCase(p.hdlCase());
          p.setHdlCase(n);
          p.status(buildHdlSnap(n).takeaway);
        }}
      >
        {t("coach.nextCase", localeId())}
      </button>
    </div>
  );
}
