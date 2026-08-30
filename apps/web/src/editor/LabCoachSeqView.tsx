import { uiText as t } from "../lib/i18n";
import { labCoachSeqMatches, labCoachSeqToggle } from "./labCoachSeqMemView";
import { fpChip, seqBlurbKey, seqCaptureStatus } from "./labCoachFpCpiSeqModel";
import type { LabCoachFpCpiSeqPanelsProps } from "./LabCoachFpCpiSeqPanels";

export function LabCoachSeqView(p: LabCoachFpCpiSeqPanelsProps) {
  const localeId = () => p.locale;
  return (
    <div class="text-[12px]" data-seq-coach data-seq-d={p.seqD()} data-seq-q={p.seqQ()}>
      <div class="mb-0.5 font-650">
        {t("coach.dFfEdge", localeId())}
        <span class="cs-chip cs-chip--xs ml-1" data-seq-d-chip>
          {fpChip("D", String(p.seqD()))}
        </span>
        <span class="cs-chip cs-chip--xs ml-1" data-seq-q-chip>
          {fpChip("Q", String(p.seqQ()))}
        </span>
      </div>
      <p class="mb-1 opacity-80" data-seq-blurb>
        {t(seqBlurbKey(labCoachSeqMatches(p.seqD(), p.seqQ())), localeId())}
      </p>
      <p class="mb-1 text-[12px] opacity-70" data-seq-rule>
        {t("coach.rule.seqEdge", localeId())}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs"
        data-seq-toggle-d
        onClick={() => p.setSeqD((v) => labCoachSeqToggle(v))}
      >
        {t("coach.toggleD", localeId())}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-seq-posedge
        onClick={() => {
          p.setSeqQ(p.seqD());
          p.status(seqCaptureStatus(t("coach.capturedQ", localeId()), p.seqD()));
        }}
      >
        {t("coach.posedgeCapture", localeId())}
      </button>
    </div>
  );
}
