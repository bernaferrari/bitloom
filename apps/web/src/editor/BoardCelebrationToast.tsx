import { Show } from "solid-js";
import { celebrationPerfectAttr, toastOverlayItem } from "./boardProgressToastModel";
import type {
  BoardCelebration,
  BoardProgressToastsProps,
  BoardTip,
} from "./boardProgressToastModel";

type Support = BoardProgressToastsProps["onOpenSupport"];

export function BoardCelebrationToast(props: {
  celebration: BoardCelebration;
  truthGreen: string;
  support: string;
  tip: BoardTip | null;
  onOpenNextLab: () => void;
  onOpenSupport: Support;
}) {
  return (
    <div
      class="cs-toast-wrap"
      data-bridge-clear="true"
      data-overlay-item={toastOverlayItem("celebration")}
    >
      <div class="cs-toast pointer-events-auto flex max-w-[min(400px,92vw)] flex-col gap-2">
        <div>
          <span
            class="cs-toast-kicker"
            data-clear-perfect={celebrationPerfectAttr(props.celebration.fanfare)}
          >
            {props.celebration.kicker}
          </span>
          <span class="cs-toast-title">{props.celebration.title}</span>
          <span class="cs-toast-next">{props.truthGreen}</span>
          <span class="cs-toast-budget" data-budget-coach>
            {props.celebration.budget}
          </span>
          <Show when={props.tip} keyed>
            {(tip) => (
              <div
                class="cs-toast-tip"
                data-celebrate-tip
                data-celebrate-tip-mission={tip.missionId}
              >
                <div class="font-mono opacity-90" data-celebrate-tip-truth>
                  {tip.truth}
                </div>
                <div class="opacity-85" data-celebrate-tip-blurb>
                  {tip.blurb}
                </div>
              </div>
            )}
          </Show>
          <Show when={props.celebration.ghostBest}>
            <span class="cs-toast-next" data-ghost-best>
              {props.celebration.ghostBest}
            </span>
          </Show>
        </div>
        <Show when={props.celebration.nextLabLabel}>
          <button
            type="button"
            class="cs-btn cs-btn--sm w-full"
            data-clear-next-lab
            onClick={props.onOpenNextLab}
          >
            {props.celebration.nextLabLabel}
          </button>
        </Show>
        <button
          type="button"
          class="cs-btn cs-btn--sm w-full"
          data-celebrate-support-faq
          onClick={() => props.onOpenSupport("progress")}
        >
          {props.support}
        </button>
      </div>
    </div>
  );
}
