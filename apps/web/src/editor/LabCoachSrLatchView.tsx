import { Show, type JSX } from "solid-js";
import type { LabCoachMutexSrPanelsProps } from "./LabCoachMutexSrPanels";
import { LabCoachSrLatchActions } from "./LabCoachSrLatchActions";
import { LabCoachSrLatchHeader } from "./LabCoachSrLatchHeader";

export function LabCoachSrLatchView(p: LabCoachMutexSrPanelsProps): JSX.Element {
  return (
    <Show when={p.srLatchSnap()}>
      {(snap) => (
        <>
          <LabCoachSrLatchHeader {...p} snap={snap()} />
          <LabCoachSrLatchActions {...p} />
        </>
      )}
    </Show>
  );
}
