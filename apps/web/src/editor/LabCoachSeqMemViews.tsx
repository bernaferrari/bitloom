import type { JSX } from "solid-js";
import { LabCoachFpCpiSeqPanels } from "./LabCoachFpCpiSeqPanels";
import { LabCoachMutexSrPanels } from "./LabCoachMutexSrPanels";
import { LabCoachRomRingPanels } from "./LabCoachRomRingPanels";
import {
  fpCpiSeqPanelKeys,
  mutexSrPanelKeys,
  pickPanelProps,
  romRingPanelKeys,
} from "./labCoachSeqMemModel";
import type { LabCoachSeqMemPanelsProps } from "./labCoachSeqMemTypes";

export function LabCoachSeqMemViews(p: LabCoachSeqMemPanelsProps): JSX.Element {
  return (
    <>
      <LabCoachMutexSrPanels {...pickPanelProps(p, mutexSrPanelKeys())} />
      <LabCoachRomRingPanels {...pickPanelProps(p, romRingPanelKeys())} />
      <LabCoachFpCpiSeqPanels {...pickPanelProps(p, fpCpiSeqPanelKeys())} />
    </>
  );
}
