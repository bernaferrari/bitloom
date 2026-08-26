import { For, Show } from "solid-js";
import { boardDecisionSupportTopic } from "./boardDecisionOverlaysModel";
import type { BoardDecisionOverlaysProps } from "./BoardDecisionOverlays";

export function BoardDecisionWallOverlay(props: BoardDecisionOverlaysProps) {
  return (
    <Show when={props.wall} keyed>
      {(wall) => (
        <div class="pointer-events-auto absolute bottom-14 right-3 z-30" data-wall-meter>
          <div class="mb-0.5 text-[12px] font-650 opacity-90" data-wall-job>
            {wall.jobTitle}
          </div>
          <div class="flex flex-wrap gap-1">
            <For each={wall.chips}>
              {(chip) => <span class="cs-chip cs-chip--xs">{chip.label}</span>}
            </For>
          </div>
          <Show when={wall.stampBlurb}>
            <div
              class="mt-0.5 max-w-[220px] text-[12px] leading-snug opacity-85"
              data-wall-stamp-blurb
            >
              {wall.stampBlurb}
            </div>
            <button
              type="button"
              class="cs-btn cs-btn--xs mt-1"
              data-width-stamp
              onClick={props.onStamp}
            >
              {wall.stampLabel}
            </button>
            <button
              type="button"
              class="cs-btn cs-btn--xs mt-1 ml-1"
              data-width-chain
              onClick={props.onChain}
            >
              {wall.chainLabel}
            </button>
          </Show>
          <button
            type="button"
            class="cs-btn cs-btn--xs mt-1 w-full"
            data-wall-meter-support-faq
            onClick={() => props.onOpenSupport(boardDecisionSupportTopic("wall"))}
          >
            {wall.support}
          </button>
          <Show when={props.tip} keyed>
            {(tip) => (
              <div
                class="mt-1 max-w-[200px] rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1 text-[12px] leading-snug"
                data-width-wall-tip
                data-width-wall-tip-mission={tip.missionId}
              >
                <div class="font-650 opacity-90" data-width-wall-tip-goal>
                  {tip.goal}
                </div>
                <div class="opacity-85" data-width-wall-tip-blurb>
                  {wall.tipBlurb}
                </div>
                <button
                  type="button"
                  class="cs-btn cs-btn--xs mt-1 w-full"
                  data-width-wall-tip-support-faq
                  onClick={() => props.onOpenSupport(boardDecisionSupportTopic("wallTip"))}
                >
                  {wall.tipSupport}
                </button>
              </div>
            )}
          </Show>
        </div>
      )}
    </Show>
  );
}
