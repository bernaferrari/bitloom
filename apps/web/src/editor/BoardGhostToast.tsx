import { Show } from "solid-js";
import type { BoardProgressToastsProps, BoardTip } from "./boardProgressToastModel";
import { toastOverlayItem } from "./boardProgressToastModel";

type Support = BoardProgressToastsProps["onOpenSupport"];

export function BoardGhostToast(props: {
  ghost: { text: string; kicker: string; goalLabel: string; blurb: string; support: string };
  tip: BoardTip | null;
  onOpenSupport: Support;
}) {
  return (
    <div class="cs-toast-wrap" data-ghost-cost="true" data-overlay-item={toastOverlayItem("ghost")}>
      <div class="cs-toast flex max-w-[min(360px,92vw)] flex-col gap-1">
        <span class="cs-toast-kicker">{props.ghost.kicker}</span>
        <span class="cs-toast-title">{props.ghost.text}</span>
        <Show when={props.tip} keyed>
          {(tip) => (
            <div
              class="rounded border border-violet-500/25 bg-violet-500/10 px-2 py-1 text-[12px] leading-snug"
              data-ghost-tip
              data-ghost-tip-mission={tip.missionId}
            >
              <div class="font-650 opacity-90" data-ghost-tip-goal>
                {props.ghost.goalLabel} — {tip.place}
              </div>
              <div class="opacity-85" data-ghost-tip-blurb>
                {props.ghost.blurb}
              </div>
              <button
                type="button"
                class="cs-btn cs-btn--xs mt-1 w-full"
                data-ghost-tip-support-faq
                onClick={() => props.onOpenSupport("factory")}
              >
                {props.ghost.support}
              </button>
            </div>
          )}
        </Show>
      </div>
    </div>
  );
}
