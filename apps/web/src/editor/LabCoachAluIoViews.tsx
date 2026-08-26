import type { JSX } from "solid-js";
import type { LabCoachAluIoPanelsProps } from "./LabCoachAluIoPanels";
import { LabCoachAddView } from "./LabCoachAddView";
import { LabCoachIsaView } from "./LabCoachIsaView";
import { LabCoachMuxView } from "./LabCoachMuxView";

export function LabCoachAluIoViews(p: LabCoachAluIoPanelsProps): JSX.Element {
  return (
    <>
          <LabCoachMuxView {...p} />
          <LabCoachAddView {...p} />
          <LabCoachIsaView {...p} />
    </>
  );
}
