import { type Accessor, type Setter } from "solid-js";
import { type LocaleId } from "../lib/i18n";
import type { MutexLamps } from "../lib/mutexCoach";
import type { PriInputs } from "../lib/priEncCoach";
import type { SrLevel } from "../lib/srCoach";
import type { FpCaseId } from "../lib/fpCoach";
import type { CpiScenarioId } from "../lib/cpiCoach";
import type { LabCoachTabId } from "../lib/labCoachPolicy";
import type {
  snapCpi,
  snapFp,
  snapJk,
  snapMutex,
  snapPri,
  snapRing,
  snapRom,
  snapSrLatch,
  snapTraffic,
} from "./labCoachSnaps";

export type LabCoachSeqMemPanelsProps = {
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
  romSnap: Accessor<ReturnType<typeof snapRom>>;
  romA: Accessor<0 | 1>;
  romB: Accessor<0 | 1>;
  romMem: Accessor<(0 | 1)[]>;
  setRomA: Setter<0 | 1>;
  setRomB: Setter<0 | 1>;
  setRomMem: Setter<(0 | 1)[]>;
  ringSnap: Accessor<ReturnType<typeof snapRing>>;
  ringQ: Accessor<(0 | 1)[]>;
  ringSi: Accessor<0 | 1>;
  setRingQ: Setter<(0 | 1)[]>;
  setRingSi: Setter<0 | 1>;
  fpSnap: Accessor<ReturnType<typeof snapFp>>;
  fpCaseId: Accessor<FpCaseId>;
  setFpCaseId: Setter<FpCaseId>;
  cpiSnap: Accessor<ReturnType<typeof snapCpi>>;
  cpiScenario: Accessor<CpiScenarioId>;
  setCpiScenario: Setter<CpiScenarioId>;
  seqQ: Accessor<0 | 1>;
  seqD: Accessor<0 | 1>;
  setSeqQ: Setter<0 | 1>;
  setSeqD: Setter<0 | 1>;
};
