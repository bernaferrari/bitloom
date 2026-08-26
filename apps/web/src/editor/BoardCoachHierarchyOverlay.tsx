import { Show } from "solid-js";
import { BoardOverlayRegion } from "./BoardOverlayRegion";
import type { BoardCoachOverlaysProps } from "./BoardCoachOverlays";

export function BoardCoachHierarchyOverlay(props: BoardCoachOverlaysProps) {
  return (
    <Show when={props.hierarchy} keyed>
      {(hierarchy) => (
        <BoardOverlayRegion slot="coach-left">
          <div class="cs-board-coach-panel" data-hierarchy-wall data-overlay-item="hierarchy">
            <div class="cs-board-coach-panel__title">{hierarchy.label}</div>
            <div class="cs-board-coach-panel__copy" data-hierarchy-wall-msg>
              {hierarchy.message}
            </div>
            <div class="cs-board-coach-panel__hint" data-hierarchy-wall-hint>
              {hierarchy.hint}
            </div>
            <div class="cs-board-coach-panel__actions">
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-hierarchy-fold
                data-stuck-fold
                onClick={props.onFold}
              >
                {hierarchy.fold}
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--ghost cs-btn--xs"
                data-hierarchy-support-faq
                onClick={() => props.onOpenSupport("hierarchy")}
              >
                {hierarchy.support}
              </button>
            </div>
            <Show when={props.tip} keyed>
              {(tip) => (
                <div
                  class="cs-board-coach-panel__tip"
                  data-hierarchy-tip
                  data-hierarchy-tip-mission={tip.missionId}
                >
                  <div class="cs-board-coach-panel__title" data-hierarchy-tip-goal>
                    {tip.goal}
                  </div>
                  <div class="cs-board-coach-panel__copy" data-hierarchy-tip-blurb>
                    {hierarchy.tipBlurb}
                  </div>
                  <button
                    type="button"
                    class="cs-btn cs-btn--xs"
                    data-hierarchy-tip-support-faq
                    onClick={() => props.onOpenSupport("hierarchy")}
                  >
                    {hierarchy.tipSupport}
                  </button>
                </div>
              )}
            </Show>
          </div>
        </BoardOverlayRegion>
      )}
    </Show>
  );
}
