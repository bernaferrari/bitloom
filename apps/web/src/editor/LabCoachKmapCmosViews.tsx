import type { JSX } from "solid-js";
import type { LabCoachEarlyPanelsProps } from "./LabCoachEarlyPanels";
import { LabCoachCmosView } from "./LabCoachCmosView";
import { LabCoachKmapView } from "./LabCoachKmapView";

export function LabCoachKmapCmosViews(p: LabCoachEarlyPanelsProps): JSX.Element {
  return (
    <>
          <LabCoachKmapView {...p} />
          <LabCoachCmosView {...p} />
    </>
  );
}
