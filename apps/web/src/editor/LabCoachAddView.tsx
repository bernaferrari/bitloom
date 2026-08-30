import { Show, type JSX } from "solid-js";
import { uiText as t } from "../lib/i18n";
import {
  addArithTitle,
  addCompareKind,
  addCompareTitle,
  addMatchPins,
  isAddArithMode,
  isAddCompareMode,
  isFullAddMode,
  labCoachPinLabel,
  labCoachToggleBit,
} from "./labCoachAluIoView";
import type { LabCoachAluIoPanelsProps } from "./LabCoachAluIoPanels";

export function LabCoachAddView(p: LabCoachAluIoPanelsProps): JSX.Element {
  const localeId = () => p.locale;
  const addSnap = p.addSnap;
  return (
    <Show when={p.tab === "add" && addSnap()}>
      <div class="text-[12px]" data-add-coach data-add-mode={addSnap()!.mode}>
        <p class="mb-1 text-[12px] text-sky-100/90" data-add-rule>
          {t("coach.rule.addStamp", localeId())}
        </p>
        <Show when={isAddCompareMode(addSnap()!.mode)}>
          <div>
            <div class="mb-0.5 font-650">
              {p.faceLiving(addCompareTitle(addSnap()!.title, addSnap()!.y))}
              <span class="cs-chip cs-chip--xs ml-1" data-add-y>
                {p.faceLiving(addCompareKind(addSnap()!.mode)!)}={addSnap()!.y}
              </span>
            </div>
            <p class="mb-0.5 font-mono" data-add-formula>
              {p.faceLiving(addSnap()!.formula)}
            </p>
            <p class="mb-1 opacity-80" data-add-blurb>
              {p.faceLiving(addSnap()!.blurb)}
            </p>
            <button
              type="button"
              class="cs-btn cs-btn--xs"
              data-add-a
              onClick={() => p.setAddA((v) => labCoachToggleBit(v))}
            >
              {labCoachPinLabel("A", p.addA())}
            </button>
            <button
              type="button"
              class="cs-btn cs-btn--xs ml-1"
              data-add-b
              onClick={() => p.setAddB((v) => labCoachToggleBit(v))}
            >
              {labCoachPinLabel("B", p.addB())}
            </button>
            <button
              type="button"
              class="cs-btn cs-btn--xs ml-1"
              data-add-match
              onClick={() => {
                const pins = addMatchPins();
                p.setAddA(pins.a);
                p.setAddB(pins.b);
              }}
            >
              {t("coach.abEq1", localeId())}
            </button>
          </div>
        </Show>
        <Show when={isAddArithMode(addSnap()!.mode)}>
          <div>
            <div class="mb-0.5 font-650">
              {p.faceLiving(addArithTitle(addSnap()!.title, addSnap()!.sum, addSnap()!.cout))}
            </div>
            <p class="mb-0.5 font-mono" data-add-formula>
              {p.faceLiving(addSnap()!.formula)}
            </p>
            <p class="mb-1 opacity-80" data-add-blurb>
              {p.faceLiving(addSnap()!.blurb)}
            </p>
            <button
              type="button"
              class="cs-btn cs-btn--xs"
              data-add-a
              onClick={() => p.setAddA((v) => labCoachToggleBit(v))}
            >
              {labCoachPinLabel("A", p.addA())}
            </button>
            <button
              type="button"
              class="cs-btn cs-btn--xs ml-1"
              data-add-b
              onClick={() => p.setAddB((v) => labCoachToggleBit(v))}
            >
              {labCoachPinLabel("B", p.addB())}
            </button>
            <Show when={isFullAddMode(addSnap()!.mode)}>
              <button
                type="button"
                class="cs-btn cs-btn--xs ml-1"
                data-add-cin
                onClick={() => p.setAddCin((v) => labCoachToggleBit(v))}
              >
                {labCoachPinLabel("Cin", p.addCin())}
              </button>
            </Show>
          </div>
        </Show>
      </div>
    </Show>
  );
}
