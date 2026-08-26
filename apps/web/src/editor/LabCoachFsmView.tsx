import { Show, type Accessor, type JSX, type Setter } from "solid-js";
import type { LocaleId } from "../lib/i18n";
import type { LabCoachTabId } from "../lib/labCoachPolicy";
import { snapFsm } from "./labCoachSnaps";
import { showFsmCoach } from "./labCoachFsmModel";
import { LabCoachFsmCoach } from "./LabCoachFsmCoach";

export type LabCoachFsmViewProps = {
  tab: LabCoachTabId;
  locale: LocaleId;
  missionId: string | null | undefined;
  faceLiving: (s: string) => string;
  status: (msg: string) => void;
  fsmSnap: Accessor<ReturnType<typeof snapFsm>>;
  fsmState: Accessor<string>;
  fsmInput: Accessor<"0" | "1">;
  setFsmState: Setter<string>;
  setFsmY: Setter<string>;
  setFsmTrace: Setter<string[]>;
  setFsmInput: Setter<"0" | "1">;
};

export function LabCoachFsmView(p: LabCoachFsmViewProps): JSX.Element {
  return (
    <Show when={showFsmCoach(p.tab, p.fsmSnap())}>
      <LabCoachFsmCoach {...p} />
    </Show>
  );
}
