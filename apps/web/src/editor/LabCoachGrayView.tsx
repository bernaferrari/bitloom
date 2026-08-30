import { For, Show, type JSX } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { graySingleBitLabel } from "./labCoachMidModel";
import {
  labCoachChipOn,
  labCoachFlagAttr,
  labCoachGrayTitle,
  labCoachHasFlips,
  labCoachIndexLabel,
} from "./labCoachLogicView";
import type { LabCoachMidPanelsProps } from "./LabCoachMidPanels";

export function LabCoachGrayView(p: LabCoachMidPanelsProps): JSX.Element {
  const localeId = () => p.locale;
  return (
    <Show when={p.tab === "gray" && p.graySnap()}>
      <div
        class="text-[12px]"
        data-gray-coach
        data-gray-single={labCoachFlagAttr(p.graySnap()!.singleBit)}
      >
        <div class="mb-0.5 font-650">
          {p.faceLiving(labCoachGrayTitle(p.graySnap()!.title))}
          <span class="cs-chip cs-chip--xs ml-1" data-gray-index>
            {labCoachIndexLabel(p.graySnap()!.index)}
          </span>
          <span class="cs-chip cs-chip--xs ml-1" data-gray-single-chip>
            {p.faceLiving(graySingleBitLabel(p.graySnap()!.singleBit))}
          </span>
        </div>
        <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[12px]" data-gray-bits>
          <span class="cs-chip cs-chip--xs" data-gray-bin>
            {t("coach.grayBin", localeId())} {p.graySnap()!.binBits}
          </span>
          <span class="cs-chip cs-chip--xs" data-gray-code>
            {t("coach.grayCode", localeId())} {p.graySnap()!.grayBits}
          </span>
          <span class="cs-chip cs-chip--xs" data-gray-prev>
            {t("coach.grayPrev", localeId())} {p.graySnap()!.prevGrayBits}
          </span>
        </div>
        <Show when={labCoachHasFlips(p.graySnap()!.flipped)}>
          <div class="mb-0.5 text-[12px]" data-gray-flips>
            {t("coach.grayFlips", localeId()).replace("{bits}", p.graySnap()!.flipped.join(","))}
          </div>
        </Show>
        <div class="mb-1 flex flex-wrap gap-0.5 font-mono text-[12px]" data-gray-seq>
          <For each={p.graySnap()!.sequence}>
            {(row) => (
              <span class={labCoachChipOn(row.i === p.graySnap()!.index)} data-gray-seq-i={row.i}>
                {row.bits}
              </span>
            )}
          </For>
        </div>
        <p class="mb-1 opacity-80" data-gray-blurb>
          {p.faceLiving(p.graySnap()!.blurb)}
        </p>
        <button
          type="button"
          class="cs-btn cs-btn--xs"
          data-gray-step-btn
          onClick={() => p.setGrayIndex((n) => n + 1)}
        >
          {t("coach.step", localeId())}
        </button>
      </div>
    </Show>
  );
}
