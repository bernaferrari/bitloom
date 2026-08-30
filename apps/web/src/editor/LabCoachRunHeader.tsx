import { Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { expectPassLabel, runModeLabel } from "./labCoachPathRunModel";
import { cpiLabel, runArmedAttr } from "./labCoachPathFrontModel";
import type { LabCoachPathRunPanelsProps } from "./LabCoachPathRunPanels";

export function LabCoachRunHeader(p: LabCoachPathRunPanelsProps) {
  const localeId = () => p.locale;
  const snap = () => p.runSnap()!;
  return (
    <>
      <p class="mb-1 text-[12px] text-sky-100/90" data-run-rule>
        {t("core.runTip", localeId())}
      </p>
      <div class="mb-0.5 font-650">
        {t("coach.sec.core", localeId())} · {p.faceLiving(snap().title)}
        <span class="cs-chip cs-chip--xs ml-1" data-run-mode>
          {runModeLabel(snap().mode, localeId())}
        </span>
        <Show when={snap().expectOk !== null}>
          <span class="cs-chip cs-chip--xs ml-1" data-run-expect>
            {p.faceLiving(expectPassLabel(!!snap().expectOk))}
          </span>
        </Show>
      </div>
      <pre
        class="mb-1 max-h-20 overflow-auto rounded bg-black/30 p-1 font-mono text-[12px] leading-snug"
        data-run-source
      >
        {snap().source}
      </pre>
      <Show when={snap().result}>
        <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[12px]" data-run-stats>
          <span class="cs-chip cs-chip--xs" data-run-insts>
            {t("coach.runInst", localeId())} {snap().result!.instructions}
          </span>
          <span class="cs-chip cs-chip--xs" data-run-cyc>
            {t("coach.runCyc", localeId())} {snap().result!.cycles}
          </span>
          <span class="cs-chip cs-chip--xs" data-run-cpi>
            {cpiLabel(snap().result!.cpi)}
          </span>
          <Show when={snap().result!.stalls}>
            <span class="cs-chip cs-chip--xs" data-run-stalls>
              {t("coach.runStall", localeId())} {snap().result!.stalls}
            </span>
          </Show>
        </div>
      </Show>
      <p class="mb-0.5 font-mono text-[12px]" data-run-expect-line>
        {p.faceLiving(snap().expectLine)}
      </p>
      <p class="mb-0.5 opacity-80" data-run-blurb>
        {p.faceLiving(snap().blurb)}
      </p>
      <p class="mb-1 text-[12px] text-sky-100/90" data-run-takeaway>
        {p.faceLiving(snap().takeaway)}
      </p>
    </>
  );
}

export { runArmedAttr };
