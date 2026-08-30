import { For, Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import {
  labCoachFsmActiveAttr,
  labCoachFsmIsMealy,
  labCoachFsmNodeLabel,
  labCoachFsmTraceTail,
} from "./labCoachPipeBitsView";
import { fsmStateLine } from "./labCoachFsmModel";
import type { LabCoachFsmViewProps } from "./LabCoachFsmView";

export function LabCoachFsmHeader(p: LabCoachFsmViewProps) {
  const localeId = () => p.locale;
  const snap = () => p.fsmSnap()!;
  const stateLine = () => fsmStateLine(snap().stateId, snap().input);
  return (
    <>
      <div class="mb-0.5 font-650">
        {t("coach.sec.fsm", localeId())} · {p.faceLiving(snap().title)}
        <span class="cs-chip cs-chip--xs ml-1" data-fsm-y>
          Y={snap().lastY}
        </span>
        <Show when={labCoachFsmIsMealy(snap().machine)}>
          <span class="cs-chip cs-chip--xs ml-1" data-fsm-mealy>
            {t("coach.mealy", localeId())}
          </span>
        </Show>
      </div>
      <div class="mb-0.5 flex flex-wrap gap-0.5 font-mono text-[12px]" data-fsm-graph>
        <For each={snap().nodes}>
          {(n) => (
            <span
              class={`cs-chip cs-chip--xs ${n.id === snap().stateId ? "cs-chip--on" : ""}`}
              data-fsm-node={n.id}
              data-fsm-active={labCoachFsmActiveAttr(n.id === snap().stateId)}
            >
              {labCoachFsmNodeLabel(n.label, n.out)}
            </span>
          )}
        </For>
      </div>
      <div class="mb-0.5 font-mono text-[12px]" data-fsm-state>
        {t("coach.chip.state", localeId())} {stateLine().stateId} · {t("coach.chip.in", localeId())}{" "}
        {stateLine().input}
      </div>
      <p class="mb-0.5 opacity-80" data-fsm-blurb>
        {p.faceLiving(snap().blurb)}
      </p>
      <p class="mb-1 text-[12px] text-sky-100/90" data-fsm-why>
        {p.faceLiving(snap().whyState)}
      </p>
      <Show when={snap().trace.length > 0}>
        <div class="mb-1 font-mono text-[12px] opacity-70" data-fsm-trace>
          {labCoachFsmTraceTail(snap().trace)}
        </div>
      </Show>
    </>
  );
}
