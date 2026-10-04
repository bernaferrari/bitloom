import { createSignal, Show } from "solid-js";
import type { BoardTip } from "./boardProgressToastModel";
import { toastOverlayItem } from "./boardProgressToastModel";

export function BoardUnlockToast(props: {
  unlock: { title: string; kicker: string; support: string; dismissLabel?: string };
  tip: BoardTip | null;
  onDismiss?: () => void;
}) {
  const [dismissed, setDismissed] = createSignal(false);
  return (
    <Show when={!dismissed()}>
      <div class="cs-toast-wrap" data-next-unlock data-overlay-item={toastOverlayItem("unlock")}>
        <div class="cs-unlock-notice">
          <button
            type="button"
            class="cs-unlock-dismiss"
            aria-label={props.unlock.dismissLabel ?? "Dismiss"}
            onClick={(event) => {
              event.currentTarget.closest("[data-board-surface]")?.querySelector("canvas")?.focus();
              setDismissed(true);
              props.onDismiss?.();
            }}
          >
            ×
          </button>
          <details data-unlock-details>
            <summary>{props.unlock.kicker}</summary>
            <div class="px-3 pb-3 text-sm">
              <p class="mb-2">{props.unlock.title}</p>
              <Show when={props.tip} keyed>
                {(tip) => (
                  <details
                    class="rounded border border-info/20 bg-info/10 px-2 py-1 text-xs leading-snug"
                    data-next-unlock-tip
                    data-next-unlock-tip-mission={tip.missionId}
                  >
                    <summary class="cursor-pointer font-650 opacity-90">
                      {props.unlock.support}
                    </summary>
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
          </details>
        </div>
      </div>
    </Show>
  );
}
