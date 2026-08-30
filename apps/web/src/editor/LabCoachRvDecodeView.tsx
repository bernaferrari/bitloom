import { uiText as t } from "../lib/i18n";
import { toggleRvS } from "./labCoachMidModel";
import { labCoachRvLaneOn, labCoachRvNibble } from "./labCoachRvHsView";
import {
  labCoachPinLabel,
  labCoachRvHeading,
  labCoachRvLaneClass,
  labCoachRvLaneName,
} from "./labCoachRvViewModel";
import type { LabCoachMidPanelsProps } from "./LabCoachMidPanels";
import { nextNibble } from "./labCoachMidModel";

export function LabCoachRvDecodeView(p: LabCoachMidPanelsProps) {
  const localeId = () => p.locale;
  const lane = p.rvDecodeLane()!;
  return (
    <div>
      <div class="mb-0.5 font-650">
        {p.faceLiving(labCoachRvHeading(lane.title, lane.op))}
        <span class="cs-chip cs-chip--xs ml-1" data-rv-funct>
          {labCoachPinLabel("S", lane.s)}
        </span>
        <span class="cs-chip cs-chip--xs ml-1" data-rv-y>
          {labCoachPinLabel("Y", lane.y)}
        </span>
      </div>
      <p class="mb-0.5 font-mono" data-rv-decode-line>
        {p.faceLiving(lane.formula)}
      </p>
      <div class="mb-1 flex flex-wrap gap-1 text-[12px]" data-rv-lanes>
        <span
          class={labCoachRvLaneClass(labCoachRvLaneOn(lane.s, 0))}
          data-rv-lane={labCoachRvLaneName(0)}
        >
          {t("coach.s0xor", localeId())}
        </span>
        <span
          class={labCoachRvLaneClass(labCoachRvLaneOn(lane.s, 1))}
          data-rv-lane={labCoachRvLaneName(1)}
        >
          {t("coach.s1or", localeId())}
        </span>
      </div>
      <p class="mb-1 opacity-80" data-rv-blurb>
        {p.faceLiving(lane.blurb)}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs"
        data-rv-a
        onClick={() => p.setRvA(nextNibble)}
      >
        {labCoachPinLabel("A", labCoachRvNibble(p.rvA()))}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-rv-b
        onClick={() => p.setRvB(nextNibble)}
      >
        {labCoachPinLabel("B", labCoachRvNibble(p.rvB()))}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--xs ml-1"
        data-rv-s
        data-rv-branch-toggle
        onClick={() => p.setRvFunct(toggleRvS(p.rvFunct()))}
      >
        {t("coach.toggleS", localeId())}
      </button>
    </div>
  );
}
