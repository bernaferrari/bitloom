import { For } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { buildCmosSnap, nextVin, vinSteps } from "../lib/cmosCoach";
import { labCoachChipOn, labCoachVinSelected } from "./labCoachEarlyView";
import type { LabCoachEarlyPanelsProps } from "./LabCoachEarlyPanels";

export function LabCoachCmosControls(p: LabCoachEarlyPanelsProps) {
  const localeId = () => p.locale;
  return (
    <>
      <div class="mb-1 flex flex-wrap gap-0.5" data-cmos-vin-steps>
        <For each={vinSteps()}>
          {(v) => (
            <button
              type="button"
              class={labCoachChipOn(labCoachVinSelected(p.cmosVin(), v))}
              data-cmos-vin-preset={v}
              onClick={() => {
                p.setCmosVin(v);
                p.status(buildCmosSnap(v).blurb);
              }}
            >
              {v}
            </button>
          )}
        </For>
      </div>
      <p class="mb-1 opacity-80" data-cmos-blurb>
        {p.faceLiving(p.cmosSnap()!.blurb)}
      </p>
      <p class="mb-1 text-xs text-muted-foreground" data-cmos-rule>
        {t("cmos.forgeTip", localeId())}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs"
        data-cmos-vin-step
        onClick={() => {
          const n = nextVin(p.cmosVin());
          p.setCmosVin(n);
          p.status(buildCmosSnap(n).path);
        }}
      >
        {t("coach.stepVin", localeId())}
      </button>
    </>
  );
}
