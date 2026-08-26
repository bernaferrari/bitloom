import { Show, type JSX } from "solid-js";
import {
  showNandCoach,
  showRunCoach,
  showSuCoach,
  showSynCoach,
} from "./labCoachPathFrontModel";
import type { LabCoachPathRunPanelsProps } from "./LabCoachPathRunPanels";
import { LabCoachNandView } from "./LabCoachNandView";
import { LabCoachRunView } from "./LabCoachRunView";
import { LabCoachSuView } from "./LabCoachSuView";
import { LabCoachSynView } from "./LabCoachSynView";

export function LabCoachPathFrontViews(p: LabCoachPathRunPanelsProps): JSX.Element {
  return (
    <>
      <Show when={showNandCoach(p.tab, p.nandSnap())}>
        <LabCoachNandView {...p} />
      </Show>
      <Show when={showSynCoach(p.tab, p.synSnap())}>
        <LabCoachSynView {...p} />
      </Show>
      <Show when={showRunCoach(p.tab, p.runSnap())}>
        <LabCoachRunView {...p} />
      </Show>
      <Show when={showSuCoach(p.tab, p.suSnap())}>
        <LabCoachSuView {...p} />
      </Show>
    </>
  );
}
