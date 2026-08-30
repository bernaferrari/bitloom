import { For, Show, type JSX } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { writeRegfile } from "../lib/regfileCoach";
import { labCoachRfLastOp, labCoachToggleBit } from "./labCoachAluIoView";
import { nextRfSel } from "./labCoachNpcRfModel";
import type { LabCoachNpcRfPanelsProps } from "./LabCoachNpcRfPanels";
import { LabCoachMemAluViews } from "./LabCoachMemAluViews";
import { LabCoachNpcShlViews } from "./LabCoachNpcShlViews";

export function LabCoachNpcRfViews(p: LabCoachNpcRfPanelsProps): JSX.Element {
  const localeId = () => p.locale;
  const faceLiving = p.faceLiving;
  const status = p.status;
  const labCoachTab = () => p.tab;

  return (
    <>
      <LabCoachNpcShlViews {...p} />

      <LabCoachMemAluViews {...p} />

      <Show when={labCoachTab() === "rf" && p.rfSnap()}>
        <div
          class="text-[12px]"
          data-rf-coach
          data-rf-width={p.rfSnap()!.width}
          data-rf-we={p.rfSnap()!.we}
        >
          <div class="mb-0.5 font-650">
            {faceLiving(p.rfSnap()!.title)}
            <span class="cs-chip cs-chip--xs ml-1" data-rf-q>
              Q={p.rfSnap()!.q}
            </span>
            <span class="cs-chip cs-chip--xs ml-1" data-rf-last>
              {faceLiving(p.rfSnap()!.lastOp)}
            </span>
          </div>
          <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[12px]" data-rf-slots>
            <For each={p.rfSnap()!.slots}>
              {(bit, i) => (
                <span
                  class={`cs-chip cs-chip--xs ${i() === p.rfSnap()!.sel ? "cs-chip--on" : ""}`}
                  data-rf-slot={i()}
                >
                  R{i()}={bit}
                </span>
              )}
            </For>
          </div>
          <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[12px]" data-rf-ports>
            <span class="cs-chip cs-chip--xs" data-rf-sel-chip>
              SEL={p.rfSnap()!.selBits}
            </span>
            <span class="cs-chip cs-chip--xs" data-rf-d-chip>
              D={p.rfSnap()!.d}
            </span>
            <span class="cs-chip cs-chip--xs" data-rf-we-chip>
              WE={p.rfSnap()!.we}
            </span>
          </div>
          <p class="mb-1 opacity-80" data-rf-blurb>
            {faceLiving(p.rfSnap()!.blurb)}
          </p>
          <button
            type="button"
            class="cs-btn cs-btn--xs"
            data-rf-sel
            onClick={() => p.setRfSel((v) => nextRfSel(v, p.rfWidth()))}
          >
            {t("coach.nextSel", localeId())}
          </button>
          <button
            type="button"
            class="cs-btn cs-btn--xs ml-1"
            data-rf-d
            onClick={() => p.setRfD((v) => labCoachToggleBit(v))}
          >
            {t("coach.toggleD", localeId())}
          </button>
          <button
            type="button"
            class="cs-btn cs-btn--xs ml-1"
            data-rf-we
            onClick={() => p.setRfWe((v) => labCoachToggleBit(v))}
          >
            {t("coach.toggleWe", localeId())}
          </button>
          <button
            type="button"
            class="cs-btn cs-btn--xs ml-1"
            data-rf-clock
            onClick={() => {
              const r = writeRegfile(p.rfSlots(), { sel: p.rfSel(), we: p.rfWe(), d: p.rfD() });
              p.setRfSlots(r.slots);
              p.setRfLast(labCoachRfLastOp(r.wrote, p.rfSel()));
              status(
                r.wrote
                  ? t("coach.rfWrote", localeId()).replace("{slot}", String(p.rfSel()))
                  : t("coach.rfHold", localeId()),
              );
            }}
          >
            {t("coach.posedgeClk", localeId())}
          </button>
        </div>
      </Show>
    </>
  );
}
