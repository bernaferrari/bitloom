import { For, Show, type JSX } from "solid-js";
import { t } from "../lib/i18n";
import { toggleMajInput } from "../lib/majorityCoach";
import {
  labCoachBitFlipNote,
  labCoachChipOn,
  labCoachFlagAttr,
  labCoachMajRowKey,
  labCoachMajRowLabel,
  labCoachMajSop,
  labCoachMajTermLabel,
  labCoachMajTitle,
  labCoachPinLabel,
} from "./labCoachLogicView";
import type { LabCoachMidPanelsProps } from "./LabCoachMidPanels";

export function LabCoachMajView(p: LabCoachMidPanelsProps): JSX.Element {
  const localeId = () => p.locale;
  return (
    <Show when={p.tab === "maj" && p.majSnap()}>
      <div class="text-[12px]" data-maj-coach data-maj-tt data-maj-y={p.majSnap()!.y}>
        <div class="mb-0.5 font-650">
          {p.faceLiving(labCoachMajTitle(p.majSnap()!.title))}
          <span class="cs-chip cs-chip--xs ml-1" data-maj-y-chip>
            {labCoachPinLabel("Y", p.majSnap()!.y)}
          </span>
          <span class="cs-chip cs-chip--xs ml-1" data-maj-ones>
            {t("coach.chip.ones", localeId())} {p.majSnap()!.onesCount}
          </span>
        </div>
        <div class="mb-0.5 font-mono text-[12px]" data-maj-sop>
          {labCoachMajSop(p.majSnap()!.sop)}
        </div>
        <div class="mb-0.5 flex flex-wrap gap-1" data-maj-terms>
          <For each={p.majSnap()!.terms}>
            {(term) => (
              <span
                class={labCoachChipOn(term.on)}
                data-maj-term={term.id}
                data-maj-term-on={labCoachFlagAttr(term.on)}
              >
                {labCoachMajTermLabel(term.expr, term.on)}
              </span>
            )}
          </For>
        </div>
        <div class="mb-1 grid grid-cols-4 gap-0.5 font-mono text-[12px]" data-maj-rows>
          <For each={p.majSnap()!.rows}>
            {(r) => (
              <span
                class={labCoachChipOn(r.active)}
                data-maj-row={labCoachMajRowKey(r)}
              >
                {labCoachMajRowLabel(r)}
              </span>
            )}
          </For>
        </div>
        <p class="mb-0.5 opacity-80" data-maj-blurb>
          {p.faceLiving(p.majSnap()!.blurb)}
        </p>
        <p class="mb-1 text-[12px] opacity-70" data-maj-pla>
          {p.faceLiving(p.majSnap()!.plaLine)}
        </p>
        <For each={["a", "b", "c"] as const}>
          {(k) => (
            <button
              type="button"
              class="cs-btn cs-btn--xs mr-1"
              data-maj-toggle={k}
              onClick={() => {
                p.setMajIn(toggleMajInput(p.majIn(), k));
                p.status(labCoachBitFlipNote(t("coach.bitFlipped", localeId()), k));
              }}
            >
              {labCoachPinLabel(k.toUpperCase(), p.majIn()[k])}
            </button>
          )}
        </For>
      </div>
    </Show>
  );
}
