import { type Accessor, type JSX, type Setter } from "solid-js";
import { type LocaleId } from "../lib/i18n";
import type { LabCoachTabId } from "../lib/labCoachPolicy";
import { snapRing, snapRom } from "./labCoachSnaps";
import { LabCoachRingView } from "./LabCoachRingView";
import { LabCoachRomView } from "./LabCoachRomView";

export type LabCoachRomRingPanelsProps = {
  tab: LabCoachTabId;
  locale: LocaleId;
  missionId: string | null | undefined;
  faceLiving: (s: string) => string;
  status: (msg: string) => void;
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
};

export function LabCoachRomRingPanels(p: LabCoachRomRingPanelsProps): JSX.Element {
  return (
    <>
          <LabCoachRomView {...p} />
          <LabCoachRingView {...p} />
    </>
  );
}
