import { type JSX } from "solid-js";
import type { LabCoachMidPanelsProps } from "./LabCoachMidPanels";
import { LabCoachLogicViews } from "./LabCoachLogicViews";
import { LabCoachRvHsViews } from "./LabCoachRvHsViews";
import { LabCoachTimingViews } from "./LabCoachTimingViews";

export function LabCoachMidCoachViews(p: LabCoachMidPanelsProps): JSX.Element {
  return (
    <>
      <LabCoachRvHsViews {...p} />
      <LabCoachLogicViews {...p} />
      <LabCoachTimingViews {...p} />
    </>
  );
}
