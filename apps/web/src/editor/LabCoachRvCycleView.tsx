import { uiText as t } from "../lib/i18n";
import { cycleFunct } from "../lib/rvCoach";
import {
  labCoachBranchLabel,
  labCoachPinLabel,
  labCoachRvFunctHeading,
} from "./labCoachRvViewModel";
import type { LabCoachMidPanelsProps } from "./LabCoachMidPanels";

export function LabCoachRvCycleView(p: LabCoachMidPanelsProps) {
  const localeId = () => p.locale;
  return (
    <div>
      <div class="mb-0.5 font-650" data-rv-funct>
        {labCoachRvFunctHeading(p.rvSnap()!.op)}
        <span class="cs-chip cs-chip--xs ml-1">{labCoachPinLabel("funct", p.rvFunct())}</span>
      </div>
      <p class="mb-0.5 font-mono text-[12px]" data-rv-decode-line>
        {p.faceLiving(p.rvSnap()!.decodeLine)}
      </p>
      <p class="mb-1 opacity-80" data-rv-blurb>
        {p.faceLiving(p.rvSnap()!.blurb)}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs"
        data-rv-cycle-funct
        onClick={() => p.setRvFunct(cycleFunct(p.rvFunct()))}
      >
        {t("coach.cycleFunct", localeId())}
      </button>
      <label class="ml-2 inline-flex items-center gap-1">
        <input
          type="checkbox"
          checked={p.rvBranch()}
          data-rv-branch-toggle
          onChange={(e) => p.setRvBranch(e.currentTarget.checked)}
        />
        {labCoachBranchLabel()}
      </label>
      <p class="mt-1 font-mono text-[12px] opacity-80" data-rv-pc-line>
        {p.faceLiving(p.rvSnap()!.pcLine)}
      </p>
    </div>
  );
}
