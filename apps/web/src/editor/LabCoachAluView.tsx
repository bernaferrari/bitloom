import { For, Show, type JSX } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { nextAluOp } from "../lib/aluCoach";
import { labCoachToggleBit } from "./labCoachAluIoView";
import { ALU_LANES, labCoachAluLaneOn } from "./labCoachNpcRfModel";
import {
  labCoachAluLaneClass,
  labCoachAluLaneIndex,
  labCoachPinLabel,
  labCoachShowAluCout,
} from "./labCoachMemAluView";
import type { LabCoachNpcRfPanelsProps } from "./LabCoachNpcRfPanels";

export function LabCoachAluView(p: LabCoachNpcRfPanelsProps): JSX.Element {
  const localeId = () => p.locale;
  return (
    <Show when={p.tab === "alu" && p.aluSnap()}>
      <div class="text-[12px]" data-alu-coach data-alu-op={p.aluSnap()!.op}>
        <div class="mb-0.5 font-650">
          {p.faceLiving(p.aluSnap()!.title)}
          <span class="cs-chip cs-chip--xs ml-1" data-alu-op-name>
            {p.aluSnap()!.opName}
          </span>
          <span class="cs-chip cs-chip--xs ml-1" data-alu-y>
            {labCoachPinLabel("Y", p.aluSnap()!.y)}
          </span>
          <Show when={labCoachShowAluCout(p.aluSnap()!.op)}>
            <span class="cs-chip cs-chip--xs ml-1" data-alu-cout>
              {labCoachPinLabel("Cout", p.aluSnap()!.cout)}
            </span>
          </Show>
        </div>
        <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[12px]" data-alu-lanes>
          <For each={ALU_LANES}>
            {(name, i) => (
              <button
                type="button"
                class={labCoachAluLaneClass(labCoachAluLaneOn(p.aluOp(), i()))}
                data-alu-lane={i()}
                onClick={() => p.setAluOp(labCoachAluLaneIndex(i()))}
              >
                {name}
              </button>
            )}
          </For>
        </div>
        <p class="mb-0.5 font-mono text-[12px]" data-alu-formula>
          {p.faceLiving(p.aluSnap()!.formula)}
        </p>
        <p class="mb-1 opacity-80" data-alu-blurb>
          {p.faceLiving(p.aluSnap()!.blurb)}
        </p>
        <button
          type="button"
          class="cs-btn cs-btn--xs"
          data-alu-a
          onClick={() => p.setAluA((v) => labCoachToggleBit(v))}
        >
          {labCoachPinLabel("A", p.aluA())}
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--xs ml-1"
          data-alu-b
          onClick={() => p.setAluB((v) => labCoachToggleBit(v))}
        >
          {labCoachPinLabel("B", p.aluB())}
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--xs ml-1"
          data-alu-op
          onClick={() => p.setAluOp(nextAluOp(p.aluOp()))}
        >
          {t("coach.nextOp", localeId())}
        </button>
      </div>
    </Show>
  );
}
