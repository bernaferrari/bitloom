import { uiText as t } from "../lib/i18n";
import { initialFsmState, machineForMission, stepFsm } from "../lib/fsmCoach";
import {
  labCoachFsmInputPin,
  labCoachFsmResetNote,
  labCoachFsmToggleInput,
  labCoachFsmTraceLine,
} from "./labCoachPipeBitsView";
import { fsmStepStatus, fsmTraceAppend } from "./labCoachFsmModel";
import type { LabCoachFsmViewProps } from "./LabCoachFsmView";

export function LabCoachFsmActions(p: LabCoachFsmViewProps) {
  const localeId = () => p.locale;
  const snap = () => p.fsmSnap()!;
  return (
    <>
      <button
        type="button"
        class="cs-btn cs-btn--xs"
        data-fsm-step
        onClick={() => {
          const m = machineForMission(p.missionId);
          if (!m) return;
          const prev = p.fsmState();
          const inp = p.fsmInput();
          const r = stepFsm(m, prev, inp, localeId());
          p.setFsmState(r.stateId);
          p.setFsmY(r.y);
          p.setFsmTrace((tr) =>
            fsmTraceAppend(tr, labCoachFsmTraceLine(prev, inp, r.stateId, r.y)),
          );
          p.status(fsmStepStatus(r.note, r.y, t("coach.yEquals", localeId())));
        }}
      >
        {t("coach.step", localeId())}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-fsm-input
        onClick={() => p.setFsmInput((v) => labCoachFsmToggleInput(v))}
      >
        {labCoachFsmInputPin(snap().machine)}={p.fsmInput()}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-fsm-reset
        onClick={() => {
          const m = machineForMission(p.missionId);
          if (!m) return;
          p.setFsmState(initialFsmState(m));
          p.setFsmY("0");
          p.setFsmTrace([]);
          p.status(labCoachFsmResetNote());
        }}
      >
        {t("coach.reset", localeId())}
      </button>
    </>
  );
}
