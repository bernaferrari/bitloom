import { Show, type JSX } from "solid-js";
import {
  showCntCoach,
  showDpCoach,
  showEdgeCoach,
  showHdlCoach,
  showRipCoach,
} from "./labCoachPathBackModel";
import type { LabCoachPathRunPanelsProps } from "./LabCoachPathRunPanels";
import { LabCoachCntView } from "./LabCoachCntView";
import { LabCoachDpView } from "./LabCoachDpView";
import { LabCoachEdgeView } from "./LabCoachEdgeView";
import { LabCoachHdlView } from "./LabCoachHdlView";
import { LabCoachRipView } from "./LabCoachRipView";

export function LabCoachPathBackViews(p: LabCoachPathRunPanelsProps): JSX.Element {
  return (
    <>
      <Show when={showDpCoach(p.tab, p.dpSnap())}>
        <LabCoachDpView {...p} />
      </Show>
      <Show when={showCntCoach(p.tab, p.cntSnap())}>
        <LabCoachCntView {...p} />
      </Show>
      <Show when={showEdgeCoach(p.tab, p.edgeSnap())}>
        <LabCoachEdgeView {...p} />
      </Show>
      <Show when={showRipCoach(p.tab, p.ripSnap())}>
        <LabCoachRipView {...p} />
      </Show>
      <Show when={showHdlCoach(p.tab, p.hdlSnap())}>
        <LabCoachHdlView {...p} />
      </Show>
    </>
  );
}
