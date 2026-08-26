import { Show } from "solid-js";
import { BoardOverlayRegion } from "./BoardOverlayRegion";
import {
  boardModeClassList,
  boardModeFlag,
  boardModeSupportTopic,
} from "./boardCoachOverlaysModel";
import type { BoardCoachOverlaysProps } from "./BoardCoachOverlays";

export function BoardCoachModeOverlay(props: BoardCoachOverlaysProps) {
  return (
    <Show when={props.mode} keyed>
      {(mode) => (
        <BoardOverlayRegion slot="coach-mode">
          <div
            class="cs-board-mode-banner"
            classList={boardModeClassList(mode.kind)}
            data-stamp-mode-banner={boardModeFlag(mode.kind, "stamp")}
            data-wire-mode-banner={boardModeFlag(mode.kind, "wire")}
            data-place-mode-banner={boardModeFlag(mode.kind, "place")}
            data-overlay-item="mode"
            role="status"
          >
            <div
              class="cs-board-mode-banner__goal"
              data-stamp-mode-goal={boardModeFlag(mode.kind, "stamp")}
              data-wire-mode-goal={boardModeFlag(mode.kind, "wire")}
              data-place-mode-goal={boardModeFlag(mode.kind, "place")}
            >
              {mode.goal}
            </div>
            <div class="cs-board-mode-banner__copy">{mode.blurb}</div>
            <button
              type="button"
              class="cs-btn cs-btn--sm"
              data-stamp-mode-support-faq={boardModeFlag(mode.kind, "stamp")}
              data-wire-mode-support-faq={boardModeFlag(mode.kind, "wire")}
              data-place-mode-support-faq={boardModeFlag(mode.kind, "place")}
              onClick={() => props.onOpenSupport(boardModeSupportTopic(mode.kind))}
            >
              {mode.support}
            </button>
          </div>
        </BoardOverlayRegion>
      )}
    </Show>
  );
}
