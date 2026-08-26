import { Show, type JSX } from "solid-js";
import type { LabCoachMidPanelsProps } from "./LabCoachMidPanels";
import { labCoachRvMode } from "./labCoachRvHsView";
import { LabCoachRvCycleView } from "./LabCoachRvCycleView";
import { LabCoachRvDecodeView } from "./LabCoachRvDecodeView";

export function LabCoachRvView(p: LabCoachMidPanelsProps): JSX.Element {
  return (
    <Show when={p.tab === "rv" && p.rvSnap()}>
      <div class="text-[12px]" data-rv-coach data-rv-mode={labCoachRvMode(!!p.rvDecodeLane())}>
        <Show when={!!p.rvDecodeLane()}>
          <LabCoachRvDecodeView {...p} />
        </Show>
        <Show when={!p.rvDecodeLane()}>
          <LabCoachRvCycleView {...p} />
        </Show>
      </div>
    </Show>
  );
}
