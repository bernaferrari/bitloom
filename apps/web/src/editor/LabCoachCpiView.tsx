import { uiText as t } from "../lib/i18n";
import { buildCpiSnap, nextCpiScenario } from "../lib/cpiCoach";
import type { LabCoachFpCpiSeqPanelsProps } from "./LabCoachFpCpiSeqPanels";

export function LabCoachCpiView(p: LabCoachFpCpiSeqPanelsProps) {
  const localeId = () => p.locale;
  const snap = () => p.cpiSnap()!;
  return (
    <div class="text-[12px]" data-cpi-coach data-cpi-scenario={snap().scenario}>
      <div class="mb-0.5 font-650">
        {t("coach.sec.cpi", localeId())} · {p.faceLiving(snap().title)}
        <span class="cs-chip cs-chip--xs ml-1" data-cpi-value>
          {snap().cpi}
        </span>
      </div>
      <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[12px]" data-cpi-stats>
        <span class="cs-chip cs-chip--xs" data-cpi-insts>
          {t("coach.runInst", localeId())} {snap().instructions}
        </span>
        <span class="cs-chip cs-chip--xs" data-cpi-stalls>
          {t("coach.chip.stall", localeId())} {snap().stallCycles}
        </span>
        <span class="cs-chip cs-chip--xs" data-cpi-total>
          {t("coach.runCyc", localeId())} {snap().totalCycles}
        </span>
      </div>
      <p class="mb-0.5 font-mono text-[12px]" data-cpi-formula>
        {p.faceLiving(snap().formula)}
      </p>
      <p class="mb-0.5 opacity-80" data-cpi-blurb>
        {p.faceLiving(snap().blurb)}
      </p>
      <p class="mb-1 text-[12px] opacity-70" data-cpi-mitigation>
        {t("coach.fixLabel", localeId())}: {p.faceLiving(snap().mitigation)}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs"
        data-cpi-next
        onClick={() => {
          const n = nextCpiScenario(p.cpiScenario());
          p.setCpiScenario(n);
          p.status(buildCpiSnap(n).formula);
        }}
      >
        {t("coach.nextScenario", localeId())}
      </button>
    </div>
  );
}
