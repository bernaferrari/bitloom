import { For } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { buildDatapathSnap, nextDpInst } from "../lib/datapathCoach";
import { DP_BLOCKS, dpBlockOn } from "./labCoachPathRunModel";
import { dpActiveAttr } from "./labCoachPathBackModel";
import type { LabCoachPathRunPanelsProps } from "./LabCoachPathRunPanels";

export function LabCoachDpView(p: LabCoachPathRunPanelsProps) {
  const localeId = () => p.locale;
  const snap = () => p.dpSnap()!;
  return (
    <div class="text-[12px]" data-datapath-coach data-dp-inst={snap().inst}>
      <div class="mb-0.5 font-650">
        {t("coach.sec.datapath", localeId())} · {p.faceLiving(snap().title)}
        <span class="cs-chip cs-chip--xs ml-1 font-mono" data-dp-asm>
          {snap().asm}
        </span>
      </div>
      <div class="mb-1 flex flex-wrap gap-0.5" data-dp-blocks>
        <For each={DP_BLOCKS}>
          {(b) => (
            <span
              class={`cs-chip cs-chip--xs ${dpBlockOn(snap().active, b) ? "cs-chip--on" : "opacity-40"}`}
              data-dp-block={b}
              data-dp-active={dpActiveAttr(dpBlockOn(snap().active, b))}
            >
              {b}
            </span>
          )}
        </For>
      </div>
      <p class="mb-0.5 font-mono text-[12px]" data-dp-path>
        {p.faceLiving(snap().pathLine)}
      </p>
      <p class="mb-0.5 font-mono text-[12px] opacity-80" data-dp-ctrl>
        {p.faceLiving(snap().ctrlLine)}
      </p>
      <p class="mb-0.5 opacity-80" data-dp-blurb>
        {p.faceLiving(snap().blurb)}
      </p>
      <p class="mb-1 text-[12px] text-sky-100/90" data-dp-takeaway>
        {p.faceLiving(snap().takeaway)}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs"
        data-dp-next
        onClick={() => {
          const n = nextDpInst(p.dpInst());
          p.setDpInst(n);
          p.status(buildDatapathSnap(n).takeaway);
        }}
      >
        {t("coach.nextInst", localeId())}
      </button>
    </div>
  );
}
