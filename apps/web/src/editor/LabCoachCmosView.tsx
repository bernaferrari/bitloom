import { Show, type JSX } from "solid-js";
import type { LabCoachEarlyPanelsProps } from "./LabCoachEarlyPanels";
import { LabCoachCmosControls } from "./LabCoachCmosControls";
import { LabCoachCmosLevels } from "./LabCoachCmosLevels";

export function LabCoachCmosView(p: LabCoachEarlyPanelsProps): JSX.Element {
  const cmosSnap = p.cmosSnap;
  return (
    <Show when={p.tab === "cmos" && cmosSnap()}>
      <div class="text-[12px]" data-cmos-coach data-cmos-path={p.faceLiving(cmosSnap()!.path)}>
        <LabCoachCmosLevels {...p} />
        <LabCoachCmosControls {...p} />
      </div>
    </Show>
  );
}
