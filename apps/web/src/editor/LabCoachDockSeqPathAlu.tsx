import type { JSX } from "solid-js";
import type { LocaleId } from "../lib/i18n";
import { LabCoachAluIoPanels } from "./LabCoachAluIoPanels";
import { LabCoachPathRunPanels } from "./LabCoachPathRunPanels";
import { LabCoachSeqMemPanels } from "./LabCoachSeqMemPanels";
import {
  dockAluIoBind,
  dockPathRunBind,
  dockSeqMemBind,
} from "./labCoachDockSeqPathAluModel";
import type { LabCoachDockSnapshots } from "./labCoachDockSnapshots";
import type { LabCoachDockState } from "./labCoachDockState";

export function LabCoachDockSeqPathAlu(p: {
  s: LabCoachDockState;
  n: LabCoachDockSnapshots;
  locale: () => LocaleId;
  faceLiving: (s: string) => string;
  status: (msg: string) => void;
  missionId: string | null | undefined;
}): JSX.Element {
  return (
    <>
      <LabCoachSeqMemPanels {...dockSeqMemBind(p)} />
      <LabCoachPathRunPanels {...dockPathRunBind(p)} />
      <LabCoachAluIoPanels {...dockAluIoBind(p)} />
    </>
  );
}
