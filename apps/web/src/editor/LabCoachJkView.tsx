import { Show, type JSX } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { jkNext } from "../lib/srCoach";
import { labCoachJkArmNote } from "./labCoachSeqMemView";
import {
  labCoachJkArmPins,
  labCoachJkQPlus,
  labCoachPinLabel,
  labCoachToggleBit,
} from "./labCoachMutexSrView";
import type { LabCoachMutexSrPanelsProps } from "./LabCoachMutexSrPanels";

export function LabCoachJkView(p: LabCoachMutexSrPanelsProps): JSX.Element {
  const localeId = () => p.locale;
  return (
    <Show when={p.jkSnap()}>
      {(snap) => (
        <>
          <div class="mb-0.5 font-650">
            {p.faceLiving(snap().title)}
            <span class="cs-chip cs-chip--xs ml-1" data-jk-q>
              {labCoachPinLabel("Q", p.jkQ())}
            </span>
            <span class="cs-chip cs-chip--xs ml-1" data-jk-action>
              {snap().action}
            </span>
            <span class="cs-chip cs-chip--xs ml-1" data-jk-next>
              {labCoachJkQPlus(snap().qNext)}
            </span>
          </div>
          <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[12px]" data-jk-pins>
            <span class="cs-chip cs-chip--xs">{labCoachPinLabel("J", p.jkJ())}</span>
            <span class="cs-chip cs-chip--xs">{labCoachPinLabel("K", p.jkK())}</span>
            <span class="cs-chip cs-chip--xs" data-jk-d>
              {labCoachPinLabel("D", snap().d)}
            </span>
          </div>
          <p class="mb-1 opacity-80" data-jk-blurb>
            {p.faceLiving(snap().blurb)}
          </p>
          <button
            type="button"
            class="cs-btn cs-btn--xs"
            data-jk-edge
            onClick={() => {
              const n = jkNext(p.jkJ(), p.jkK(), p.jkQ());
              p.setJkQ(n.qNext);
              p.status(n.action);
            }}
          >
            {t("coach.posedge", localeId())}
          </button>
          <button
            type="button"
            class="cs-btn cs-btn--xs ml-1"
            data-jk-j
            onClick={() => p.setJkJ((v) => labCoachToggleBit(v))}
          >
            {labCoachPinLabel("J", p.jkJ())}
          </button>
          <button
            type="button"
            class="cs-btn cs-btn--xs ml-1"
            data-jk-k
            onClick={() => p.setJkK((v) => labCoachToggleBit(v))}
          >
            {labCoachPinLabel("K", p.jkK())}
          </button>
          <button
            type="button"
            class="cs-btn cs-btn--xs ml-1"
            data-jk-toggle
            onClick={() => {
              const pins = labCoachJkArmPins();
              p.setJkJ(pins.j);
              p.setJkK(pins.k);
              p.status(labCoachJkArmNote());
            }}
          >
            {t("coach.jkEq1", localeId())}
          </button>
        </>
      )}
    </Show>
  );
}
