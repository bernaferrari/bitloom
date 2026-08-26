import { type Accessor, type JSX, type Setter } from "solid-js";
import { type LocaleId } from "../lib/i18n";
import type { MutexLamps } from "../lib/mutexCoach";
import { type PriInputs } from "../lib/priEncCoach";
import { type SrLevel } from "../lib/srCoach";
import type { LabCoachTabId } from "../lib/labCoachPolicy";
import { snapJk, snapMutex, snapPri, snapSrLatch, snapTraffic } from "./labCoachSnaps";
import { LabCoachMutexTrafficPanels } from "./LabCoachMutexTrafficPanels";
import { LabCoachPriSrViews } from "./LabCoachPriSrViews";

export type LabCoachMutexSrPanelsProps = {
  tab: LabCoachTabId;
  locale: LocaleId;
  missionId: string | null | undefined;
  faceLiving: (s: string) => string;
  status: (msg: string) => void;
  mutexSnap: Accessor<ReturnType<typeof snapMutex>>;
  trafficSnap: Accessor<ReturnType<typeof snapTraffic>>;
  isTrafficMutex: Accessor<boolean>;
  mutexLamps: Accessor<MutexLamps>;
  trafQ1: Accessor<0 | 1>;
  trafQ0: Accessor<0 | 1>;
  setMutexLamps: Setter<MutexLamps>;
  setTrafQ1: Setter<0 | 1>;
  setTrafQ0: Setter<0 | 1>;
  priSnap: Accessor<ReturnType<typeof snapPri>>;
  priIn: Accessor<PriInputs>;
  setPriIn: Setter<PriInputs>;
  srSnap: Accessor<ReturnType<typeof snapSrLatch> | ReturnType<typeof snapJk>>;
  srLatchSnap: Accessor<ReturnType<typeof snapSrLatch>>;
  jkSnap: Accessor<ReturnType<typeof snapJk>>;
  srIsJk: Accessor<boolean>;
  srS: Accessor<0 | 1>;
  srR: Accessor<0 | 1>;
  srQ: Accessor<SrLevel>;
  jkJ: Accessor<0 | 1>;
  jkK: Accessor<0 | 1>;
  jkQ: Accessor<0 | 1>;
  setSrS: Setter<0 | 1>;
  setSrR: Setter<0 | 1>;
  setSrQ: Setter<SrLevel>;
  setJkJ: Setter<0 | 1>;
  setJkK: Setter<0 | 1>;
  setJkQ: Setter<0 | 1>;
};

export function LabCoachMutexSrPanels(p: LabCoachMutexSrPanelsProps): JSX.Element {
  return (
    <>
          <LabCoachMutexTrafficPanels {...p} />
          <LabCoachPriSrViews {...p} />
    </>
  );
}
