import { type Accessor, type JSX, type Setter } from "solid-js";
import type { LocaleId } from "../lib/i18n";
import type { RvFunct } from "../lib/rvCoach";
import type { MetaState } from "../lib/metaCoach";
import type { MajInputs } from "../lib/majorityCoach";
import type { FamilyId } from "../lib/voltageCoach";
import type { LabCoachTabId } from "../lib/labCoachPolicy";
import { LabCoachMidCoachViews } from "./LabCoachMidCoachViews";
import {
  snapCla,
  snapDelay,
  snapGray,
  snapHs,
  snapMaj,
  snapMeta,
  snapRv,
  snapRvDecodeLane,
  snapVolt,
} from "./labCoachSnaps";

export type LabCoachMidPanelsProps = {
  tab: LabCoachTabId;
  locale: LocaleId;
  faceLiving: (s: string) => string;
  status: (msg: string) => void;
  rvSnap: Accessor<ReturnType<typeof snapRv>>;
  rvDecodeLane: Accessor<ReturnType<typeof snapRvDecodeLane>>;
  rvFunct: Accessor<RvFunct>;
  rvA: Accessor<number>;
  rvB: Accessor<number>;
  rvBranch: Accessor<boolean>;
  setRvFunct: Setter<RvFunct>;
  setRvA: Setter<number>;
  setRvB: Setter<number>;
  setRvBranch: Setter<boolean>;
  hsSnap: Accessor<ReturnType<typeof snapHs>>;
  hsValid: Accessor<boolean>;
  hsReady: Accessor<boolean>;
  hsTransfers: Accessor<number>;
  hsStalls: Accessor<number>;
  setHsValid: Setter<boolean>;
  setHsReady: Setter<boolean>;
  setHsTransfers: Setter<number>;
  setHsStalls: Setter<number>;
  setHsNote: Setter<string>;
  graySnap: Accessor<ReturnType<typeof snapGray>>;
  setGrayIndex: Setter<number>;
  metaSnap: Accessor<ReturnType<typeof snapMeta>>;
  metaState: Accessor<MetaState>;
  setMetaState: Setter<MetaState>;
  majSnap: Accessor<ReturnType<typeof snapMaj>>;
  majIn: Accessor<MajInputs>;
  setMajIn: Setter<MajInputs>;
  delaySnap: Accessor<ReturnType<typeof snapDelay>>;
  delayA: Accessor<0 | 1>;
  delayT: Accessor<number>;
  setDelayA: Setter<0 | 1>;
  setDelayT: Setter<number>;
  voltSnap: Accessor<ReturnType<typeof snapVolt>>;
  voltFamily: Accessor<FamilyId>;
  voltV: Accessor<number>;
  setVoltFamily: Setter<FamilyId>;
  setVoltV: Setter<number>;
  claSnap: Accessor<ReturnType<typeof snapCla>>;
  claA: Accessor<number[]>;
  claB: Accessor<number[]>;
  setClaA: Setter<number[]>;
  setClaB: Setter<number[]>;
};

export function LabCoachMidPanels(p: LabCoachMidPanelsProps): JSX.Element {
  return <LabCoachMidCoachViews {...p} />;
}
