import { type Accessor, type JSX, type Setter } from "solid-js";
import { type LocaleId } from "../lib/i18n";
import type { PipeScenarioId } from "../lib/pipeCoach";
import type { CacheLine } from "../lib/cacheCoach";
import type { LabCoachTabId } from "../lib/labCoachPolicy";
import { LabCoachBitsView } from "./LabCoachBitsView";
import { LabCoachFsmCachePanels } from "./LabCoachFsmCachePanels";
import { LabCoachPipeView } from "./LabCoachPipeView";
import { snapBits, snapCache, snapFsm, snapPipe } from "./labCoachSnaps";

export type LabCoachPipeBitsPanelsProps = {
  tab: LabCoachTabId;
  locale: LocaleId;
  missionId: string | null | undefined;
  faceLiving: (s: string) => string;
  status: (msg: string) => void;
  pipeSnap: Accessor<ReturnType<typeof snapPipe>>;
  pipeForward: Accessor<boolean>;
  pipeScenario: Accessor<PipeScenarioId>;
  setPipeForward: Setter<boolean>;
  setPipeScenario: Setter<PipeScenarioId>;
  fsmSnap: Accessor<ReturnType<typeof snapFsm>>;
  fsmState: Accessor<string>;
  fsmInput: Accessor<"0" | "1">;
  setFsmState: Setter<string>;
  setFsmY: Setter<string>;
  setFsmTrace: Setter<string[]>;
  setFsmInput: Setter<"0" | "1">;
  cacheSnap: Accessor<ReturnType<typeof snapCache>>;
  cacheLines: Accessor<CacheLine[]>;
  cacheStream: Accessor<number>;
  setCacheLines: Setter<CacheLine[]>;
  setCacheHits: Setter<number>;
  setCacheMisses: Setter<number>;
  setCacheLast: Setter<{ addr: number; hit: boolean; index: number; tag: number } | undefined>;
  setCacheStream: Setter<number>;
  bitsSnap: Accessor<ReturnType<typeof snapBits>>;
  bits: Accessor<number[]>;
  setBits: Setter<number[]>;
};

export function LabCoachPipeBitsPanels(p: LabCoachPipeBitsPanelsProps): JSX.Element {
  return (
    <>
          <LabCoachPipeView {...p} />
          <LabCoachFsmCachePanels {...p} />
          <LabCoachBitsView {...p} />
    </>
  );
}
