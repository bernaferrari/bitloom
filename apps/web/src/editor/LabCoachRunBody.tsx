import { runArmedAttr } from "./labCoachPathFrontModel";
import type { LabCoachPathRunPanelsProps } from "./LabCoachPathRunPanels";
import { LabCoachRunActions } from "./LabCoachRunActions";
import { LabCoachRunHeader } from "./LabCoachRunHeader";

export function LabCoachRunBody(p: LabCoachPathRunPanelsProps) {
  const snap = () => p.runSnap()!;
  return (
    <div
      class="text-[12px]"
      data-corerun-coach
      data-run-demo={snap().demoId}
      data-run-armed={runArmedAttr(p.runArmed())}
    >
      <LabCoachRunHeader {...p} />
      <LabCoachRunActions {...p} />
    </div>
  );
}
