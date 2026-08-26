import { For, Show, type JSX } from "solid-js";
import { addOneWithWrap, toggleBit } from "../lib/bitsCoach";
import { labCoachBitsWrapLabel } from "./labCoachEarlyView";
import {
  labCoachBitChipClass,
  labCoachBitsBin,
  labCoachBitsSigned,
  labCoachBitsTitle,
  labCoachBitsUnsigned,
  labCoachMsbAttr,
} from "./labCoachPipeBitsView";
import type { LabCoachPipeBitsPanelsProps } from "./LabCoachPipeBitsPanels";

export function LabCoachBitsView(p: LabCoachPipeBitsPanelsProps): JSX.Element {
  const bitsSnap = p.bitsSnap;
  return (
    <Show when={p.tab === "bits" && bitsSnap()}>
      <div class="text-[12px]" data-bits-coach data-bits-width={bitsSnap()!.width}>
        <div class="mb-0.5 font-650">
          {p.faceLiving(labCoachBitsTitle(bitsSnap()!.title))}
          <span class="cs-chip cs-chip--xs ml-1" data-bits-hex>
            {bitsSnap()!.hex}
          </span>
        </div>
        <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[12px]" data-bits-values>
          <span class="cs-chip cs-chip--xs" data-bits-u>
            {labCoachBitsUnsigned(bitsSnap()!.unsigned)}
          </span>
          <span class="cs-chip cs-chip--xs" data-bits-s>
            {labCoachBitsSigned(bitsSnap()!.signed)}
          </span>
          <span class="cs-chip cs-chip--xs" data-bits-bin>
            {labCoachBitsBin(bitsSnap()!.bin)}
          </span>
        </div>
        <div class="mb-1 flex flex-wrap gap-0.5 font-mono" data-bits-row>
          <For each={bitsSnap()!.bits}>
            {(b, i) => (
              <button
                type="button"
                class={labCoachBitChipClass(i())}
                data-bits-bit={i()}
                data-bits-msb={labCoachMsbAttr(i())}
                onClick={() => p.setBits(toggleBit(p.bits(), i()))}
              >
                {b}
              </button>
            )}
          </For>
        </div>
        <p class="mb-0.5 opacity-80" data-bits-blurb>
          {p.faceLiving(bitsSnap()!.blurb)}
        </p>
        <p class="mb-1 text-[12px] opacity-70" data-bits-overflow>
          {p.faceLiving(bitsSnap()!.overflowNote)}
        </p>
        <button
          type="button"
          class="cs-btn cs-btn--xs"
          data-bits-add1
          onClick={() => {
            const r = addOneWithWrap(p.bits(), p.locale);
            p.setBits(r.bits);
            p.status(r.note);
          }}
        >
          {labCoachBitsWrapLabel()}
        </button>
      </div>
    </Show>
  );
}
