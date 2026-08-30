import { Show, type JSX } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { nextTrafficQ } from "../lib/mutexCoach";
import { labCoachTrafficNextNote } from "./labCoachSeqMemView";
import { lampChip, trafficPhaseLine } from "./labCoachMutexTrafficModel";
import type { LabCoachMutexTrafficPanelsProps } from "./LabCoachMutexTrafficPanels";

export function LabCoachTrafficPhaseView(p: LabCoachMutexTrafficPanelsProps): JSX.Element {
  return (
    <>
      <Show when={p.trafficSnap()}>
        {(ts) => (
          <>
            <div class="mb-0.5 font-mono text-[12px]" data-traffic-phase>
              {trafficPhaseLine(ts().phaseLabel, ts().q1, ts().q0)}
            </div>
            <p class="mb-0.5 font-mono text-[12px]" data-traffic-decode>
              {ts().decodeLine}
            </p>
          </>
        )}
      </Show>
      <div class="mb-1 flex flex-wrap gap-1" data-traffic-lamps>
        <span class="cs-chip cs-chip--xs">{lampChip("G", p.mutexSnap()!.lamps.g)}</span>
        <span class="cs-chip cs-chip--xs">{lampChip("Y", p.mutexSnap()!.lamps.y)}</span>
        <span class="cs-chip cs-chip--xs">{lampChip("R", p.mutexSnap()!.lamps.r)}</span>
      </div>
      <p class="mb-1 opacity-80" data-mutex-blurb>
        {p.faceLiving(p.mutexSnap()!.blurb)}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs"
        data-traffic-next
        data-traffic-tick
        onClick={() => {
          const n = nextTrafficQ(p.trafQ1(), p.trafQ0());
          p.setTrafQ1(n.q1);
          p.setTrafQ0(n.q0);
          p.status(labCoachTrafficNextNote());
        }}
      >
        {t("coach.nextPhase", p.locale)}
      </button>
    </>
  );
}
