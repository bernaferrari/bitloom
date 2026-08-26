import type { JSX } from "solid-js";
import type { LabCoachMidPanelsProps } from "./LabCoachMidPanels";
import { LabCoachHsView } from "./LabCoachHsView";
import { LabCoachRvView } from "./LabCoachRvView";

export function LabCoachRvHsViews(p: LabCoachMidPanelsProps): JSX.Element {
  return (
    <>
      <LabCoachRvView {...p} />
      <LabCoachHsView {...p} />
    </>
  );
}
