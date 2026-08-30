import { Show, type JSX } from "solid-js";
import { uiText as t } from "../lib/i18n";
import {
  labCoachLaneClass,
  labCoachPinLabel,
  labCoachToggleBit,
  muxLaneOn,
  muxPathLabel,
  muxProveNote,
  muxProvePins,
} from "./labCoachAluIoView";
import type { LabCoachAluIoPanelsProps } from "./LabCoachAluIoPanels";

export function LabCoachMuxView(p: LabCoachAluIoPanelsProps): JSX.Element {
  const localeId = () => p.locale;
  const muxSnap = p.muxSnap;
  return (
    <Show when={p.tab === "mux" && muxSnap()}>
      <div class="text-[12px]" data-mux-coach data-mux-s={muxSnap()!.s} data-mux-y={muxSnap()!.y}>
        <div class="mb-0.5 font-650">
          {p.faceLiving(muxSnap()!.title)}
          <span class="cs-chip cs-chip--xs ml-1" data-mux-y-chip>
            {labCoachPinLabel("Y", muxSnap()!.y)}
          </span>
          <span class="cs-chip cs-chip--xs ml-1" data-mux-path>
            {p.faceLiving(muxPathLabel(muxSnap()!.s))}
          </span>
        </div>
        <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[12px]" data-mux-pins>
          <span class={labCoachLaneClass(muxLaneOn(muxSnap()!.s, "A"))} data-mux-lane-a>
            {labCoachPinLabel("A", muxSnap()!.a)}
          </span>
          <span class={labCoachLaneClass(muxLaneOn(muxSnap()!.s, "B"))} data-mux-lane-b>
            {labCoachPinLabel("B", muxSnap()!.b)}
          </span>
          <span class="cs-chip cs-chip--xs" data-mux-s-chip>
            {labCoachPinLabel("S", muxSnap()!.s)}
          </span>
        </div>
        <p class="mb-0.5 font-mono text-[12px]" data-mux-formula>
          {p.faceLiving(muxSnap()!.formula)}
        </p>
        <p class="mb-1 opacity-80" data-mux-blurb>
          {p.faceLiving(muxSnap()!.blurb)}
        </p>
        <button
          type="button"
          class="cs-btn cs-btn--xs"
          data-mux-a
          onClick={() => p.setMuxA((v) => labCoachToggleBit(v))}
        >
          {t("coach.toggleA", localeId())}
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--xs ml-1"
          data-mux-b
          onClick={() => p.setMuxB((v) => labCoachToggleBit(v))}
        >
          {t("coach.toggleB", localeId())}
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--xs ml-1"
          data-mux-s
          onClick={() => p.setMuxS((v) => labCoachToggleBit(v))}
        >
          {t("coach.toggleS", localeId())}
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--xs ml-1"
          data-mux-prove
          onClick={() => {
            const pins = muxProvePins();
            p.setMuxA(pins.a);
            p.setMuxB(pins.b);
            p.setMuxS(pins.s);
            p.status(muxProveNote());
          }}
        >
          {t("coach.proveS0", localeId())}
        </button>
      </div>
    </Show>
  );
}
