import { For, Show, type JSX } from "solid-js";
import { t } from "../lib/i18n";
import { togglePri } from "../lib/priEncCoach";
import { labCoachSrKind } from "./labCoachSeqMemView";
import {
  labCoachChipOn,
  labCoachPinLabel,
  labCoachPriBothInputs,
  labCoachPriBothNote,
  labCoachPriRow,
  labCoachPriRowKey,
  labCoachPriV,
  labCoachPriY,
} from "./labCoachMutexSrView";
import type { LabCoachMutexSrPanelsProps } from "./LabCoachMutexSrPanels";
import { LabCoachJkView } from "./LabCoachJkView";
import { LabCoachSrLatchView } from "./LabCoachSrLatchView";

export function LabCoachPriSrViews(p: LabCoachMutexSrPanelsProps): JSX.Element {
  const localeId = () => p.locale;
  const priSnap = p.priSnap;
  return (
    <>
          <Show when={p.tab === "pri" && priSnap()}>
            <div class="text-[12px]" data-pri-coach data-pri-code={p.faceLiving(priSnap()!.code)}>
              <div class="mb-0.5 font-650">
                {p.faceLiving(priSnap()!.title)}
                <span class="cs-chip cs-chip--xs ml-1" data-pri-y>
                  {labCoachPriY(priSnap()!.y1, priSnap()!.y0)}
                </span>
                <span class="cs-chip cs-chip--xs ml-1" data-pri-v>
                  {labCoachPriV(priSnap()!.v)}
                </span>
              </div>
              <div class="mb-1 grid grid-cols-2 gap-0.5 font-mono text-[12px]" data-pri-table>
                <For each={priSnap()!.table}>
                  {(r) => (
                    <span
                      class={labCoachChipOn(r.active)}
                      data-pri-row={labCoachPriRowKey(r.a, r.b)}
                    >
                      {labCoachPriRow(r)}
                    </span>
                  )}
                </For>
              </div>
              <p class="mb-1 opacity-80" data-pri-blurb>
                {p.faceLiving(priSnap()!.blurb)}
              </p>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-pri-a
                onClick={() => p.setPriIn(togglePri(p.priIn(), "a"))}
              >
                {labCoachPinLabel("A", p.priIn().a)}
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-pri-b
                onClick={() => p.setPriIn(togglePri(p.priIn(), "b"))}
              >
                {labCoachPinLabel("B", p.priIn().b)}
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-pri-both
                onClick={() => {
                  p.setPriIn(labCoachPriBothInputs());
                  p.status(labCoachPriBothNote());
                }}
              >{t("coach.bothReq", localeId())}</button>
            </div>
          </Show>

          <Show when={p.tab === "sr" && p.srSnap()}>
            <div class="text-[12px]" data-sr-coach data-sr-kind={labCoachSrKind(p.srIsJk())}>
              <Show when={p.srIsJk() && p.jkSnap()} fallback={<LabCoachSrLatchView {...p} />}>
                <LabCoachJkView {...p} />
              </Show>
            </div>
          </Show>
    </>
  );
}
