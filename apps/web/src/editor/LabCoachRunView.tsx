import type { LabCoachPathRunPanelsProps } from "./LabCoachPathRunPanels";
import { LabCoachRunBody } from "./LabCoachRunBody";

export function LabCoachRunView(p: LabCoachPathRunPanelsProps) {
  return <LabCoachRunBody {...p} />;
}
