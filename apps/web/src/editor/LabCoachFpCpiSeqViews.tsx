import { Show, type JSX } from "solid-js";
import { showCpiCoach, showFpCoach, showSeqCoach } from "./labCoachFpCpiSeqModel";
import type { LabCoachFpCpiSeqPanelsProps } from "./LabCoachFpCpiSeqPanels";
import { LabCoachCpiView } from "./LabCoachCpiView";
import { LabCoachFpView } from "./LabCoachFpView";
import { LabCoachSeqView } from "./LabCoachSeqView";

export function LabCoachFpCpiSeqViews(p: LabCoachFpCpiSeqPanelsProps): JSX.Element {
  return (
    <>
      <Show when={showFpCoach(p.tab, p.fpSnap())}>
        <LabCoachFpView {...p} />
      </Show>
      <Show when={showCpiCoach(p.tab, p.cpiSnap())}>
        <LabCoachCpiView {...p} />
      </Show>
      <Show when={showSeqCoach(p.tab)}>
        <LabCoachSeqView {...p} />
      </Show>
    </>
  );
}
