import { Show, type JSX } from "solid-js";
import type { LabCoachMidPanelsProps } from "./LabCoachMidPanels";
import { LabCoachVoltControls } from "./LabCoachVoltControls";
import { LabCoachVoltLevels } from "./LabCoachVoltLevels";

export function LabCoachVoltView(p: LabCoachMidPanelsProps): JSX.Element {
  return (
    <Show when={p.tab === "volt" && p.voltSnap()}>
      <div class="text-[12px]" data-volt-coach data-volt-cls={p.voltSnap()!.cls}>
        <LabCoachVoltLevels {...p} />
        <LabCoachVoltControls {...p} />
      </div>
    </Show>
  );
}
