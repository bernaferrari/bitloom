import { type Accessor, type JSX, type Setter } from "solid-js";
import type { LocaleId } from "../lib/i18n";
import type { AluOp } from "../lib/aluCoach";
import type { RegfileWidth } from "../lib/regfileCoach";
import type { LabCoachTabId } from "../lib/labCoachPolicy";
import { LabCoachNpcRfViews } from "./LabCoachNpcRfViews";
import { snapAlu, snapMem, snapNpc, snapRf, snapShift } from "./labCoachSnaps";

export type LabCoachNpcRfPanelsProps = {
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
};

export function LabCoachNpcRfPanels(p: LabCoachNpcRfPanelsProps): JSX.Element {
  return <LabCoachNpcRfViews {...p} />;
}
