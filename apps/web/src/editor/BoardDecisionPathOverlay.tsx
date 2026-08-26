import { Show } from "solid-js";
import { boardDecisionSupportTopic, boardPathPickAttr } from "./boardDecisionOverlaysModel";
import type { BoardDecisionOverlaysProps } from "./BoardDecisionOverlays";

export function BoardDecisionPathOverlay(props: BoardDecisionOverlaysProps) {
  return (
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
              <div class="cs-toast-tip" data-path-choice-tip>
                <div class="font-650 opacity-90" data-path-choice-tip-goal>
                  {path.goal}
                </div>
                <div class="opacity-85" data-path-choice-tip-blurb>
                  {path.blurb}
                </div>
              </div>
            </div>
            <button
              type="button"
              class="cs-btn cs-btn--sm w-full"
              data-path-continue
              data-path-pick={boardPathPickAttr()}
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
              onClick={() => props.onOpenSupport(boardDecisionSupportTopic("path"))}
            >
              {path.support}
            </button>
          </div>
        </div>
      )}
    </Show>
  );
}
