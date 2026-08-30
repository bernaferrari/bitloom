import { uiText as t } from "../lib/i18n";
import { nandMatchLabel, toggleBit01 } from "./labCoachPathRunModel";
import { matchAttr, nandBoth1Note, nandDeMorganLine, nandGateLine } from "./labCoachPathFrontModel";
import type { LabCoachPathRunPanelsProps } from "./LabCoachPathRunPanels";

export function LabCoachNandView(p: LabCoachPathRunPanelsProps) {
  const localeId = () => p.locale;
  const snap = () => p.nandSnap()!;
  return (
    <div class="text-[12px]" data-nand-coach data-nand-match={matchAttr(!!snap().match)}>
      <div class="mb-0.5 font-650">
        {p.faceLiving(snap().title)}
        <span class="cs-chip cs-chip--xs ml-1" data-nand-y>
          Y={snap().nand}
        </span>
        <span class="cs-chip cs-chip--xs ml-1" data-nand-match>
          {nandMatchLabel(snap().match, localeId())}
        </span>
      </div>
      <p class="mb-0.5 font-mono" data-nand-formula>
        {p.faceLiving(snap().formula)}
      </p>
      <div class="mb-1 flex flex-wrap gap-1 font-mono text-[12px]" data-nand-vals>
        <span class="cs-chip cs-chip--xs" data-nand-gate>
          {nandGateLine(snap().nand)}
        </span>
        <span class="cs-chip cs-chip--xs" data-nand-dm>
          {nandDeMorganLine(snap().demorgan)}
        </span>
      </div>
      <p class="mb-1 opacity-80" data-nand-blurb>
        {p.faceLiving(snap().blurb)}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs"
        data-nand-a
        onClick={() => p.setNandA((v) => toggleBit01(v))}
      >
        A={p.nandA()}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-nand-b
        onClick={() => p.setNandB((v) => toggleBit01(v))}
      >
        B={p.nandB()}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-nand-both1
        onClick={() => {
          p.setNandA(1);
          p.setNandB(1);
          p.status(nandBoth1Note());
        }}
      >
        {t("coach.abEq1", localeId())}
      </button>
    </div>
  );
}
