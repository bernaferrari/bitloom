import type { JSX } from "solid-js";
import { LabCoachPathBackViews } from "./LabCoachPathBackViews";
import type { LabCoachPathRunPanelsProps } from "./LabCoachPathRunPanels";

export function LabCoachPathBackPanels(p: LabCoachPathRunPanelsProps): JSX.Element {
  return <LabCoachPathBackViews {...p} />;
}
