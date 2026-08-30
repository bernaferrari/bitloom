import { For, Show, type JSX } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { ringModeForMission, rotateRing, seedRing, shiftIn } from "../lib/ringCoach";
import {
  labCoachRingHotLabel,
  labCoachRingOneHotAttr,
  labCoachRingPosedgeNote,
  labCoachRingSeedNote,
  labCoachRingTitle,
} from "./labCoachSeqMemView";
import {
  labCoachIsShiftMode,
  labCoachPinLabel,
  labCoachRingBitLabel,
  labCoachToggleBit,
} from "./labCoachRomRingView";
import type { LabCoachRomRingPanelsProps } from "./LabCoachRomRingPanels";

export function LabCoachRingView(p: LabCoachRomRingPanelsProps): JSX.Element {
  const localeId = () => p.locale;
  const ringSnap = p.ringSnap;
  return (
    <Show when={p.tab === "ring" && ringSnap()}>
      <div
        class="text-[12px]"
        data-ring-coach
        data-ring-mode={ringSnap()!.mode}
        data-ring-onehot={labCoachRingOneHotAttr(ringSnap()!.oneHot)}
      >
        <div class="mb-0.5 font-650">
          {p.faceLiving(labCoachRingTitle(ringSnap()!.title))}
          <span class="cs-chip cs-chip--xs ml-1" data-ring-mode-chip>
            {ringSnap()!.mode}
          </span>
          <span class="cs-chip cs-chip--xs ml-1" data-ring-hot>
            {labCoachRingHotLabel(ringSnap()!.oneHot, ringSnap()!.popcount)}
          </span>
        </div>
        <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[12px]" data-ring-bits>
          <For each={ringSnap()!.q}>
            {(b, i) => (
              <span class="cs-chip cs-chip--xs" data-ring-q={i()}>
                {labCoachRingBitLabel(i(), b)}
              </span>
            )}
          </For>
        </div>
        <p class="mb-0.5 font-mono text-[12px]" data-ring-line>
          {p.faceLiving(ringSnap()!.bitsLine)}
        </p>
        <p class="mb-1 opacity-80" data-ring-blurb>
          {p.faceLiving(ringSnap()!.blurb)}
        </p>
        <Show when={labCoachIsShiftMode(ringSnap()!.mode)}>
          <button
            type="button"
            class="cs-btn cs-btn--xs mr-1"
            data-ring-si
            onClick={() => p.setRingSi((v) => labCoachToggleBit(v))}
          >
            {labCoachPinLabel("SI", p.ringSi())}
          </button>
        </Show>
        <button
          type="button"
          class="cs-btn cs-btn--xs"
          data-ring-edge
          onClick={() => {
            const mode = ringModeForMission(p.missionId ?? "");
            if (labCoachIsShiftMode(mode)) p.setRingQ(shiftIn(p.ringQ(), p.ringSi()));
            else p.setRingQ(rotateRing(p.ringQ()));
            p.status(labCoachRingPosedgeNote());
          }}
        >
          {t("coach.posedge", localeId())}
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--xs ml-1"
          data-ring-seed
          onClick={() => {
            p.setRingQ(seedRing(3));
            p.status(labCoachRingSeedNote());
          }}
        >
          {t("coach.seed100", localeId())}
        </button>
      </div>
    </Show>
  );
}
