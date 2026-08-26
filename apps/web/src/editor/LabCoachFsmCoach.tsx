import type { LabCoachFsmViewProps } from "./LabCoachFsmView";
import { LabCoachFsmBody } from "./LabCoachFsmBody";

export function LabCoachFsmCoach(p: LabCoachFsmViewProps) {
  return <LabCoachFsmBody {...p} />;
}
