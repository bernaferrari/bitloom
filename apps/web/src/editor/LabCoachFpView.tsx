import { uiText as t } from "../lib/i18n";
import { buildFpSnap, nextFpCase } from "../lib/fpCoach";
import { fpChip, fpFieldBits } from "./labCoachFpCpiSeqModel";
import type { LabCoachFpCpiSeqPanelsProps } from "./LabCoachFpCpiSeqPanels";

export function LabCoachFpView(p: LabCoachFpCpiSeqPanelsProps) {
  const localeId = () => p.locale;
  const snap = () => p.fpSnap()!;
  const fieldsA = () => fpFieldBits(snap().c.fieldsA);
  const fieldsB = () => fpFieldBits(snap().c.fieldsB);
  return (
    <div class="text-[12px]" data-fp-coach data-fp-case={snap().c.id}>
      <div class="mb-0.5 font-650">
        {p.faceLiving(snap().title)}
        <span class="cs-chip cs-chip--xs ml-1" data-fp-label>
          {p.faceLiving(snap().c.label)}
        </span>
      </div>
      <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[12px]" data-fp-values>
        <span class="cs-chip cs-chip--xs" data-fp-a>
          {fpChip("A", snap().c.a)}
        </span>
        <span class="cs-chip cs-chip--xs" data-fp-b>
          {fpChip("B", snap().c.b)}
        </span>
      </div>
      <div class="mb-0.5 font-mono text-[12px]" data-fp-fields>
        A {t("coach.fp.sign", localeId())}
        {fieldsA().s} {t("coach.fp.exp", localeId())}
        {fieldsA().e} {t("coach.fp.frac", localeId())}
        {fieldsA().f}
        {" · "}B {t("coach.fp.sign", localeId())}
        {fieldsB().s} {t("coach.fp.exp", localeId())}
        {fieldsB().e} {t("coach.fp.frac", localeId())}
        {fieldsB().f}
      </div>
      <div class="mb-0.5" data-fp-ieee-order>
        IEEE: <span data-fp-ieee>{snap().c.ieeeOrder}</span>
        {" · "}
        {t("coach.fp.rawBits", localeId())}: <span data-fp-int>{snap().c.intOrder}</span>
      </div>
      <p class="mb-0.5 opacity-80" data-fp-blurb>
        {p.faceLiving(snap().c.blurb)}
      </p>
      <p class="mb-1 text-[12px] text-amber-100/90" data-fp-pitfall>
        {p.faceLiving(snap().pitfall)}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs"
        data-fp-next
        onClick={() => {
          const n = nextFpCase(p.fpCaseId());
          p.setFpCaseId(n);
          p.status(buildFpSnap(n).c.label);
        }}
      >
        {t("coach.nextCase", localeId())}
      </button>
    </div>
  );
}
