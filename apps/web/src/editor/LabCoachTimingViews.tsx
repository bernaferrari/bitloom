import type { JSX } from "solid-js";
import type { LabCoachMidPanelsProps } from "./LabCoachMidPanels";
import { LabCoachClaView } from "./LabCoachClaView";
import { LabCoachDelayView } from "./LabCoachDelayView";
import { LabCoachVoltView } from "./LabCoachVoltView";

export function LabCoachTimingViews(p: LabCoachMidPanelsProps): JSX.Element {
  return (
    <>
          <LabCoachDelayView {...p} />
          <LabCoachVoltView {...p} />
          <LabCoachClaView {...p} />
    </>
  );
}
