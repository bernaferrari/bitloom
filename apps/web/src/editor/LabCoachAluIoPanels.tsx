import { type Accessor, type JSX, type Setter } from "solid-js";
import { type LocaleId } from "../lib/i18n";
import type { AluOp } from "../lib/aluCoach";
import type { RegfileWidth } from "../lib/regfileCoach";
import type { MicroCaseId } from "../lib/microCoach";
import type { LabCoachTabId } from "../lib/labCoachPolicy";
import { LabCoachNpcRfPanels } from "./LabCoachNpcRfPanels";
import { LabCoachAluIoViews } from "./LabCoachAluIoViews";
import {
  snapAdd,
  snapAlu,
  snapMem,
  snapMicro,
  snapMux,
  snapNpc,
  snapRf,
  snapShift,
} from "./labCoachSnaps";

export type LabCoachAluIoPanelsProps = {
  tab: LabCoachTabId;
  locale: LocaleId;
  faceLiving: (s: string) => string;
  status: (msg: string) => void;
  npcSnap: Accessor<ReturnType<typeof snapNpc>>;
  npcTaken: Accessor<boolean>;
  setNpcPc: Setter<number>;
  setNpcTgt: Setter<number>;
  setNpcTaken: Setter<boolean>;
  shiftSnap: Accessor<ReturnType<typeof snapShift>>;
  shA1: Accessor<0 | 1>;
  shA0: Accessor<0 | 1>;
  shS: Accessor<0 | 1>;
  setShA1: Setter<0 | 1>;
  setShA0: Setter<0 | 1>;
  setShS: Setter<0 | 1>;
  memSnap: Accessor<ReturnType<typeof snapMem>>;
  memWe: Accessor<0 | 1>;
  memDin: Accessor<0 | 1>;
  memQ: Accessor<0 | 1>;
  setMemWe: Setter<0 | 1>;
  setMemDin: Setter<0 | 1>;
  setMemQ: Setter<0 | 1>;
  setMemLast: Setter<string>;
  aluSnap: Accessor<ReturnType<typeof snapAlu>>;
  aluA: Accessor<0 | 1>;
  aluB: Accessor<0 | 1>;
  aluOp: Accessor<AluOp>;
  setAluA: Setter<0 | 1>;
  setAluB: Setter<0 | 1>;
  setAluOp: Setter<AluOp>;
  rfSnap: Accessor<ReturnType<typeof snapRf>>;
  rfSel: Accessor<number>;
  rfWe: Accessor<0 | 1>;
  rfD: Accessor<0 | 1>;
  rfSlots: Accessor<(0 | 1)[]>;
  rfWidth: Accessor<RegfileWidth>;
  setRfSel: Setter<number>;
  setRfWe: Setter<0 | 1>;
  setRfD: Setter<0 | 1>;
  setRfSlots: Setter<(0 | 1)[]>;
  setRfLast: Setter<string>;
  muxSnap: Accessor<ReturnType<typeof snapMux>>;
  muxA: Accessor<0 | 1>;
  muxB: Accessor<0 | 1>;
  muxS: Accessor<0 | 1>;
  setMuxA: Setter<0 | 1>;
  setMuxB: Setter<0 | 1>;
  setMuxS: Setter<0 | 1>;
  addSnap: Accessor<ReturnType<typeof snapAdd>>;
  addA: Accessor<0 | 1>;
  addB: Accessor<0 | 1>;
  addCin: Accessor<0 | 1>;
  setAddA: Setter<0 | 1>;
  setAddB: Setter<0 | 1>;
  setAddCin: Setter<0 | 1>;
  microSnap: Accessor<ReturnType<typeof snapMicro>>;
  microCase: Accessor<MicroCaseId>;
  setMicroCase: Setter<MicroCaseId>;
};

export function LabCoachAluIoPanels(p: LabCoachAluIoPanelsProps): JSX.Element {
  return (
    <>
          <LabCoachNpcRfPanels {...p} />
          <LabCoachAluIoViews {...p} />
    </>
  );
}
