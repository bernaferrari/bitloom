import { uiText as t } from "../lib/i18n";
import { buildSetupHoldSnap, nextSetupHoldPhase } from "../lib/setupHoldCoach";
import { suFlagsLine } from "./labCoachPathRunModel";
import type { LabCoachPathRunPanelsProps } from "./LabCoachPathRunPanels";

export function LabCoachSuView(p: LabCoachPathRunPanelsProps) {
  const localeId = () => p.locale;
  const snap = () => p.suSnap()!;
  return (
    <div class="text-[12px]" data-setuphold-coach data-su-phase={snap().phase}>
      <div class="mb-0.5 font-650">
        {t("coach.sec.setupHold", localeId())} · {p.faceLiving(snap().title)}
        <span class="cs-chip cs-chip--xs ml-1" data-su-flags>
          {suFlagsLine(snap().setupOk, snap().holdOk, localeId())}
        </span>
      </div>
      <div class="mb-1 flex flex-wrap gap-1 font-mono" data-su-pins>
        <span class="cs-chip cs-chip--xs" data-su-clk>
          CLK={snap().clk}
        </span>
        <span class="cs-chip cs-chip--xs" data-su-d>
          D={snap().d}
        </span>
        <span class="cs-chip cs-chip--xs" data-su-q>
          Q={snap().q}
        </span>
      </div>
      <p class="mb-0.5 font-mono text-[12px] opacity-80" data-su-contract>
        {p.faceLiving(snap().contract)}
      </p>
      <p class="mb-1 opacity-80" data-su-blurb>
        {p.faceLiving(snap().blurb)}
      </p>
      <p class="mb-1 text-[12px] opacity-70" data-su-takeaway>
        {p.faceLiving(snap().takeaway)}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs"
        data-su-next
        data-su-step
        onClick={() => {
          const n = nextSetupHoldPhase(p.suPhase());
          p.setSuPhase(n);
          p.status(buildSetupHoldSnap(n).title);
        }}
      >
        {t("coach.nextBeat", localeId())}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-su-hold-fail
        onClick={() => {
          p.setSuPhase("hold_fail");
          p.status(buildSetupHoldSnap("hold_fail").title);
        }}
      >
        {t("coach.holdFail", localeId())}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-su-setup-fail
        onClick={() => {
          p.setSuPhase("setup_fail");
          p.status(buildSetupHoldSnap("setup_fail").title);
        }}
      >
        {t("coach.setupFail", localeId())}
      </button>
    </div>
  );
}
