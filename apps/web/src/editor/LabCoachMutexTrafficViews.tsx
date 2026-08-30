import { Show, type JSX } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { labCoachMutexBugLabel } from "./labCoachSeqMemView";
import {
  lampChip,
  mutexBugVisible,
  showMutexCoach,
  showTrafficMutex,
} from "./labCoachMutexTrafficModel";
import type { LabCoachMutexTrafficPanelsProps } from "./LabCoachMutexTrafficPanels";
import { LabCoachMutexLampsView } from "./LabCoachMutexLampsView";
import { LabCoachTrafficPhaseView } from "./LabCoachTrafficPhaseView";

export function LabCoachMutexTrafficViews(p: LabCoachMutexTrafficPanelsProps): JSX.Element {
  const localeId = () => p.locale;
  return (
    <>
      <Show when={showMutexCoach(p.tab, p.mutexSnap())}>
        <div
          class="text-[12px]"
          data-mutex-coach
          data-mutex-kind={p.mutexSnap()!.kind}
          data-mutex-safe={p.mutexSnap()!.safe}
        >
          <div class="mb-0.5 font-650">
            {p.faceLiving(p.mutexSnap()!.title)}
            <span class="cs-chip cs-chip--xs ml-1" data-mutex-safe-chip>
              {lampChip("SAFE", p.mutexSnap()!.safe)}
            </span>
            <span class="cs-chip cs-chip--xs ml-1" data-mutex-pop>
              {t("coach.chip.pop", localeId())} {p.mutexSnap()!.popcount}
            </span>
            <Show when={mutexBugVisible(p.mutexSnap()!.kind)}>
              <span class="cs-chip cs-chip--xs ml-1" data-mutex-bug>
                {labCoachMutexBugLabel()}
              </span>
            </Show>
          </div>
          <Show
            when={showTrafficMutex(p.isTrafficMutex(), p.trafficSnap())}
            fallback={<LabCoachMutexLampsView {...p} />}
          >
            <LabCoachTrafficPhaseView {...p} />
          </Show>
        </div>
      </Show>
    </>
  );
}
