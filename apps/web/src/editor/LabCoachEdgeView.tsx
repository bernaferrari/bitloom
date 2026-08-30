import { uiText as t } from "../lib/i18n";
import { edgeY } from "../lib/edgeCoach";
import { edgeClockStatus, edgeLastOp, edgeResetNote, edgeRiseNote } from "./labCoachPathBackModel";
import type { LabCoachPathRunPanelsProps } from "./LabCoachPathRunPanels";

export function LabCoachEdgeView(p: LabCoachPathRunPanelsProps) {
  const localeId = () => p.locale;
  const snap = () => p.edgeSnap()!;
  return (
    <div class="text-[12px]" data-edge-coach data-edge-y={snap().y}>
      <div class="mb-0.5 font-650">
        {p.faceLiving(snap().title)}
        <span class="cs-chip cs-chip--xs ml-1" data-edge-y-chip>
          Y={snap().y}
        </span>
        <span class="cs-chip cs-chip--xs ml-1" data-edge-last>
          {p.faceLiving(snap().lastOp)}
        </span>
      </div>
      <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[12px]" data-edge-state>
        <span class="cs-chip cs-chip--xs" data-edge-a-chip>
          A={snap().a}
        </span>
        <span class="cs-chip cs-chip--xs" data-edge-q-chip>
          Q={snap().q}
        </span>
      </div>
      <p class="mb-0.5 font-mono text-[12px]" data-edge-formula>
        {p.faceLiving(snap().formula)}
      </p>
      <p class="mb-1 opacity-80" data-edge-blurb>
        {p.faceLiving(snap().blurb)}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs"
        data-edge-a
        onClick={() => p.setEdgeA((v) => (v ? 0 : 1) as 0 | 1)}
      >
        {t("coach.toggleA", localeId())}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-edge-clock
        onClick={() => {
          const y = edgeY(p.edgeA(), p.edgeQ());
          p.setEdgeQ(p.edgeA());
          p.setEdgeLast(edgeLastOp(!!y));
          p.status(edgeClockStatus(!!y));
        }}
      >
        {t("coach.posedgeClk", localeId())}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-edge-reset
        onClick={() => {
          p.setEdgeA(0);
          p.setEdgeQ(0);
          p.setEdgeLast("reset");
          p.status(edgeResetNote());
        }}
      >
        {t("coach.reset", localeId())}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-edge-rise-demo
        onClick={() => {
          p.setEdgeA(0);
          p.setEdgeQ(0);
          p.setEdgeLast("armed");
          p.setEdgeA(1);
          p.status(edgeRiseNote());
        }}
      >
        {t("coach.demoRise", localeId())}
      </button>
    </div>
  );
}
