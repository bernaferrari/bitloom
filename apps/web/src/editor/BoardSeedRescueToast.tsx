import { Show } from "solid-js";
import type { BoardProgressToastsProps, BoardTip } from "./boardProgressToastModel";
import { toastOverlayItem } from "./boardProgressToastModel";

type Support = BoardProgressToastsProps["onOpenSupport"];

export function BoardSeedRescueToast(props: {
  rescue: {
    kicker: string;
    title: string;
    description: string;
    softlockTip: string;
    action: string;
    support: string;
  };
  tip: BoardTip | null;
  onSeedMission: () => void;
  onOpenSupport: Support;
}) {
  return (
    <div class="cs-toast-wrap" data-seed-rescue data-overlay-item={toastOverlayItem("rescue")}>
      <div class="cs-toast pointer-events-auto flex max-w-[min(400px,92vw)] flex-col gap-2">
        <div>
          <span class="cs-toast-kicker">{props.rescue.kicker}</span>
          <span class="cs-toast-title">{props.rescue.title}</span>
          <span class="cs-toast-next">{props.rescue.description}</span>
        </div>
        <div
          class="rounded border border-amber-500/20 bg-amber-500/10 px-2 py-1 text-[12px] leading-snug"
          data-seed-rescue-softlock-tip
          data-first-hour-softlock-tip
        >
          {props.rescue.softlockTip}
        </div>
        <Show when={props.tip} keyed>
          {(tip) => (
            <div
              class="rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1 text-[12px] leading-snug"
              data-seed-rescue-tip
              data-seed-rescue-tip-mission={tip.missionId}
            >
              <div class="font-650 opacity-90" data-seed-rescue-tip-goal>
                {tip.goal}
              </div>
              <div class="opacity-85" data-seed-rescue-tip-place>
                {tip.place}
              </div>
            </div>
          )}
        </Show>
        <button
          type="button"
          class="cs-btn cs-btn--sm w-full"
          data-seed-rescue-go
          onClick={props.onSeedMission}
        >
          {props.rescue.action}
        </button>
        <button
          type="button"
          class="cs-btn cs-btn--sm w-full"
          data-seed-rescue-support-faq
          onClick={() => props.onOpenSupport("softlock")}
        >
          {props.rescue.support}
        </button>
      </div>
    </div>
  );
}
