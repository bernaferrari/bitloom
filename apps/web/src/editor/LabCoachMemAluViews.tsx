import type { JSX } from "solid-js";
import type { LabCoachNpcRfPanelsProps } from "./LabCoachNpcRfPanels";
import { LabCoachAluView } from "./LabCoachAluView";
import { LabCoachMemView } from "./LabCoachMemView";

export function LabCoachMemAluViews(p: LabCoachNpcRfPanelsProps): JSX.Element {
  return (
    <>
          <LabCoachMemView {...p} />
          <LabCoachAluView {...p} />
    </>
  );
}
