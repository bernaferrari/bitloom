import { Show } from "solid-js";
import type { BoardProgressToastsProps, BoardTip } from "./boardProgressToastModel";
import { toastOverlayItem } from "./boardProgressToastModel";

type Support = BoardProgressToastsProps["onOpenSupport"];

export function BoardAchievementToast(props: {
  achievement: { id: string; title: string; blurb: string | undefined };
  kicker: string;
  saved: string;
  support: string;
  onOpenSupport: Support;
}) {
  return (
    <div
      class="cs-toast-wrap"
      data-achievement-toast={props.achievement.id}
      data-overlay-item={toastOverlayItem("achievement")}
    >
      <div class="cs-toast cs-toast--achievement">
        <span class="cs-toast-kicker">{props.kicker}</span>
        <span class="cs-toast-title">{props.achievement.title}</span>
        <Show when={props.achievement.blurb}>
          <span class="cs-toast-next opacity-90" data-ach-toast-blurb>
            {props.achievement.blurb}
          </span>
        </Show>
        <span class="cs-toast-next">{props.saved}</span>
        <button
          type="button"
          class="cs-btn cs-btn--xs mt-1 w-full pointer-events-auto"
          data-achievement-toast-support-faq
          onClick={() => props.onOpenSupport("achievements")}
        >
          {props.support}
        </button>
      </div>
    </div>
  );
}
