import { For, type JSX } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { nextLegalPhase, toggleLamp } from "../lib/mutexCoach";
import {
  labCoachMutexLegalNote,
  labCoachMutexMultiNote,
  MUTEX_LAMP_KEYS,
} from "./labCoachSeqMemView";
import { lampChip, lampOnClass, lampToggleLabel, multiHotLamps } from "./labCoachMutexTrafficModel";
import type { LabCoachMutexTrafficPanelsProps } from "./LabCoachMutexTrafficPanels";

export function LabCoachMutexLampsView(p: LabCoachMutexTrafficPanelsProps): JSX.Element {
  const localeId = () => p.locale;
  return (
    <>
      <div class="mb-0.5 flex flex-wrap gap-1" data-mutex-lamps>
        <For each={MUTEX_LAMP_KEYS}>
          {(k) => (
            <span class={lampOnClass(!!p.mutexLamps()[k])} data-mutex-lamp-state={k}>
              {lampChip(k, p.mutexLamps()[k])}
            </span>
          )}
        </For>
      </div>
      <p class="mb-0.5 font-mono text-[12px]" data-mutex-bool>
        {p.faceLiving(p.mutexSnap()!.boolLine)}
      </p>
      <p class="mb-1 opacity-80" data-mutex-blurb>
        {p.faceLiving(p.mutexSnap()!.blurb)}
      </p>
      <For each={MUTEX_LAMP_KEYS}>
        {(k) => (
          <button
            type="button"
            class="cs-btn cs-btn--xs mr-1"
            data-mutex-lamp={k}
            onClick={() => p.setMutexLamps(toggleLamp(p.mutexLamps(), k))}
          >
            {lampToggleLabel(t("coach.mutex.toggle", localeId()), k)}
          </button>
        )}
      </For>
      <button
        type="button"
        class="cs-btn cs-btn--xs"
        data-mutex-legal
        onClick={() => {
          p.setMutexLamps(nextLegalPhase(p.mutexLamps()));
          p.status(labCoachMutexLegalNote());
        }}
      >
        {t("coach.legalWalk", localeId())}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-mutex-multi
        onClick={() => {
          p.setMutexLamps(multiHotLamps());
          p.status(labCoachMutexMultiNote());
        }}
      >
        {t("coach.forceMulti", localeId())}
      </button>
    </>
  );
}
