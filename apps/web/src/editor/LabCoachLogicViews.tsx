import type { JSX } from "solid-js";
import type { LabCoachMidPanelsProps } from "./LabCoachMidPanels";
import { LabCoachGrayView } from "./LabCoachGrayView";
import { LabCoachMajView } from "./LabCoachMajView";
import { LabCoachMetaView } from "./LabCoachMetaView";

export function LabCoachLogicViews(p: LabCoachMidPanelsProps): JSX.Element {
  return (
    <>
          <LabCoachGrayView {...p} />
          <LabCoachMetaView {...p} />
          <LabCoachMajView {...p} />
    </>
  );
}
