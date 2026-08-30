import { Show } from "solid-js";
import type { BoardTip } from "./boardProgressToastModel";
import { toastOverlayItem } from "./boardProgressToastModel";

export function BoardUnlockToast(props: {
  unlock: { title: string; kicker: string; support: string };
  tip: BoardTip | null;
}) {
  return (
    <div class="cs-toast-wrap" data-next-unlock data-overlay-item={toastOverlayItem("unlock")}>
      <div class="cs-toast flex max-w-[min(360px,92vw)] flex-col gap-1">
        <span class="cs-toast-kicker">{props.unlock.kicker}</span>
        <span class="cs-toast-title">{props.unlock.title}</span>
        <Show when={props.tip} keyed>
          {(tip) => (
            <details
              class="rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1 text-[12px] leading-snug"
              data-next-unlock-tip
              data-next-unlock-tip-mission={tip.missionId}
            >
              <summary class="cursor-pointer font-650 opacity-90">{props.unlock.support}</summary>
              <div class="mt-1 font-650 opacity-90" data-next-unlock-tip-goal>
                {tip.goal}
              </div>
              <div class="opacity-85" data-next-unlock-tip-place>
                {tip.place}
              </div>
            </details>
          )}
        </Show>
      </div>
    </div>
  );
}
