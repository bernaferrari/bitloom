import type { JSX } from "solid-js";
import { LabCoachSeqMemViews } from "./LabCoachSeqMemViews";
import type { LabCoachSeqMemPanelsProps } from "./labCoachSeqMemTypes";

export type { LabCoachSeqMemPanelsProps };

export function LabCoachSeqMemPanels(p: LabCoachSeqMemPanelsProps): JSX.Element {
  return <LabCoachSeqMemViews {...p} />;
}
