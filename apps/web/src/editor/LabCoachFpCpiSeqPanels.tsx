import { type Accessor, type JSX, type Setter } from "solid-js";
import type { LocaleId } from "../lib/i18n";
import type { FpCaseId } from "../lib/fpCoach";
import type { CpiScenarioId } from "../lib/cpiCoach";
import type { LabCoachTabId } from "../lib/labCoachPolicy";
import { snapCpi, snapFp } from "./labCoachSnaps";
import { LabCoachFpCpiSeqViews } from "./LabCoachFpCpiSeqViews";

export type LabCoachFpCpiSeqPanelsProps = {
  tab: LabCoachTabId;
  locale: LocaleId;
  faceLiving: (s: string) => string;
  status: (msg: string) => void;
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

export function LabCoachFpCpiSeqPanels(p: LabCoachFpCpiSeqPanelsProps): JSX.Element {
  return <LabCoachFpCpiSeqViews {...p} />;
}
