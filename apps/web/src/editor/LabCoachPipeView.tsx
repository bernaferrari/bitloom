import { For, Show, type JSX } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { buildPipeSnapshot, nextPipeScenario } from "../lib/pipeCoach";
import { labCoachPipeBubbleAttr, labCoachPipeStageCell } from "./labCoachEarlyView";
import {
  labCoachCpiLabel,
  labCoachPipeHeading,
  labCoachStageCellLabel,
  labCoachStageChipClass,
} from "./labCoachPipeBitsView";
import type { LabCoachPipeBitsPanelsProps } from "./LabCoachPipeBitsPanels";

export function LabCoachPipeView(p: LabCoachPipeBitsPanelsProps): JSX.Element {
  const localeId = () => p.locale;
  const pipeSnap = p.pipeSnap;
  return (
    <Show when={p.tab === "pipe" && pipeSnap()}>
      <div
        class="text-[12px] leading-snug"
        data-pipe-coach
        data-pipe-stages
        data-pipe-hazard={pipeSnap()!.hazard}
      >
        <div class="mb-0.5 font-650">
          {labCoachPipeHeading(t("coach.sec.pipe", localeId()), p.faceLiving(pipeSnap()!.title))}
          <span class="cs-chip cs-chip--xs ml-1" data-pipe-cpi>
            {labCoachCpiLabel(pipeSnap()!.cpi)}
          </span>
          <span class="cs-chip cs-chip--xs ml-1" data-pipe-stalls>
            {t("coach.chip.stall", localeId())} {pipeSnap()!.stalls}
          </span>
        </div>
        <div class="mb-1 flex flex-wrap gap-1" data-pipe-stage-row>
          <For each={pipeSnap()!.stages}>
            {(s) => (
              <span
                class={labCoachStageChipClass(s.bubble)}
                data-pipe-stage={s.name}
                data-pipe-bubble={labCoachPipeBubbleAttr(s.bubble)}
              >
                {labCoachStageCellLabel(s.name, labCoachPipeStageCell(s))}
              </span>
            )}
          </For>
        </div>
        <p class="mb-0.5 opacity-80" data-pipe-blurb>
          {p.faceLiving(pipeSnap()!.blurb)}
        </p>
        <p class="mb-0.5 text-[12px] opacity-70" data-pipe-fix>
          {t("coach.fixLabel", localeId())}: {p.faceLiving(pipeSnap()!.fix)}
        </p>
        <p class="mb-1 text-[12px] opacity-70" data-pipe-cpi-blurb>
          {p.faceLiving(pipeSnap()!.cpiBlurb)}
        </p>
        <label class="mb-1 flex items-center gap-1" data-pipe-forward-label>
          <input
            type="checkbox"
            checked={p.pipeForward()}
            data-pipe-forward-toggle
            onChange={(e) => p.setPipeForward(e.currentTarget.checked)}
          />
          {t("coach.forwarding", localeId())}
        </label>
        <button
          type="button"
          class="cs-btn cs-btn--xs"
          data-pipe-next
          onClick={() => {
            const n = nextPipeScenario(p.pipeScenario());
            p.setPipeScenario(n);
            p.status(buildPipeSnapshot(n, p.pipeForward(), localeId()).title);
          }}
        >
          {t("coach.nextHazard", localeId())}
        </button>
      </div>
    </Show>
  );
}
