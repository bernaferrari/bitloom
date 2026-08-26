import type { LabCoachFsmViewProps } from "./LabCoachFsmView";
import { LabCoachFsmActions } from "./LabCoachFsmActions";
import { LabCoachFsmHeader } from "./LabCoachFsmHeader";

export function LabCoachFsmBody(p: LabCoachFsmViewProps) {
  const snap = () => p.fsmSnap()!;
  return (
    <div
      class="text-[12px]"
      data-fsm-coach
      data-fsm-nodes
      data-fsm-machine={snap().machine}
    >
      <LabCoachFsmHeader {...p} />
      <LabCoachFsmActions {...p} />
    </div>
  );
}
