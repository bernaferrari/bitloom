import { uiText as t } from "../lib/i18n";
import { stepSr } from "../lib/srCoach";
import {
  labCoachSrForce11Note,
  labCoachSrForce11Pins,
  labCoachSrHoldPins,
  labCoachSrResetPins,
  labCoachSrSetPins,
} from "./labCoachMutexSrView";
import type { LabCoachMutexSrPanelsProps } from "./LabCoachMutexSrPanels";

export function LabCoachSrLatchActions(p: LabCoachMutexSrPanelsProps) {
  const localeId = () => p.locale;
  return (
    <>
      <button
        type="button"
        class="cs-btn cs-btn--xs"
        data-sr-eval
        onClick={() => {
          const n = stepSr({ s: p.srS(), r: p.srR(), q: p.srQ() });
          p.setSrQ(n.q);
          p.status(n.mode);
        }}
      >
        {t("coach.eval", localeId())}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-sr-set
        onClick={() => {
          const pins = labCoachSrSetPins();
          p.setSrS(pins.s);
          p.setSrR(pins.r);
        }}
      >
        {t("coach.set", localeId())}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-sr-reset
        onClick={() => {
          const pins = labCoachSrResetPins();
          p.setSrS(pins.s);
          p.setSrR(pins.r);
        }}
      >
        {t("coach.reset", localeId())}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-sr-hold
        onClick={() => {
          const pins = labCoachSrHoldPins();
          p.setSrS(pins.s);
          p.setSrR(pins.r);
        }}
      >
        {t("coach.hold00", localeId())}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-sr-force11
        onClick={() => {
          const pins = labCoachSrForce11Pins();
          p.setSrS(pins.s);
          p.setSrR(pins.r);
          p.status(labCoachSrForce11Note());
        }}
      >
        {t("coach.force11", localeId())}
      </button>
    </>
  );
}
