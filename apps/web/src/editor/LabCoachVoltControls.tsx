import { For } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { buildVoltageSnap, clsLabel, stepVoltage } from "../lib/voltageCoach";
import { nextVoltFamily, voltFamilyStatus } from "./labCoachMidModel";
import { labCoachVoltProbeLabel, labCoachVoltProbeNote } from "./labCoachTimingView";
import type { LabCoachMidPanelsProps } from "./LabCoachMidPanels";

export function LabCoachVoltControls(p: LabCoachMidPanelsProps) {
  const localeId = () => p.locale;
  return (
    <>
      <div class="mb-1 flex flex-wrap gap-0.5" data-volt-probes>
        <For each={p.voltSnap()!.probes}>
          {(probe) => (
            <button
              type="button"
              class="cs-chip cs-chip--xs"
              data-volt-probe-v={probe.v}
              onClick={() => {
                p.setVoltV(probe.v);
                p.status(
                  labCoachVoltProbeNote(
                    t("coach.voltageProbe", localeId()),
                    probe.v,
                    p.faceLiving(probe.note),
                  ),
                );
              }}
            >
              {labCoachVoltProbeLabel(probe.v, clsLabel(probe.cls))}
            </button>
          )}
        </For>
      </div>
      <p class="mb-1 opacity-80" data-volt-blurb>
        {p.faceLiving(p.voltSnap()!.blurb)}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs"
        data-volt-sweep
        onClick={() => {
          const n = stepVoltage(p.voltV());
          p.setVoltV(n);
          p.status(buildVoltageSnap({ family: p.voltFamily(), v: n, locale: localeId() }).clsLabel);
        }}
      >
        {t("coach.sweepVin", localeId())}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-volt-family-toggle
        onClick={() =>
          p.setVoltFamily((f) => {
            const n = nextVoltFamily(f);
            p.status(voltFamilyStatus(n));
            return n;
          })
        }
      >
        {t("coach.family", localeId())}
      </button>
    </>
  );
}
