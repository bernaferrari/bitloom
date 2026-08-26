import { type Accessor, type JSX, type Setter } from "solid-js";
import { type LocaleId } from "../lib/i18n";
import type { PipeScenarioId } from "../lib/pipeCoach";
import type { CacheLine } from "../lib/cacheCoach";
import type { KMapCells } from "../lib/kmapCoach";
import type { VinNorm } from "../lib/cmosCoach";
import type { LabCoachTabId } from "../lib/labCoachPolicy";
import { LabCoachKmapCmosViews } from "./LabCoachKmapCmosViews";
import { LabCoachPipeBitsPanels } from "./LabCoachPipeBitsPanels";
import {
  snapBits,
  snapCache,
  snapCmos,
  snapFsm,
  snapKmap,
  snapPipe,
} from "./labCoachSnaps";

export type LabCoachEarlyPanelsProps = {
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
  kmapSnap: Accessor<ReturnType<typeof snapKmap>>;
  kmapCells: Accessor<KMapCells>;
  setKmapCells: Setter<KMapCells>;
  cmosSnap: Accessor<ReturnType<typeof snapCmos>>;
  cmosVin: Accessor<VinNorm>;
  setCmosVin: Setter<VinNorm>;
};

export function LabCoachEarlyPanels(p: LabCoachEarlyPanelsProps): JSX.Element {
  return (
    <>
          <LabCoachPipeBitsPanels {...p} />
          <LabCoachKmapCmosViews {...p} />

          
          
    </>
  );
}
