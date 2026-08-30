import { Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import {
  labCoachPinLabel,
  labCoachSrIllegal,
  labCoachSrQLabel,
  labCoachSrQbLabel,
} from "./labCoachMutexSrView";
import type { LabCoachMutexSrPanelsProps } from "./LabCoachMutexSrPanels";

export function LabCoachSrLatchHeader(
  p: LabCoachMutexSrPanelsProps & {
    snap: {
      title: string;
      q: string | number;
      mode: string;
      qb: string | number;
      norLine: string;
      blurb: string;
    };
  },
) {
  const localeId = () => p.locale;
  return (
    <>
      <div class="mb-0.5 font-650">
        {p.faceLiving(p.snap.title)}
        <span class="cs-chip cs-chip--xs ml-1" data-sr-q>
          {labCoachSrQLabel(p.snap.q)}
        </span>
        <span class="cs-chip cs-chip--xs ml-1" data-sr-mode>
          {p.snap.mode}
        </span>
        <Show when={labCoachSrIllegal(p.snap.mode)}>
          <span class="cs-chip cs-chip--xs ml-1" data-sr-illegal>
            {t("coach.illegal11", localeId())}
          </span>
        </Show>
      </div>
      <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[12px]" data-sr-pins>
        <span class="cs-chip cs-chip--xs">{labCoachPinLabel("S", p.srS())}</span>
        <span class="cs-chip cs-chip--xs">{labCoachPinLabel("R", p.srR())}</span>
        <span class="cs-chip cs-chip--xs" data-sr-qb>
          {labCoachSrQbLabel(p.snap.qb)}
        </span>
      </div>
      <p class="mb-0.5 font-mono text-[12px]" data-sr-nor>
        {p.snap.norLine}
      </p>
      <p class="mb-1 opacity-80" data-sr-blurb>
        {p.faceLiving(p.snap.blurb)}
      </p>
    </>
  );
}
