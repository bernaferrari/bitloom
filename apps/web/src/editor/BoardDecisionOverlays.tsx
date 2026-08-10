import { For, Show } from "solid-js";
import type { BoardTip } from "./BoardProgressToasts";

export interface BoardDecisionOverlaysProps {
  wall: {
    jobTitle: string;
    chips: readonly { label: string }[];
    stampBlurb: string | null;
    stampLabel: string;
    chainLabel: string;
    support: string;
    tipBlurb: string;
    tipSupport: string;
  } | null;
  path: {
    kicker: string;
    title: string;
    description: string;
    goal: string;
    blurb: string;
    tipSupport: string;
    continueLabel: string;
    allPathsLabel: string;
    support: string;
  } | null;
  tip: BoardTip | null;
  onStamp: () => void;
  onChain: () => void;
  onContinuePath: () => void;
  onShowPaths: () => void;
  onOpenSupport: (topic: "factory" | "hierarchy" | "pathChoice") => void;
}

export function BoardDecisionOverlays(props: BoardDecisionOverlaysProps) {
  return (
    <>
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
              onClick={() => props.onOpenSupport("factory")}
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
                    onClick={() => props.onOpenSupport("hierarchy")}
                  >
                    {wall.tipSupport}
                  </button>
                </div>
              )}
            </Show>
          </div>
        )}
      </Show>
      <Show when={props.path} keyed>
        {(path) => (
          <div
            class="cs-toast-wrap pointer-events-none absolute inset-x-0 top-20 z-50 flex justify-center"
            data-path-choice-toast
          >
            <div
              class="cs-toast pointer-events-auto flex max-w-[min(400px,92vw)] flex-col gap-2"
              role="status"
            >
              <div>
                <span class="cs-toast-kicker">{path.kicker}</span>
                <span class="cs-toast-title">{path.title}</span>
                <span class="cs-toast-next">{path.description}</span>
                <div
                  class="mt-1 rounded border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-[12px] leading-snug"
                  data-path-choice-tip
                >
                  <div class="font-650 opacity-90" data-path-choice-tip-goal>
                    {path.goal}
                  </div>
                  <div class="opacity-85" data-path-choice-tip-blurb>
                    {path.blurb}
                  </div>
                  <button
                    type="button"
                    class="cs-btn cs-btn--xs mt-1 w-full"
                    data-path-choice-tip-support-faq
                    onClick={() => props.onOpenSupport("pathChoice")}
                  >
                    {path.tipSupport}
                  </button>
                </div>
              </div>
              <button
                type="button"
                class="cs-btn cs-btn--sm w-full"
                data-path-continue
                data-path-pick="logic_only"
                onClick={props.onContinuePath}
              >
                {path.continueLabel}
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--sm w-full"
                data-path-open-quest
                data-path-see-all
                onClick={props.onShowPaths}
              >
                {path.allPathsLabel}
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--sm w-full"
                data-path-choice-support-faq
                onClick={() => props.onOpenSupport("pathChoice")}
              >
                {path.support}
              </button>
            </div>
          </div>
        )}
      </Show>
    </>
  );
}
