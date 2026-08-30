import { Show, type JSX } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { labCoachToggleBit } from "./labCoachAluIoView";
import { labCoachMemDNextLabel, memClockResult, memHoldDemo } from "./labCoachNpcRfModel";
import { labCoachPinLabel } from "./labCoachMemAluView";
import type { LabCoachNpcRfPanelsProps } from "./LabCoachNpcRfPanels";

export function LabCoachMemView(p: LabCoachNpcRfPanelsProps): JSX.Element {
  const localeId = () => p.locale;
  return (
    <Show when={p.tab === "mem" && p.memSnap()}>
      <div class="text-[12px]" data-mem-coach data-mem-we={p.memSnap()!.we}>
        <div class="mb-0.5 font-650">
          {p.faceLiving(p.memSnap()!.title)}
          <span class="cs-chip cs-chip--xs ml-1" data-mem-q>
            {labCoachPinLabel("Q", p.memSnap()!.q)}
          </span>
          <span class="cs-chip cs-chip--xs ml-1" data-mem-dnext>
            {labCoachMemDNextLabel(p.memSnap()!.dNext)}
          </span>
          <span class="cs-chip cs-chip--xs ml-1" data-mem-last>
            {p.faceLiving(p.memSnap()!.lastOp)}
          </span>
        </div>
        <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[12px]" data-mem-pins>
          <span class="cs-chip cs-chip--xs" data-mem-we-chip>
            {labCoachPinLabel("WE", p.memSnap()!.we)}
          </span>
          <span class="cs-chip cs-chip--xs" data-mem-din-chip>
            {labCoachPinLabel("Din", p.memSnap()!.din)}
          </span>
        </div>
        <p class="mb-0.5 font-mono text-[12px]" data-mem-formula>
          {p.faceLiving(p.memSnap()!.formula)}
        </p>
        <p class="mb-1 opacity-80" data-mem-blurb>
          {p.faceLiving(p.memSnap()!.blurb)}
        </p>
        <button
          type="button"
          class="cs-btn cs-btn--xs"
          data-mem-we
          onClick={() => p.setMemWe((v) => labCoachToggleBit(v))}
        >
          {t("coach.toggleWe", localeId())}
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--xs ml-1"
          data-mem-din
          onClick={() => p.setMemDin((v) => labCoachToggleBit(v))}
        >
          {t("coach.toggleDin", localeId())}
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--xs ml-1"
          data-mem-clock
          onClick={() => {
            const r = memClockResult(p.memWe(), p.memDin(), p.memQ(), p.faceLiving);
            p.setMemQ(r.q);
            p.setMemLast(r.last);
            p.status(r.status);
          }}
        >
          {t("coach.posedgeClk", localeId())}
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--xs ml-1"
          data-mem-hold-demo
          onClick={() => {
            const demo = memHoldDemo();
            p.setMemWe(demo.we);
            p.setMemDin(demo.din);
            p.status(demo.status);
          }}
        >
          {t("coach.proveHold", localeId())}
        </button>
      </div>
    </Show>
  );
}
