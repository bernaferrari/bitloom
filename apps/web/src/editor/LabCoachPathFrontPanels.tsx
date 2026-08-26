import type { JSX } from "solid-js";
import { LabCoachPathFrontViews } from "./LabCoachPathFrontViews";
import type { LabCoachPathRunPanelsProps } from "./LabCoachPathRunPanels";

export function LabCoachPathFrontPanels(p: LabCoachPathRunPanelsProps): JSX.Element {
  return <LabCoachPathFrontViews {...p} />;
}
