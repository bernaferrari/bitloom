import { type Accessor, type JSX, type Setter } from "solid-js";
import type { LocaleId } from "../lib/i18n";
import type { MutexLamps } from "../lib/mutexCoach";
import type { LabCoachTabId } from "../lib/labCoachPolicy";
import { snapMutex, snapTraffic } from "./labCoachSnaps";
import { LabCoachMutexTrafficViews } from "./LabCoachMutexTrafficViews";

export type LabCoachMutexTrafficPanelsProps = {
  tab: LabCoachTabId;
  locale: LocaleId;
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
};

export function LabCoachMutexTrafficPanels(p: LabCoachMutexTrafficPanelsProps): JSX.Element {
  return <LabCoachMutexTrafficViews {...p} />;
}
