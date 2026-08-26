import { Show, type JSX } from "solid-js";
import { showNpcCoach, showShlCoach } from "./labCoachNpcShlModel";
import type { LabCoachNpcRfPanelsProps } from "./LabCoachNpcRfPanels";
import { LabCoachNpcView } from "./LabCoachNpcView";
import { LabCoachShlView } from "./LabCoachShlView";

export function LabCoachNpcShlViews(p: LabCoachNpcRfPanelsProps): JSX.Element {
  return (
    <>
      <Show when={showNpcCoach(p.tab, p.npcSnap())}>
        <LabCoachNpcView {...p} />
      </Show>
      <Show when={showShlCoach(p.tab, p.shiftSnap())}>
        <LabCoachShlView {...p} />
      </Show>
    </>
  );
}
