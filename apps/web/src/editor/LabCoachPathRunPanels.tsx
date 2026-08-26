import { type Accessor, type JSX, type Setter } from "solid-js";
import { type LocaleId } from "../lib/i18n";
import type { PathSynthId } from "../lib/pathSynthCoach";
import type { CoreDemoId } from "../lib/coreRunCoach";
import type { RunMode } from "../lib/rv32iMini";
import type { ShPhase } from "../lib/setupHoldCoach";
import type { DpInstId } from "../lib/datapathCoach";
import type { HdlCaseId } from "../lib/hdlCoach";
import type { LabCoachTabId } from "../lib/labCoachPolicy";
import type {
  snapCnt,
  snapDp,
  snapEdge,
  snapHdl,
  snapNand,
  snapRip,
  snapRun,
  snapSu,
  snapSyn,
} from "./labCoachSnaps";
import { LabCoachPathBackPanels } from "./LabCoachPathBackPanels";
import { LabCoachPathFrontPanels } from "./LabCoachPathFrontPanels";

export type LabCoachPathRunPanelsProps = {
  tab: LabCoachTabId;
  locale: LocaleId;
  faceLiving: (s: string) => string;
  status: (msg: string) => void;
  nandSnap: Accessor<ReturnType<typeof snapNand>>;
  nandA: Accessor<0 | 1>;
  nandB: Accessor<0 | 1>;
  setNandA: Setter<0 | 1>;
  setNandB: Setter<0 | 1>;
  synSnap: Accessor<ReturnType<typeof snapSyn>>;
  synId: Accessor<PathSynthId>;
  synReveal: Accessor<boolean>;
  setSynId: Setter<PathSynthId>;
  setSynReveal: Setter<boolean>;
  runSnap: Accessor<ReturnType<typeof snapRun>>;
  runDemo: Accessor<CoreDemoId>;
  runMode: Accessor<RunMode>;
  runArmed: Accessor<boolean>;
  setRunDemo: Setter<CoreDemoId>;
  setRunMode: Setter<RunMode>;
  setRunArmed: Setter<boolean>;
  suSnap: Accessor<ReturnType<typeof snapSu>>;
  suPhase: Accessor<ShPhase>;
  setSuPhase: Setter<ShPhase>;
  dpSnap: Accessor<ReturnType<typeof snapDp>>;
  dpInst: Accessor<DpInstId>;
  setDpInst: Setter<DpInstId>;
  cntSnap: Accessor<ReturnType<typeof snapCnt>>;
  cntQ: Accessor<number>;
  cntWidth: Accessor<2 | 4>;
  setCntQ: Setter<number>;
  edgeSnap: Accessor<ReturnType<typeof snapEdge>>;
  edgeA: Accessor<0 | 1>;
  edgeQ: Accessor<0 | 1>;
  setEdgeA: Setter<0 | 1>;
  setEdgeQ: Setter<0 | 1>;
  setEdgeLast: Setter<string>;
  ripSnap: Accessor<ReturnType<typeof snapRip>>;
  ripA: Accessor<number>;
  ripB: Accessor<number>;
  setRipA: Setter<number>;
  setRipB: Setter<number>;
  hdlSnap: Accessor<ReturnType<typeof snapHdl>>;
  hdlCase: Accessor<HdlCaseId>;
  setHdlCase: Setter<HdlCaseId>;
};
export function LabCoachPathRunPanels(p: LabCoachPathRunPanelsProps): JSX.Element {
  return (
    <>
      <LabCoachPathFrontPanels {...p} />
      <LabCoachPathBackPanels {...p} />
    </>
  );
}
